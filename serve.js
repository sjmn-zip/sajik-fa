// node serve.js : 게임 파일을 보내 주고, 채팅을 Claude에 이어 준다. 키는 이 서버에만 있고 브라우저로 보내지 않는다
const http = require("http"), fs = require("fs"), path = require("path"), { talkPrompt } = require("./talk.js");
try { process.loadEnvFile(path.join(__dirname, ".env")); } catch {}
const PORT = +process.env.PORT || 5177, HOST = process.env.HOST || "127.0.0.1", MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-6";
const PER_MIN = 20, PER_DAY = +process.env.DAILY_LIMIT || 200; // 서버 전체 한도. 요금이 갑자기 늘지 않게 막는다
let Anthropic = null, client = null, ready = null;
try { Anthropic = require("@anthropic-ai/sdk"); Anthropic = Anthropic.default || Anthropic; client = new Anthropic({ timeout: 60000, maxRetries: 1 }); }
catch (e) { console.log(Anthropic ? "Claude 연결 준비 실패: " + e.message : "@anthropic-ai/sdk가 없습니다. npm install을 먼저 실행하세요."); }
// 키가 맞는지 요금이 들지 않는 요청으로 확인한다. 실패하면 1분 뒤 다시 확인할 수 있다
let checked = 0;
function check() {
  if (!client) return Promise.resolve(false);
  if (!ready || (Date.now() - checked > 60000 && ready.bad)) {
    checked = Date.now();
    const p = client.models.retrieve(MODEL).then(() => true, e => { p.bad = true; console.log("Claude 연결 안 됨, 자동 답변을 씁니다:", e.message); return false; });
    ready = p;
  }
  return ready;
}
const text = { type: "string" }, num = { type: "number" }, obj = properties => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });
const shape = sal => obj({ offer: { anyOf: [obj(sal ? { total: num } : { total: num, years: num, guar: num }), { type: "null" }] }, mood: { type: "integer", enum: [-1, 0, 1] }, reply: text, yes: text, no: text });
const KEYS = ["name", "kind", "who", "day", "record", "money", "wish", "comps", "now", "other", "left", "log", "field"];
let hits = [];
function allowed() { const t = Date.now(); hits = hits.filter(h => t - h < 864e5); if (hits.length >= PER_DAY || hits.filter(h => t - h < 6e4).length >= PER_MIN) return false; hits.push(t); return true; }
const send = (r, code, body) => { if (r.destroyed || r.headersSent) return; r.writeHead(code, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }); r.end(JSON.stringify(body)); };
const fail = (r, status, code) => send(r, status, { code });
async function chat(q, r) {
  // 다른 웹사이트가 이 서버의 키로 대화를 보내지 못하게 한다
  if (!/^application\/json\b/.test(q.headers["content-type"] || "")) return fail(r, 415, "bad_request");
  if (q.headers.origin) { let host = ""; try { host = new URL(q.headers.origin).host; } catch {} if (host != q.headers.host) return fail(r, 403, "bad_request"); }
  let raw = "", b; q.setEncoding("utf8");
  for await (const c of q) { raw += c; if (raw.length > 30000) { fail(r, 413, "bad_request"); return q.destroy(); } }
  try { b = JSON.parse(raw); } catch { return fail(r, 400, "bad_request"); }
  if (typeof b?.text != "string" || !b.text.trim() || b.text.length > 300 || !b.x || typeof b.x != "object") return fail(r, 400, "bad_request");
  if (!await check()) return fail(r, 503, "not_granted");
  if (!allowed()) return fail(r, 429, "rate_limited");
  const x = { sal: !!b.x.sal }; for (const k of KEYS) x[k] = String(b.x[k] ?? "").slice(0, k == "log" ? 8000 : 500);
  const stop = new AbortController(); r.on("close", () => { if (!r.writableEnded) stop.abort(); });
  try {
    const m = await client.beta.messages.create({
      model: MODEL, max_tokens: 16000, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema: shape(x.sal) } },
      messages: [{ role: "user", content: talkPrompt(b.text, x) }]
    }, { signal: stop.signal });
    console.log(`Claude 답변: 입력 ${m.usage.input_tokens}, 출력 ${m.usage.output_tokens} 토큰`);
    if (m.stop_reason != "end_turn") { console.log("쓸 수 없는 답:", m.stop_reason); return fail(r, 502, "no_answer"); }
    send(r, 200, JSON.parse(m.content.filter(c => c.type == "text").map(c => c.text).join("")));
  } catch (e) {
    if (stop.signal.aborted) return;
    console.log("Claude 오류:", e.message);
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) { ready = null; return fail(r, 503, "not_granted"); }
    if (e instanceof Anthropic.RateLimitError) return fail(r, 429, "rate_limited");
    fail(r, 502, "no_answer");
  }
}
const PAGES = ["index.html", ...["stats", "engine", "lotte", "roster", "salary", "winter", "talk", "app"].map(f => f + ".js")];
http.createServer((q, r) => {
  const f = q.url.split("?")[0].slice(1) || "index.html";
  if (f == "api/chat" && q.method == "POST") return chat(q, r).catch(e => { console.log("서버 오류:", e.message); fail(r, 500, "no_answer"); });
  if (f == "api/status") return check().then(ok => send(r, 200, { chat: ok }));
  if (!PAGES.includes(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "content-type": (f.endsWith("js") ? "text/javascript" : "text/html") + "; charset=utf-8", "cache-control": "no-cache" }); r.end(fs.readFileSync(path.join(__dirname, f)));
}).listen(PORT, HOST, () => { console.log(`사직 FA 감정소: http://localhost:${PORT}`); check().then(ok => ok && console.log(`Claude 연결됨 (${MODEL}), 하루 ${PER_DAY}번까지`)); });
