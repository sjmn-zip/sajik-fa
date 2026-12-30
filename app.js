{
const $ = i => document.getElementById(i), KEY = "sajik-fa-1", TRIES = 3, HIT = 1.1, PRIZE = 60;
const won = v => v >= 10 ? Math.round(v) + "억" : (Math.round(v * 10) / 10) + "억", ex = v => v + "억";
let S = { pts: 0, coupons: [], locks: {}, off: [], next: {}, offer: {}, neg: {}, own: {}, sal: {}, w: null, ex: "", dh: {}, at: {} };
const sw = v => v >= 1 ? +v.toFixed(2) + "억" : Math.round(v * 1e4).toLocaleString() + "만"; // 연봉 표기
// 협상 세 종류: 연봉(2027년 1년), FA, 비FA 다년계약. 같은 선수라도 id가 달라 제안과 결과를 따로 저장한다
const SAL = SAL_LIST.map(([name, b, pos, sal]) => ({ id: "s" + name + b, kind: "sal", name, b, pos, sal: sal / 1e4, start: 2027 }));
const EXT = [...LOTTE.filter(p => !["jjw", "kwj"].includes(p.id)).map(p => ({ ...p, fa: p, id: "x" + p.id, kind: "ext", start: p.id == "psw" ? 2028 : 2027 })),
  ...[["윤동희", 2003, "OF"], ["나승엽", 2002, "IF"], ["전민재", 1999, "IF"], ["황성빈", 1997, "OF"], ["손성빈", 2002, "C"], ["김진욱", 2002, "SP"]].map(([name, b, pos]) => ({ id: "x" + name + b, kind: "ext", name, b, pos, grade: "-", start: 2027, memo: "FA가 되기 전에 장기계약으로 묶을 수 있는 젊은 주전급 선수입니다." }))];
const MODES = { salary: SAL, fa: [...LOTTE, ...NEXT, ...OPEN, ...REL], ext: EXT }, FIRST = { salary: "s나균안1998", fa: "hdh", ext: "xnga" };
let mode = "salary", year = 2027;
const cur = () => who(S.at[mode]) || who(FIRST[mode]), startOf = p => p.start || p.after + 1, same = (p, q) => p.name == q.name && p.b == q.b;
const ALL = [...MODES.fa, ...SAL, ...EXT], who = id => ALL.find(p => p.id == id);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} $("pts").textContent = S.pts.toLocaleString(); };
const today = () => new Date().toLocaleDateString("ko-KR");
const toS = v => Math.log(v) / Math.log(350) * 1000, fromS = s => { const v = 350 ** (s / 1000); return v < 10 ? Math.round(v * 2) / 2 : Math.round(v); };
const sS = v => Math.log(v / .33) / Math.log(10 / .33) * 1000, sF = s => Math.max(SAL_MIN, Math.round(.33 * (10 / .33) ** (s / 1000) * 100) * 100) / 1e4;
const clamp = v => Math.max(1, Math.min(350, +v || 1));
const bar = (l, v, max, hot, txt) => `<div class="bar ${hot ? "hot" : ""}"><span>${l}</span><i style="width:${Math.max(1, v / max * 100)}%"></i><b>${txt ?? won(v)}</b></div>`;
const giants = club("롯데"), news = () => newsMult(NEWS.filter((_, i) => !S.off.includes(i)));
const market = p => p.rel ? relPrice(p) : p.kind == "sal" ? salPredict({ ...p, sal: p.sal * 1e4 }) : predict(p, { ext: p.kind == "ext", next: S.next[p.id] || "avg", dh: { on: 1, off: 0 }[S.dh[p.id]], mult: isL(p) ? giants.mult * news() : 1 });
const relPrice = p => { const m = salPredict({ ...p, sal: p.sal * 1e4 }), f = v => Math.max(SAL_MIN / 1e4, v * REL_MULT); return { ...m, mid: f(m.mid), lo: f(m.lo), hi: f(m.hi) }; };
const offerOf = p => S.offer[p.id] ??= (m => p.kind == "sal" ? { total: Math.max(SAL_MIN, Math.round((m.mid * .9) * 100) * 100) / 1e4, years: 1, guar: 85 } : ({ total: clamp(m.mid < 10 ? Math.round(m.mid * 1.6) / 2 : Math.round(m.mid * .8)), years: m.years, guar: 85 }))(market(p));
const negOf = p => S.neg[p.id] ??= { u: Math.random(), floor: 0, n: 0, log: [], end: "" };
// ── 내 구단 살림: 2026년 공식 합계 + 트레이드 + 바꾼 연봉 + 새 계약 − 예외 선수 절반
// 2026년에 끝난 FA 계약의 계약금 연평균: 유강남 40/4, 노진혁 22/4, 한현희 3/4
const ENDED = 10 + 5.5 + .75, TRADE = 1.1 - 1.8 - ENDED, isL = p => !p.team, avg = p => S.offer[p.id].total / S.offer[p.id].years;
const signed = () => ALL.filter(p => S.neg[p.id]?.end == "ok"), runs = (p, y) => y >= startOf(p) && y < startOf(p) + S.offer[p.id].years;
const RANK = { ext: 0, undefined: 1, sal: 2 }, capOf = y => CAP[y] || CAP[2028] * 1.05 ** (y - 2028);
const dealOf = (r, y) => signed().filter(p => isL(p) && p.name == r.n && p.b == r.b && (runs(p, y) || p.kind == "sal")).sort((p, q) => RANK[p.kind] - RANK[q.kind])[0];
const payOf = (r, y) => { const d = dealOf(r, y); return d ? avg(d) : cutOn(r.n + r.b) ? y <= +(r.note?.match(/(\d{4})년까지/)?.[1] || 0) ? r.s : 0 : S.sal[r.n + r.b] ?? r.s; };
// 방출: 계약이 남은 선수는 끝나는 해까지 연봉이 그대로 나간다
const cutOn = k => S.w.cut[k] != null, isCut = p => isL(p) && cutOn(p.name + p.b);
function books(y = 2027, skip) { // skip: 지금 협상 중인 선수의 기존 연봉을 뺀 합계
  const edit = ROSTER.reduce((s, r) => r.usd ? s : s + (skip && skip.name == r.n && skip.b == r.b ? 0 : payOf(r, y) ?? 0) - (r.s ?? 0), 0), add = signed().filter(p => !isL(p) && p != skip && runs(p, y)).reduce((s, p) => s + avg(p), 0);
  const x = ROSTER.find(r => r.n + r.b == S.ex), cut = x ? -(payOf(x, y) ?? 0) / 2 : 0; return { base: 109.122 + TRADE + edit + cut, add, sum: 109.122 + TRADE + edit + cut + add, cut };
}
// 비FA 다년계약을 맺은 선수는 그 기간에 연봉협상도 FA도 하지 않는다
const blocked = p => { if (S.w.end) return "올겨울 협상이 끝났습니다"; if (isCut(p)) return "방출한 선수입니다"; if (S.w.gone[p.id]) return `${S.w.gone[p.id] == p.team ? "원소속팀 " : ""}${S.w.gone[p.id]}와 계약했습니다. 게임 속 가상 결과입니다`; if (p.kind == "ext") return ""; const x = longOf(p); return x ? `비FA ${deal1(x)} 다년계약을 맺어 ${p.kind == "sal" ? `연봉협상은 하지 않아도 됩니다. 2027년 몫은 연평균 ${won(avg(x))}입니다` : "FA로 나오지 않습니다"}` : ""; };
// 이미 거절된 조건보다 얼마나 나아졌는지를 반영한 확률
const yes = (p, o = offerOf(p)) => { const m = market(p), v = p.kind == "sal" ? .5 * (1 + erf(Math.log(o.total / m.mid) / .13 / Math.SQRT2)) : accept(o, m); return Math.max(.01, Math.min(.99, v / softOf(S.w.r) + ((negOf(p).mood || 0) - lateOf(p)) * .02)); };
// 캠프가 시작된 뒤에도 계약하지 못한 롯데 연봉협상 선수는 한 주마다 마음이 식는다
const lateOf = p => p.kind == "sal" && !p.rel ? Math.max(0, S.w.r - CAMP) : 0; // mood: 채팅으로 쌓은 분위기(−4~4)
const chance = p => { const g = negOf(p); return Math.max(0, (yes(p) - g.floor) / (1 - g.floor)); };

function drawPick() {
  const c = cur(), li = p => `<button data-p="${p.id}" aria-pressed="${c == p}">${p.name}${isCut(p) ? " (방출)" : longOf(p) ? " (다년계약)" : S.neg[p.id]?.end == "ok" ? " (계약)" : S.w.gone[p.id] ? " (마감)" : ""}<br><small>${p.rel ? `${p.team} 방출` : p.kind == "sal" ? todo().includes(p) && S.w.met[p.id] ? "오늘 만남" : "2026년 " + sw(p.sal) : p.kind == "ext" ? p.start + "년부터" : `${p.team || "롯데"}, ${p.open ? "미계약" : p.after + "년 뒤"}`}</small></button>`, L = l => l.map(li).join("");
  $("pick").innerHTML = mode == "fa" ? "<span>지금 시장</span>" + L(OPEN) + "<span>방출 선수</span>" + L(REL) + "<span>롯데 예비 FA</span>" + L(LOTTE) + "<span>다음 겨울</span>" + L(NEXT) : L(MODES[mode]);
  $("pick").querySelectorAll("button").forEach(b => b.onclick = () => choose(b.dataset.p));
}
function drawAll() { drawPick(); drawDeal(); drawPrice(); drawBox(); drawWinter(); sections(); if (cur().kind == "sal") { drawSame(); if (mode == "salary") drawList(); } else { drawLike(); drawPark(); drawTop(); drawCap(); if (mode == "fa") drawRank(); } }
const sections = () => document.querySelectorAll("section[data-m]").forEach(x => x.hidden = !x.dataset.m.includes(cur().rel ? "rel" : mode));
function redraw() { drawPick(); drawDeal(); drawBox(); drawWinter(); if (mode == "salary") drawList(); }
// ── 겨울 진행 ─ w: { r 날짜 번호, met 오늘 만난 선수, gone 다른 구단행, cut 방출, news, camp 캠프 첫날 결산, end }
const newWinter = () => ({ r: 0, met: {}, gone: {}, cut: {}, news: [], camp: null, end: 0 });
// 세 협상은 같은 선수끼리 이어진다. longOf: 이 협상을 대신하는 비FA 다년계약
const longOf = p => p.kind == "ext" || !isL(p) ? null : signed().find(q => q.kind == "ext" && same(p, q) && startOf(q) <= startOf(p)), kin = p => isL(p) ? ALL.filter(q => q != p && isL(q) && same(p, q)) : [], modeOf = p => p.rel ? "fa" : p.kind == "sal" ? "salary" : p.kind || "fa";
const KIND = { salary: "연봉협상", fa: "FA 협상", ext: "비FA 다년계약" }, deal1 = p => p.kind == "sal" ? sw(avg(p)) : `${S.offer[p.id].years}년 ${ex(S.offer[p.id].total)}`;
const stateOf = p => { const g = S.neg[p.id]; return longOf(p) ? "다년계약으로 끝남" : g?.end == "ok" ? deal1(p) + " 계약" : g?.k ? `${deal1(p)}까지 제안, 미합의` : "아직 제안 없음"; };
const meet = p => { S.w.met[p.id] = 1; for (const q of kin(p)) S.w.met[q.id] = 1; };
// 계약을 되돌리면 다년계약이 대신했던 협상도 되살린다
function undo(id) { const old = S.neg[id]?.old; delete S.neg[id]; Object.assign(S.neg, old); }
function goto(q) { const m = modeOf(q); S.at[m] = q.id; save(); if (location.hash == "#" + m) route(); else location.hash = m; }
const okd = p => S.neg[p.id]?.end == "ok", todo = () => SAL.filter(p => !okd(p) && !isCut(p) && !longOf(p)), wait4 = () => todo().filter(p => !S.w.met[p.id]);
function tally() { const cut = Object.keys(S.w.cut).length, left = todo().length; return { cut, left, long: SAL.filter(p => !isCut(p) && longOf(p)).length, ok: SAL.filter(p => !isCut(p)).length - left, got: signed().filter(p => !isL(p) && startOf(p) == 2027).length }; }
function nextDay() {
  if (busy || S.w.end) return; const W = S.w, met = W.met; W.r++; W.met = {}; W.news = [];
  for (const p of [...OPEN, ...REL]) if (!okd(p) && !W.gone[p.id] && Math.random() < RIVAL[p.rel ? "rel" : "fa"] * (met[p.id] ? .5 : 1)) { const l = CLUBS.filter(c => !p.rel || c != p.team), c = !p.rel && Math.random() < .4 ? p.team : l[Math.floor(Math.random() * l.length)]; W.gone[p.id] = c; W.news.push(c == p.team ? `${p.name}, ${c} 잔류` : `${p.name}, ${c}행`); }
  for (const id in S.neg) { const g = S.neg[id]; if (g.end == "ok") continue; g.n = 0; g.end = ""; if (g.log.at(-1)?.day) g.log.pop(); if (g.log.length && who(id) && !W.gone[id] && !isCut(who(id))) g.log.push({ sys: 1, t: `${dayName(W.r)}, 다시 만났습니다`, day: 1 }); }
  if (W.r == CAMP) { const t = W.camp = tally(), s = t.ok + (t.left ? 0 : t.cut ? 30 : 60), add = Math.max(0, s - (S.best || 0)); t.pts = add; S.pts += add; S.best = Math.max(S.best || 0, s); }
  if (W.r >= LAST) W.end = 1; save(); drawShop(); route();
}
function release(k) { S.w.cut[k] = S.w.r; for (const p of LOTTE) if (p.name + p.b == k) delete S.neg[p.id]; }
// 되돌릴 수 없는 버튼은 두 번 눌러야 한다
function arm(b, t, f) { let on = 0; b.onclick = () => { if (on) return f(); on = 1; const old = b.textContent; b.textContent = t; b.classList.add("armed"); setTimeout(() => { on = 0; if (b.isConnected) { b.textContent = old; b.classList.remove("armed"); } }, 4000); }; }
function goNext() { const l = wait4(), i = SAL.indexOf(who(S.at.salary) || SAL[0]), n = l.find(p => SAL.indexOf(p) > i) || l[0]; if (!n) return; S.at.salary = n.id; save(); if (mode == "salary" && location.hash != "#team") { drawAll(); showPick(); } else location.hash = "salary"; }
const showPick = () => { const s = $("pick").querySelector("[aria-pressed=true]"); if (s) $("pick").scrollLeft = s.offsetLeft - $("pick").offsetLeft - 16; };
function drawWinter() {
  const W = S.w, t = tally(), l = todo(), n = wait4().length, done = l.length - n, late = W.r >= CAMP;
  const sub = W.end ? "올겨울 협상 끝" : W.r < CAMP ? `스프링캠프까지 ${daysTo(W.r, CAMP)}일` : W.r == CAMP ? "스프링캠프 첫날" : `개막까지 ${daysTo(W.r, LAST)}일`;
  const camp = W.camp && (W.r == CAMP || W.end) ? `<p><b>캠프 전 결산:</b> 연봉 계약 ${W.camp.ok}명, 미계약 ${W.camp.left}명, 방출 ${W.camp.cut}명${W.camp.pts ? `. ${W.camp.pts}포인트를 받았습니다` : ""}</p>` : "";
  const act = r => !r.usd && !r.mil && !cutOn(r.n + r.b), G = ["투수", "포수", "내야수", "외야수"].map(g => `${g} ${ROSTER.filter(r => r.g == g && act(r)).length + signed().filter(p => !isL(p) && startOf(p) == 2027 && (isP(p) ? "투수" : POS[p.pos]) == g).length}`).join(", ");
  $("winter").innerHTML = `<div class="row"><div><span class="big" id="wday">${dayName(W.r)}</span> <b>${sub}</b><br><small>2027년 계약 ${t.ok}명${t.long ? ` (다년계약 ${t.long}명)` : ""}, 남은 선수 ${t.left}명, 방출 ${t.cut}명, 영입 ${t.got}명</small></div>
  <div class="seg">${W.end ? `<button class="go" id="wnew">새 겨울 시작</button>` : `${n ? `<button class="go" id="wnext">다음 선수 만나기</button><button id="wday2">남은 ${n}명 보류하고 날짜 넘기기</button>` : `<button class="go" id="wday1">날짜 넘기기</button>`}${late ? `<button id="wend">겨울 마무리</button>` : ""}`}</div></div>
  ${W.end || !l.length ? "" : `<div class="meter" role="img" aria-label="오늘 만난 선수 ${done}명, 전체 ${l.length}명"><i style="width:${done / l.length * 100}%"></i></div><small>${n ? `오늘 ${l.length}명 중 ${done}명을 만났습니다. 모두 만나거나 보류하면 날짜가 넘어갑니다.` : "오늘 만날 선수를 모두 만났습니다."}</small>`}
  ${W.news.length ? `<p><b>이적 소식(가상):</b> ${W.news.join(" / ")}</p>` : ""}${camp}
  ${late && l.length ? `<details ${W.r == CAMP || W.end ? "open" : ""}><summary>계약하지 못한 선수 ${l.length}명</summary><div class="left">${l.map(p => `<div class="row"><span><b>${p.name}</b> <small>2026년 ${sw(p.sal)}${S.w.met[p.id] ? ", 오늘 만남" : ""}</small></span>${W.end ? "" : `<span class="seg"><button data-go="${p.id}">이어서 협상</button><button data-cut="${p.name + p.b}">방출</button></span>`}</div>`).join("")}</div></details>` : ""}
  ${W.end ? `<p>2027년 국내 선수단은 ${G}명이고 샐러리캡 여유는 ${won(capOf(2027) - books(2027).sum)}입니다.</p>` : ""}`;
  const on = (i, f) => { if ($(i)) $(i).onclick = f; };
  on("wnext", goNext); on("wday1", nextDay); if ($("wday2")) arm($("wday2"), "한 번 더 누르면 넘깁니다", nextDay);
  if ($("wend")) arm($("wend"), "한 번 더 누르면 끝냅니다", () => { if (busy) return; W.end = 1; save(); route(); });
  if ($("wnew")) arm($("wnew"), "이번 겨울 기록이 지워집니다. 한 번 더", () => { S.w = newWinter(); S.neg = {}; S.offer = {}; save(); route(); });
  $("winter").querySelectorAll("[data-go]").forEach(b => b.onclick = () => { S.at.salary = b.dataset.go; save(); if (location.hash == "#salary") route(); else location.hash = "salary"; });
  $("winter").querySelectorAll("[data-cut]").forEach(b => arm(b, "정말 방출", () => { release(b.dataset.cut); save(); route(); }));
}
function choose(id, top) { S.at[mode] = id; const x = $("pick").scrollLeft; save(); drawAll(); $("pick").scrollLeft = x; if (top) scrollTo({ top: 0 }); }

// 원하는 금액: 두 번 제안하기 전에는 시세보다 15% 높게 부르고, 그 뒤에는 실제로 받아들일 금액을 알려 준다
// 상대의 마음속 기준. 확률은 99%에서 멈추므로 기준도 95%를 넘지 않게 해, 받아들일 금액이 언제나 있게 한다
const need = p => Math.min(negOf(p).u, .95);
// 그 기간과 보장으로는 350억에도 안 되면 ""
function askOf(p, o = offerOf(p)) { const sal = p.kind == "sal", top = sal ? 10 : 350, ok = t => yes(p, { ...o, total: t }) >= need(p); if (!ok(top)) return ""; let ask = o.total; while (ask < top && !ok(ask)) ask *= 1.01; return sal ? sw(Math.ceil(Math.min(top, ask) * 100) / 100) : won(Math.min(top, ask * 1.02)); }
const roomFor = p => capOf(startOf(p)) - books(startOf(p), p).sum;
// 공식 제안 한 번. say: 채팅에서 미리 받아 둔 대사 { yes, no }
function submit(p, say) {
  const o = offerOf(p), g = negOf(p), sal = p.kind == "sal", a = yes(p), c = chance(p); g.n++; g.k = (g.k || 0) + 1; meet(p);
  if (!say) g.log.push({ me: 1, t: sal ? `2027년 연봉 ${sw(o.total)} 원을 제안합니다.` : `${o.years}년 총액 ${ex(o.total)}, 보장 ${o.guar}%를 제안합니다.` });
  if (a >= need(p)) { g.end = "ok"; g.d = S.w.r; if (p.kind == "ext") ALL.filter(q => q != p && !q.team && same(p, q) && startOf(q) >= startOf(p)).forEach(q => { if (S.neg[q.id]) (g.old ||= {})[q.id] = S.neg[q.id]; delete S.neg[q.id]; }); g.log.push({ t: say?.yes || (c > .85 ? "좋은 조건입니다. 바로 사인하겠습니다." : "고민했지만 이 조건이면 함께하겠습니다.") }); const o2 = kin(p).filter(q => longOf(q)); if (o2.length) g.log.push({ sys: 1, t: `${o2.map(q => KIND[modeOf(q)]).join("과 ")}도 함께 마무리됐습니다` }); return; }
  g.floor = Math.max(g.floor, a);
  if (g.n >= TRIES) { g.end = "no"; g.log.push({ t: p.team ? "오늘은 여기까지 하겠습니다. 다른 구단 이야기도 들어 보겠습니다." : "오늘은 여기까지 하겠습니다. 다음에 다시 이야기하시죠." }); return; }
  const hint = g.k >= 2 && a >= .15 ? !askOf(p) ? "이 기간과 보장으로는 어렵습니다. 보장을 높이거나 기간을 바꿔 주십시오." : sal ? `${askOf(p)} 정도면 사인할 수 있습니다.` : `같은 조건이라면 ${askOf(p)} 정도는 돼야 선수를 설득할 수 있습니다.` : "";
  g.log.push({ t: say?.no ? say.no + (hint ? " " + hint : "") : hint || (a < .15 ? "이 금액으로는 이야기를 이어 가기 어렵습니다." : !sal && o.guar < 70 ? "보장 금액이 너무 적습니다. 총액보다 보장이 중요합니다." : a < .4 ? sal ? "올해 성적에 비하면 아쉬운 금액입니다." : "시장에서 듣는 금액과 차이가 큽니다." : "나쁘지 않지만 조금 더 생각해 주셔야겠습니다.") });
}
// ── 채팅 ─ Claude가 말뜻을 풀고 대사를 쓴다. 쓸 수 없으면 talk.js의 규칙으로 답한다
let sample = null, busy = null, talkNote = "";
const OFF = ["not_granted", "sampling_disabled", "not_declared", "capability_disabled", "capability_removed"];
function scene(p) {
  const o = offerOf(p), g = negOf(p), m = market(p), sal = p.kind == "sal", a = statOf(p)?.y[2026], F = sal ? sw : won, r2 = v => sal ? Math.round(v * 100) / 100 : v;
  return { sal, name: p.name, kind: sal ? "2027년 1년 연봉" : p.kind == "ext" ? `${startOf(p)}년에 시작하는 비FA 다년계약` : `${startOf(p)}년에 시작하는 FA 계약`, who: `${POS[p.pos]}, ${startOf(p)}년 ${startOf(p) - p.b}세${p.team ? p.rel ? `, ${p.team}에서 방출돼 새 팀을 찾는 중` : `, 지금 소속 ${p.team}` : ", 롯데 소속"}`, day: `${dayName(S.w.r)}, ${S.w.r < CAMP ? `스프링캠프까지 ${daysTo(S.w.r, CAMP)}일` : "스프링캠프가 이미 시작됨"}`,
    record: a ? did({ p: +isP(p), a }) : "1군 기록 없음", money: sal ? `올해 연봉 ${sw(p.sal)}, 시세 예상 ${sw(r2(m.mid))}` : `시세 예상 ${m.years}년 ${won(m.mid)}`, wish: g.k >= 2 && askOf(p) ? askOf(p) : `${sal ? "" : m.years + "년 "}${F(r2(m.mid * 1.15))}`,
    comps: m.like.slice(0, 3).map(x => sal ? `${x.name} ${x.y}년 ${sw(x.old / 1e4)}에서 ${sw(x.now / 1e4)}` : `${nick(x.d)} ${x.d.y}년 ${x.d.term}년 ${ex(x.d.total)}`).join(", "), now: g.k ? sal ? "연봉 " + sw(o.total) : `${o.years}년 ${ex(o.total)}, 보장 ${o.guar}%` : "아직 제안 없음",
    other: kin(p).map(q => `${KIND[modeOf(q)]}: ${stateOf(q)}`).join(", ") || "없음", left: TRIES - g.n, log: g.log.slice(-14).map(c => (c.me ? "단장: " : "대리인: ") + c.t).join("\n"), field: sal ? "연봉(만 원 단위 숫자, 3억이면 30000)" : "총액(억 원 단위 숫자)", unit: sal ? "연봉을" : "총액과 기간을" };
}
async function talk(p, text) {
  const g = negOf(p), o = offerOf(p), sal = p.kind == "sal", x = scene(p), say = t => String(t ?? "").trim().slice(0, 400), box = { sal: sal ? p.sal : 0, last: g.k ? o.total : sal ? p.sal : o.total, years: o.years, guar: o.guar };
  meet(p); g.log.push({ me: 1, t: text }); if (g.log.length > 60) g.log.splice(0, g.log.length - 60); talkNote = ""; let out = null;
  if (sample) {
    busy = { g, ctl: new AbortController() }; save(); drawDeal();
    try {
      const d = await sample(text, x, busy.ctl.signal);
      if (d && typeof d == "object") { const f = d.offer, t = f && +f.total; out = { offer: t > 0 ? { total: sal ? t / 1e4 : t, years: +f.years || o.years, guar: +f.guar || o.guar } : null, mood: Math.sign(+d.mood || 0), reply: say(d.reply), yes: say(d.yes), no: say(d.no) }; if (!out.offer && !out.reply) out = null; }
    } catch (e) {
      if (e?.code == "cancelled") { busy = null; g.log.pop(); save(); if (cur() == p) drawDeal(text); return; }
      if (OFF.includes(e?.code)) sample = null; else talkNote = e?.code == "rate_limited" ? "Claude 사용 한도에 걸려 이번에는 자동 답변으로 대신했습니다." : "Claude의 답을 받지 못해 이번에는 자동 답변으로 대신했습니다.";
    }
    busy = null; if (S.neg[p.id] != g || g.end || blocked(p)) { save(); drawDeal(); return; }
  }
  if (!out) { const f = readOffer(text, box); out = { offer: f?.unclear ? null : f, mood: 0, reply: f?.unclear ? `금액을 정확히 알아듣지 못했습니다. ‘${sal ? "1억 5천" : "4년 60억"}’처럼 다시 말씀해 주시겠습니까?` : plainTalk(text, x) }; }
  if (out.mood) g.mood = Math.max(-4, Math.min(4, (g.mood || 0) + out.mood));
  if (out.offer) {
    const n = out.offer; o.total = sal ? Math.max(SAL_MIN, Math.min(1e5, Math.round(n.total * 1e4))) / 1e4 : clamp(Math.round(n.total * 10) / 10); if (!sal) { o.years = Math.max(1, Math.min(11, Math.round(n.years))); o.guar = Math.max(30, Math.min(100, Math.round(n.guar / 5) * 5)); }
    if (o.total / o.years > roomFor(p)) g.log.push({ sys: 1, t: "샐러리캡 여유를 넘어 제안하지 못했습니다. 기회는 줄지 않았습니다." });
    else { g.log.push({ sys: 1, t: `공식 제안: ${sal ? "연봉 " + sw(o.total) : `${o.years}년 ${ex(o.total)}, 보장 ${o.guar}%`}, 계약 확률 ${Math.round(chance(p) * 100)}%` }); submit(p, out); }
  } else g.log.push({ t: out.reply });
  save(); if (cur() == p && !$("deal-page").hidden) { redraw(); if (matchMedia("(hover:hover)").matches) $("say")?.focus({ preventScroll: true }); }
}
// claude.ai에서는 아티팩트 기능으로, serve.js로 열면 서버를 거쳐 Claude를 부른다. 둘 다 없으면 자동 답변
async function viaServer(text, x, signal) {
  let r; try { r = await fetch("api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, x }), signal }); if (r.ok) return await r.json(); } catch (e) { throw { code: signal.aborted ? "cancelled" : "no_answer" }; }
  throw { code: (await r.json().catch(() => null))?.code || "no_answer" };
}
(window.claude?.use ? window.claude.use("sample").then(f => f && ((text, x, signal) => f.json(talkPrompt(text, x), { cache: false, signal }))) : location.protocol == "file:" ? Promise.resolve(null) : fetch("api/status").then(r => r.ok ? r.json() : null).then(d => d?.chat ? viaServer : null))
  .then(f => { sample = f || null; if (f && !busy && $("say") && !$("say").value) drawDeal(); }).catch(() => {});

function drawDeal(draft = "") {
  const p = cur(), o = offerOf(p), g = negOf(p), L = S.locks[p.id], sal = p.kind == "sal", stop = g.end ? "" : blocked(p), F = sal ? sw : ex, wait = busy?.g == g;
  const tips = sal ? ["희망 연봉이 얼마예요?", "올해 연봉 그대로 동결합시다", `${sw(Math.round(market(p).mid * 100) / 100)}에 사인하시죠`] : ["희망 조건이 어떻게 되세요?", `${market(p).years}년 ${won(market(p).mid)}에 계약하시죠`, "보장을 100%로 해 드릴게요"];
  const lot = sal && !p.rel, foot = `${lot && !g.end && !S.w.met[p.id] && !stop ? `<button id="hold">오늘은 보류</button>` : ""}${lot && !S.w.end ? isCut(p) ? S.w.cut[p.name + p.b] == S.w.r ? `<button id="uncut">방출 되돌리기</button>` : "" : `<button id="cut">방출</button>` : ""}${mode == "salary" && !S.w.end && wait4().some(q => q != p) ? `<button id="nx">다음 선수</button>` : ""}`;
  const hello = p.rel ? `${p.name} 선수입니다. ${p.team}에서 나와 새 팀을 찾고 있습니다. 2027년 1년 조건을 들어 보겠습니다.` : sal ? `${p.name} 선수입니다. 올해 연봉은 ${sw(p.sal)}이었습니다. 내년 조건을 들어 보겠습니다.` : p.kind == "ext" ? `${p.name} 선수 측입니다. FA를 기다리지 않고 남을 만한 조건인지 보겠습니다.` : p.team ? `${p.name} 선수 측입니다. 롯데의 조건을 들어 보겠습니다.` : `${p.name} 선수 측입니다. 롯데에 남을 수 있는 조건인지 보겠습니다.`;
  $("deal").innerHTML = `<div class="row"><h2>${p.name}</h2><span>${p.rel ? "방출 선수 영입" : sal ? "연봉협상" : p.kind == "ext" ? "비FA 다년계약" : "FA 협상"}, ${POS[p.pos]}, ${startOf(p)}년 ${startOf(p) - p.b}세</span></div>
  <div class="chat" id="chat" aria-live="polite"><p>${hello}</p>${g.log.map(c => `<p class="${c.me ? "me" : c.sys ? "sys" : ""}">${esc(c.t)}</p>`).join("")}${wait ? "<p>답장을 쓰는 중입니다…</p>" : ""}</div>` +
  (stop ? `<p><b>${stop}</b></p>` : g.end ? `<div class="row"><p><b>${g.end == "ok" ? "계약했습니다" : "오늘 협상은 끝났습니다"}</b><br><small>${g.end == "ok" ? "‘내 구단’ 장부에 들어갔습니다" : "날짜를 넘기면 이어서 협상합니다"}</small></p>${g.end == "ok" && g.d == S.w.r ? `<button id="again">계약 되돌리기</button>` : ""}</div>`
  : `<form id="talk"><label for="say" class="vh">선수 측에 할 말</label><input type="text" id="say" maxlength="300" autocomplete="off" enterkeyhint="send" placeholder="${sal ? "예: 1억 2천 드릴게요" : "예: 4년 60억 어때요"}" value="${esc(draft)}" ${busy ? "disabled" : ""}>${wait ? `<button type="button" id="halt">멈추기</button>` : `<button class="go" ${busy ? "disabled" : ""}>보내기</button>`}</form>
  <div class="seg tips">${wait ? "" : tips.map(t => `<button type="button" data-t="${esc(t)}" ${busy ? "disabled" : ""}>${t}</button>`).join("")}</div><small>${talkNote ? talkNote + " " : ""}금액을 말하면 공식 제안이 되어 기회를 한 번 씁니다. ${sample ? "Claude가" : "자동 답변이"} 가상의 대리인 역할을 하며, 실제 선수나 대리인의 말이 아닙니다.${g.mood ? ` 분위기 ${g.mood > 0 ? "좋음, 확률 +" : "나쁨, 확률 −"}${Math.abs(g.mood) * 2}%p.` : ""}</small>` + (sal ? `<div><div class="money"><label for="tn">연봉</label><input type="number" id="tn" min="${SAL_MIN}" max="100000" step="100" inputmode="numeric" value="${Math.round(o.total * 1e4)}"><b>만 원</b><span id="df"></span></div><input type="range" id="ts" min="0" max="1000" value="${sS(o.total)}" aria-label="연봉 슬라이더"></div>` : `<div><div class="money"><label for="tn">총액</label><input type="number" id="tn" min="1" max="350" step="0.5" inputmode="decimal" value="${o.total}"><b>억 원</b></div><input type="range" id="ts" min="0" max="1000" value="${toS(o.total)}" aria-label="총액 슬라이더"></div>
  <div class="opts"><label>계약 기간 <b id="yv"></b><input type="range" id="yr" min="1" max="11" value="${o.years}"></label><label>보장 비율 <b id="gv"></b><input type="range" id="gr" min="30" max="100" step="5" value="${o.guar}"></label></div>`) + `
  <div class="prob"><div class="row"><span>이 조건이면 계약 확률</span><span class="big" style="font-size:44px" id="pv"></span></div><div class="meter"><i id="pm"></i></div><small id="ps"></small></div>
  <div class="row"><button id="lock">${L ? F(L.v) + (sal ? " 원으로 봉인함" : "으로 봉인함") : "이 금액으로 봉인"}</button><button class="go" id="send" ${busy ? "disabled" : ""}>제안하기 (오늘 ${TRIES - g.n}번 남음)</button></div>`) + (foot ? `<div class="seg">${foot}</div>` : "") + (kin(p).length ? `<div class="kin"><b>${p.name}의 다른 협상</b>${kin(p).map(q => `<div class="row"><span>${KIND[modeOf(q)]}<br><small>${startOf(q)}년부터, ${stateOf(q)}</small></span><button data-kin="${q.id}">보러 가기</button></div>`).join("")}</div>` : "");
  $("deal").querySelectorAll("[data-kin]").forEach(b => b.onclick = () => goto(who(b.dataset.kin)));
  { const k = p.name + p.b, on = (i, f) => { if ($(i)) $(i).onclick = () => { if (!busy) f(); }; }; on("nx", goNext); on("hold", () => { S.w.met[p.id] = 1; save(); wait4().length ? goNext() : redraw(); }); on("uncut", () => { delete S.w.cut[k]; save(); redraw(); }); if ($("cut")) arm($("cut"), g.end == "ok" ? "연봉은 그대로 나갑니다. 정말 방출" : "정말 방출", () => { if (busy) return; release(k); save(); redraw(); }); }
  $("chat").scrollTop = 1e6; if (stop) return;
  if (g.end) { if ($("again")) $("again").onclick = () => { undo(p.id); save(); drawAll(); }; return; }
  $("talk").onsubmit = e => { e.preventDefault(); const t = $("say").value.trim(); if (t && !busy) talk(p, t); };
  $("deal").querySelectorAll("[data-t]").forEach(b => b.onclick = () => { if (!busy) talk(p, b.dataset.t); }); if (wait) $("halt").onclick = () => busy.ctl.abort();
  const upd = () => { const c = chance(p), a = o.total / o.years, y = startOf(p), room = roomFor(p), over = a > room;
    if (sal) { const d = Math.round((o.total - p.sal) * 1e4); $("df").textContent = d ? `${d > 0 ? "+" : "−"}${Math.abs(d).toLocaleString()}만 (${Math.round(Math.abs(d) / p.sal / 100)}% ${d > 0 ? "인상" : "삭감"})` : "동결"; } else { $("yv").textContent = o.years + "년"; $("gv").textContent = o.guar + "%"; }
    $("pv").textContent = Math.round(c * 100) + "%"; $("pm").style.width = c * 100 + "%";
    $("ps").textContent = `${sal ? "" : `연평균 ${won(a)}, `}${y}년 샐러리캡 여유 ${won(Math.max(0, room))}${y > 2027 ? "(추정)" : ""}${over ? ". 여유를 넘어 제안할 수 없습니다" : ""}${g.floor && c < .01 ? ". 이미 거절당한 조건보다 나아야 합니다" : ""}`; $("send").disabled = over || !!busy; save(); };
  $("ts").oninput = e => { o.total = sal ? sF(+e.target.value) : fromS(+e.target.value); $("tn").value = sal ? Math.round(o.total * 1e4) : o.total; upd(); };
  $("tn").oninput = e => { o.total = sal ? Math.max(SAL_MIN, Math.min(1e5, +e.target.value || 0)) / 1e4 : clamp(e.target.value); $("ts").value = sal ? sS(o.total) : toS(o.total); upd(); }; $("tn").onblur = e => e.target.value = sal ? Math.round(o.total * 1e4) : o.total;
  if (!sal) { $("yr").oninput = e => { o.years = +e.target.value; upd(); }; $("gr").oninput = e => { o.guar = +e.target.value; upd(); }; }
  $("lock").onclick = () => { if (L?.r) return; S.locks[p.id] = { v: o.total, d: today() }; save(); drawDeal(); drawBox(); };
  $("send").onclick = () => { if (busy) return; submit(p); save(); redraw(); };
  upd();
}

function drawPrice() {
  const p = cur(), sal = p.kind == "sal", m = market(p), st = statOf(p), nx = S.next[p.id] || "avg", ys = [2023, 2024, 2025, 2026];
  const f3 = v => v.toFixed(3).replace(/^0/, ""), inn = v => { const f = Math.round(v % 1 * 3); return Math.floor(v) + ["", "⅓", "⅔"][f % 3]; };
  const head = st.p ? ["연도", "경기", "이닝", "평균자책", "승-패", "세-홀", "삼진"] : ["연도", "경기", "타율", "홈런", "타점", "도루", "OPS"];
  const row = y => { const a = st.y[y]; if (!a) return `<tr><td><b>${y}</b></td><td colspan="6">${p.name == "한동희" ? "상무 복무" : "1군 기록 없음"}</td></tr>`;
    const c = st.p ? [a[0], inn(a[1]), a[2].toFixed(2), a[3] + "-" + a[4], a[5] + "-" + a[6], a[9]] : [a[0], f3(a[2] / a[1]), a[5], a[6], a[10], f3((a[2] + a[7] + a[8]) / (a[1] + a[7] + a[8]) + (a[2] + a[3] + 2 * a[4] + 3 * a[5]) / a[1])];
    return `<tr><td><b>${y}</b></td>${c.map(x => `<td class="n">${x}</td>`).join("")}</tr>`; };
  const pc = Math.round((m.mid / p.sal - 1) * 100), way = x => x > 1.03 ? `${Math.round((x - 1) * 100)}% 올림` : x < .97 ? `${Math.round((1 - x) * 100)}% 내림` : "거의 영향 없음";
  $("price").innerHTML = (sal ? `<h3>${p.name}의 2027년 예상 연봉</h3><div class="big huge" style="font-size:clamp(40px,6vw,64px)">${sw(Math.round(m.mid * 100) / 100)} 원</div><p>2026년 ${sw(p.sal)}에서 ${pc ? `${Math.abs(pc)}% ${pc > 0 ? "인상" : "삭감"}` : "동결"}, 절반의 확률로 ${sw(Math.round(m.lo * 100) / 100)}~${sw(Math.round(m.hi * 100) / 100)}</p>${p.rel ? `<p class="sub">${p.team}에서 방출된 선수라 연봉협상 예상의 70%로 낮춰 잡았습니다. 이 비율은 가정입니다.</p>` : m.far ? `<p class="sub">끝난 FA 계약의 연봉이 높아 비교할 사례가 거의 없습니다. 이 예상은 특히 불확실합니다.</p>` : ""}<div style="margin-block:18px"><p><b>다른 선수와 견준 영향</b></p><ul class="sub" style="margin:6px 0;padding-left:20px"><li>출전량: ${way(m.why[0])}</li><li>성적: ${way(m.why[1])}</li><li>지금 연봉 수준: ${way(m.why[2])}</li></ul></div>` : `<h3>${p.name}의 예상 몸값</h3><div class="big huge">${won(m.mid)} 원</div><p>${startOf(p)}년부터 ${m.years}년 기준, 절반의 확률로 ${won(m.lo)}~${won(m.hi)}</p>${p.kind == "ext" && p.fa ? `<p>기다렸다가 ${p.after}년 시즌 뒤 FA가 되면 약 ${won(market(p.fa).mid)}</p>` : !p.kind && isL(p) && p.after > 2026 ? `<p>FA를 기다리지 않고 지금 비FA 다년계약을 맺는다면 약 ${won(predict(p, { ext: true, mult: giants.mult * news() }).mid)}</p>` : ""}<p class="sub" style="margin-block:8px 16px">${p.memo}</p>` +
  (!p.kind && p.after > 2026 ? `<p><b>FA 전까지의 성적 가정</b></p><div class="seg" style="margin-block:6px 18px">${[["bad", "부진"], ["avg", "평년"], ["good", "최고 시즌"]].map(([k, t]) => `<button data-n="${k}" aria-pressed="${nx == k}">${t}</button>`).join("")}</div>` : "") +
  (isP(p) ? "" : `<p><b>수비와 지명타자</b></p><div class="seg" style="margin-block:6px">${[["", "나이로 자동"], ["off", "수비 계속"], ["on", "지명타자 전환"]].map(([k, t]) => `<button data-d="${k}" aria-pressed="${(S.dh[p.id] || "") == k}">${t}</button>`).join("")}</div><p class="sub" style="margin-bottom:18px">지명타자 비중 ${Math.round(m.dh * 100)}%로 계산했습니다. 지명타자만 하면 성적이 같아도 몸값이 ${DH_MULT.toFixed(2)}배로 줄어듭니다.</p>`)) +
  `<table class="stat"><thead><tr>${head.map((x, i) => `<th class="${i ? "n" : ""}">${x}</th>`).join("")}</tr></thead><tbody>${ys.map(row).join("")}</tbody></table>${st.p ? "" : "<small>OPS는 희생플라이를 빼고 계산해 공식 기록과 조금 다를 수 있습니다.</small>"}`;
  $("price").querySelectorAll("[data-d]").forEach(b => b.onclick = () => { S.dh[p.id] = b.dataset.d; if (S.neg[p.id] && !S.neg[p.id].end) delete S.neg[p.id]; save(); drawPrice(); drawLike(); drawDeal(); if (mode == "fa") drawRank(); });
  $("price").querySelectorAll("[data-n]").forEach(b => b.onclick = () => { S.next[p.id] = b.dataset.n; if (S.neg[p.id] && !S.neg[p.id].end) delete S.neg[p.id]; save(); drawPrice(); drawLike(); drawDeal(); });
}

// 연봉협상: 성적과 연봉 수준이 비슷했던 롯데의 실제 협상
const did = d => d.p ? `${d.a[0]}경기 ${Math.round(d.a[1])}이닝 평균자책 ${d.a[2].toFixed(2)}` : `${d.a[0]}경기 타율 ${(d.a[1] ? d.a[2] / d.a[1] : 0).toFixed(3).replace(/^0/, "")} 홈런 ${d.a[5]}개`;
function drawSame() {
  const p = cur(), m = market(p), mx = Math.max(p.sal, m.mid, ...m.like.map(d => Math.max(d.old, d.now) / 1e4));
  $("park").innerHTML = `<div><h3>비슷한 성적에 롯데가 준 연봉</h3><p class="sub">2024~2026년 실제 협상에서 성적, 출전량, 연봉 수준이 가까운 네 건입니다.</p></div>` + m.like.map(d => `<div><p><b>${d.name}</b> ${d.y}년<br><small>직전 시즌 ${did(d)}</small></p><div class="bars" style="margin-top:6px">${bar("이전", d.old / 1e4, mx, 0, sw(d.old / 1e4))}${bar(d.y + "년", d.now / 1e4, mx, 1, sw(d.now / 1e4))}</div></div>`).join("");
}
function drawList() {
  const l = SAL.map(p => ({ p, m: market(p), x: longOf(p) })).sort((x, y) => y.m.mid - x.m.mid), mx = Math.max(...l.map(x => Math.max(x.m.mid, x.p.sal, x.x ? avg(x.x) : 0)));
  $("slist").innerHTML = l.map(({ p, m, x }) => { const ok = okd(p) || !!x, pay = x ? avg(x) : ok ? avg(p) : 0, d = Math.round((m.mid / p.sal - 1) * 100); return `<div class="sl"><button data-s="${p.id}">${p.name}</button><div class="bars">${bar("2026년", p.sal, mx, 0, sw(p.sal))}${bar(x ? "다년" : ok ? "계약" : "예상", ok ? pay : m.mid, mx, 1, sw(ok ? +pay.toFixed(2) : Math.round(m.mid * 100) / 100))}</div><b>${isCut(p) ? "방출" : x ? "면제" : ok ? "완료" : d ? (d > 0 ? "+" : "−") + Math.abs(d) + "%" : "동결"}</b></div>`; }).join("");
  $("slist").querySelectorAll("button").forEach(b => b.onclick = () => choose(b.dataset.s, 1));
}

const line = d => isP(d) ? `평균자책 ${d.st.a.toFixed(2)}, ${Math.round(d.st.n)}이닝` : `타율 ${d.st.a.toFixed(3).replace(/^0/, "")}, 홈런 ${Math.round(d.st.hr)}개`;
const nick = d => d.name.replace(/\(.*/, "");
function drawLike() {
  const p = cur(), m = market(p), me = style(p, 2026); drawTwin(p, m);
  $("liket").textContent = `${p.name}과 비슷했던 선수들`.replace(/(.)과 비슷/, (s, c) => (c.charCodeAt(0) - 0xAC00) % 28 ? s : c + "와 비슷");
  $("likes").textContent = `${p.name}의 최근 4년 평균(최근일수록 크게 반영)은 ${line({ pos: p.pos, st: me })}입니다. 나이, 포지션, 성적 유형이 가장 가까운 계약 네 건을 골랐습니다.`;
  const mx = Math.max(m.mid, ...m.like.map(x => x.now));
  $("like").innerHTML = m.like.map(({ d, now }) => `<div class="lk"><div><b>${nick(d)}</b> ${d.y}년${d.x ? ", 비FA" : ""}<br><small>${d.age}세, ${line(d)}</small></div><div class="bars">${bar("당시", d.total, mx, 0, `${d.term}년 ${ex(d.total)}`)}${bar("지금 시세", now, mx, 1)}</div></div>`).join("") + `<div class="lk"><div><b>${p.name}</b><br><small>${startOf(p) - p.b}세, 모델 예상</small></div><div class="bars">${bar("예상", m.mid, mx, 1, `${m.years}년 ${won(m.mid)}`)}</div></div>`;
}
const eun = n => n + ((n.charCodeAt(n.length - 1) - 0xAC00) % 28 ? "은" : "는");
function drawTwin(p, m) {
  const t = twins(m.q), now = priceNow(t.old), mx = Math.max(now, t.old.total, t.now.total, m.mid), type = TYPES[typeOf(m.q)], lab = d => `${nick(d)} ’${String(d.y).slice(2)}`;
  const why = d => `${eun(nick(d))} ${d.age}세에 ${line(d)}${isP(d) ? "으로" : "로"} ${d.years}년, 연평균 ${won(d.total / d.years)}${d.x ? "(비FA)" : ""}`;
  $("era").innerHTML = `<div><h3>시대가 다른 닮은꼴: ${type.endsWith("투수") ? type : POS[p.pos] + ", " + type}</h3><p class="sub">같은 유형의 옛 선수가 받은 돈이 지금은 얼마쯤인지, 요즘 선수는 얼마를 받는지 견줬습니다.</p></div><div class="bars">${bar(lab(t.old), t.old.total, mx, 0, ex(t.old.total))}${bar("지금 시세", now, mx, 1)}${bar(lab(t.now), t.now.total, mx, 0, ex(t.now.total))}${bar(p.name + " 예상", m.mid, mx, 1)}</div><p class="sub">${why(t.old)}. ${why(t.now)}.</p>`;
}
function drawCap() {
  const mx = CAP[2027] * 1.02, pc = v => v / mx * 100, r = PAYROLL.findIndex(x => x[0] == "롯데"), v = PAYROLL[r][1];
  $("capt").textContent = `롯데는 ${v.toFixed(1)}억 원으로 10개 구단 중 ${r + 1}위입니다. 2026년 상한 ${CAP[2026].toFixed(1)}억까지 ${(CAP[2026] - v).toFixed(1)}억, 2027년 상한 ${CAP[2027].toFixed(1)}억까지 ${(CAP[2027] - v).toFixed(1)}억이 남습니다. 1위 LG보다 ${(PAYROLL[0][1] - v).toFixed(1)}억 적게 썼습니다.`;
  $("cap").innerHTML = PAYROLL.map(([t, x]) => `<div class="bar ${t == "롯데" ? "hot" : ""}"><span>${t}</span><div class="t"><i style="width:${pc(x)}%"></i><u style="left:${pc(CAP[2026])}%"></u></div><b>${x.toFixed(1)}억</b></div>`).join("") + `<small>세로선이 2026년 상한 ${CAP[2026].toFixed(1)}억 원입니다. 2027년부터는 하한 ${FLOOR.toFixed(1)}억 원도 생깁니다.</small>`;
}
let ptab = "C", rtab = "투수";
function drawTop() {
  $("ptab").innerHTML = Object.entries(POS).map(([k, t]) => `<button data-k="${k}" aria-pressed="${k == ptab}">${t}</button>`).join("");
  $("ptab").querySelectorAll("button").forEach(b => b.onclick = () => { ptab = b.dataset.k; drawTop(); });
  $("topt").textContent = mode == "ext" ? "포지션별 비FA 다년계약" : "포지션별 역대 FA 계약"; $("tops").textContent = `${mode == "ext" ? "FA가 되기 전에 맺은 다년계약" : "2007년 이후 FA 계약"} 가운데 큰 순서입니다. 주황 막대는 같은 선수를 2027년에 다시 계약한다고 보고 환산한 금액입니다.`;
  const r = TRAIN.filter(d => d.pos == ptab && d.y >= 2007 && !!d.x == (mode == "ext")).sort((a, b) => b.total - a.total).slice(0, 10).map(d => ({ d, now: priceNow(d) })), mx = Math.max(...r.map(x => Math.max(x.now, x.d.total)));
  $("ptop").innerHTML = r.map(({ d, now }) => `<div class="lk"><div><b>${nick(d)}</b> ${d.y}년 ${d.to}<br><small>${d.age}세 ${TYPES[typeOf(d)]}, ${line(d)}</small></div><div class="bars">${bar("당시", d.total, mx, 0, `${d.term}년 ${ex(d.total)}`)}${d.y < NOW ? bar("지금 시세", now, mx, 1) : ""}</div></div>`).join("") || "<p>기록을 찾은 비FA 다년계약이 아직 없습니다.</p>";
}
function drawTeam() {
  $("yrs").innerHTML = [2027, 2028, 2029].map(y => `<button data-y="${y}" aria-pressed="${y == year}">${y}년</button>`).join(""); $("yrs").querySelectorAll("button").forEach(x => x.onclick = () => { year = +x.dataset.y; drawTeam(); });
  $("teamt").textContent = `내 구단, ${year}년 살림`; $("post").textContent = `연봉이 확인된 국내 선수의 ${year}년 예상 연봉 합계입니다.`;
  const b = books(year), cap = capOf(year), room = cap - b.sum, mx = Math.max(cap * 1.05, b.sum), known = ROSTER.filter(r => !r.usd && r.s != null);
  $("tsum").textContent = b.sum.toFixed(1) + "억 원";
  $("troom").textContent = room >= 0 ? `${year}년 ${year > 2028 ? "예상 상한" : "상한"} ${cap.toFixed(1)}억까지 ${room.toFixed(1)}억 남았습니다` : `${year}년 ${year > 2028 ? "예상 상한" : "상한"} ${cap.toFixed(1)}억을 ${(-room).toFixed(1)}억 넘었습니다`;
  $("tg").innerHTML = `<i style="width:${b.base / mx * 100}%"></i><i class="add" style="width:${b.add / mx * 100}%"></i><u style="left:${cap / mx * 100}%"></u>`;
  const top = known.map(r => r.s).sort((x, y) => y - x).slice(0, 40).reduce((s, x) => s + x, 0);
  $("tnote").textContent = `${b.add ? "주황은 다른 팀에서 데려온 선수입니다. " : ""}출발점은 공식 합계 109.1억이고, 임지열과 정철원의 트레이드를 반영하고, 2026년에 끝난 유강남·노진혁·한현희 계약의 계약금 연평균 ${ENDED.toFixed(1)}억을 뺐습니다. 아래 명단의 2026년 연봉 상위 40명은 ${top.toFixed(1)}억이고, 공식 합계와의 차이는 계약금 연평균, 옵션, 팀을 떠난 선수의 몫입니다.${b.cut ? ` 예외 선수로 ${(-b.cut).toFixed(1)}억을 뺐는데, 공식 합계에 이미 예외 선수가 적용됐는지는 확인하지 못했습니다.` : ""} 새 계약은 시작하는 해부터 연평균으로 넣습니다.${year > 2027 ? " 계약하지 않은 선수는 지금 연봉이 그대로 이어진다고 봤고, 2029년 상한은 해마다 5% 오르는 규칙으로 계산했습니다." : ""}`;
  $("exs").innerHTML = `<option value="">지정하지 않음</option>` + known.filter(r => r.from <= 2020).map(r => `<option value="${r.n + r.b}" ${S.ex == r.n + r.b ? "selected" : ""}>${r.n} (${won(payOf(r, year))})</option>`).join("");
  const G = ["투수", "포수", "내야수", "외야수"], sum = G.map(g => known.filter(r => r.g == g).reduce((s, r) => s + payOf(r, year), 0) + signed().filter(p => !isL(p) && runs(p, year) && (isP(p) ? "투수" : POS[p.pos]) == g).reduce((s, p) => s + avg(p), 0)), tm = Math.max(...sum), all = sum.reduce((s, x) => s + x, 0);
  $("tpos").innerHTML = G.map((g, i) => bar(g, sum[i], tm, i == sum.indexOf(tm), `${sum[i].toFixed(1)}억, ${Math.round(sum[i] / all * 100)}%`)).join("");
  const g = signed(); $("signed").innerHTML = g.map(p => `<div class="row"><span><b>${p.name}</b><br><small>${isCut(p) ? "방출, 연봉은 지급. " : ""}${p.kind == "sal" ? `${p.rel ? "방출 선수 영입" : "연봉협상"}, 2027년 ${sw(avg(p))}` : `${p.kind ? "비FA" : "FA"}, ${startOf(p)}년부터 ${S.offer[p.id].years}년 ${ex(S.offer[p.id].total)}, 연평균 ${won(avg(p))}`}</small></span>${S.w.end || (S.neg[p.id].d || 0) != S.w.r ? "" : `<button data-x="${p.id}">취소</button>`}</div>`).join("") || "<p>아직 없습니다. 협상 페이지에서 계약하면 여기에 들어옵니다.</p>";
  $("signed").querySelectorAll("button").forEach(x => x.onclick = () => { undo(x.dataset.x); save(); drawTeam(); drawRoster(); drawWinter(); });
}
function drawRoster() {
  $("rtab").innerHTML = ["투수", "포수", "내야수", "외야수", "외국인", "군 복무"].map(t => `<button aria-pressed="${t == rtab}" data-k="${t}">${t} ${ROSTER.filter(r => t == "군 복무" ? r.mil : r.g == t && !r.mil).length}</button>`).join("");
  $("rtab").querySelectorAll("button").forEach(b => b.onclick = () => { rtab = b.dataset.k; drawRoster(); });
  const plus = signed().filter(p => !isL(p) && startOf(p) == 2027 && (isP(p) ? "투수" : POS[p.pos]) == rtab);
  $("rtb").innerHTML = plus.map(p => `<tr><td><b>${p.name}</b><br><small>2027년 ${2027 - p.b}세, ${p.team}에서 영입</small></td><td class="n"></td><td class="n">${sw(+avg(p).toFixed(2))}</td></tr>`).join("") + ROSTER.filter(r => rtab == "군 복무" ? r.mil : r.g == rtab && !r.mil).map(r => { const at = l => l.find(q => isL(q) && q.name == r.n && q.b == r.b), p = at(LOTTE), k = r.n + r.b, done = dealOf(r, 2027), memo = r.mil || r.note || (p ? `${p.after}년 뒤 FA` : ""), gone = cutOn(k), same0 = S.w.cut[k] == S.w.r, go = gone ? [] : [["salary", "연봉", at(SAL)], ["ext", "비FA", at(EXT)]].filter(x => x[2]);
    return `<tr><td><b>${r.n}</b>${go.map(([m, t, q]) => `<button data-p="${q.id}" data-m="${m}" aria-label="${r.n} ${t} 협상">${t}</button>`).join("")}${r.usd || r.mil || S.w.end ? "" : gone ? same0 ? `<button data-un="${k}">되돌리기</button>` : "" : `<button data-cut="${k}" aria-label="${r.n} 방출">방출</button>`}<br><small>${gone ? "방출, " : ""}2027년 ${2027 - r.b}세${memo ? ", " + memo : ""}</small></td><td class="n">${r.usd ? "" : r.s == null ? "미확인" : r.s >= 1 ? +r.s.toFixed(2) + "억" : Math.round(r.s * 1e4).toLocaleString() + "만"}</td><td class="n">${r.usd ? r.usd + "만 달러" : done || gone ? sw(+payOf(r, 2027).toFixed(2)) : `<input type="number" min="0" max="60" step="0.1" inputmode="decimal" data-s="${k}" aria-label="${r.n} 2027년 연봉" value="${S.sal[k] ?? r.s ?? ""}">`}</td></tr>`; }).join("");
  $("rtb").querySelectorAll("[data-cut]").forEach(b => arm(b, payOf(ROSTER.find(r => r.n + r.b == b.dataset.cut), 2027) && /년까지/.test(ROSTER.find(r => r.n + r.b == b.dataset.cut).note || "") ? "연봉은 나갑니다. 정말 방출" : "정말 방출", () => { release(b.dataset.cut); save(); drawTeam(); drawRoster(); drawWinter(); }));
  $("rtb").querySelectorAll("[data-un]").forEach(b => b.onclick = () => { delete S.w.cut[b.dataset.un]; save(); drawTeam(); drawRoster(); drawWinter(); });
  $("rtb").querySelectorAll("[data-p]").forEach(b => b.onclick = () => { S.at[b.dataset.m] = b.dataset.p; save(); location.hash = b.dataset.m; });
  $("rtb").querySelectorAll("input").forEach(x => x.oninput = () => { if (x.value === "") delete S.sal[x.dataset.s]; else S.sal[x.dataset.s] = Math.max(0, Math.min(60, +x.value || 0)); save(); drawTeam(); });
}
const LEAD = { salary: "올겨울 1년 연봉을 다시 정할 롯데 선수입니다.", fa: "FA와 방출 선수를 데려오는 곳입니다. 날짜가 지나면 다른 구단이 먼저 데려갈 수 있습니다.", ext: "FA가 되기 전에 다년계약으로 붙잡을 롯데 선수입니다. 성공하면 연봉협상은 하지 않아도 됩니다." };
function route() {
  const k = location.hash.slice(1), t = k == "team"; if (MODES[k]) mode = k; else if (k == "deal-page") mode = "fa";
  $("deal-page").hidden = t; $("team-page").hidden = !t; for (const m of [...Object.keys(MODES), "team"]) $("go-" + m).toggleAttribute("aria-current", t ? m == "team" : m == mode);
    if (t) { drawWinter(); drawTeam(); drawRoster(); } else { $("lead").textContent = LEAD[mode]; drawAll(); showPick(); }
  scrollTo(0, 0);
}
addEventListener("hashchange", route); $("exs").onchange = e => { S.ex = e.target.value; save(); drawTeam(); };
const verdict = (t, mine) => t >= 70 ? (mine ? "꼭 잡을 만합니다" : "사직에 데려올 만합니다") : t >= 50 ? (mine ? "조건이 맞으면 잡을 만합니다" : "조건이 맞으면 데려올 만합니다") : (mine ? "큰돈을 쓰기엔 신중해야 합니다" : "사직에는 신중해야 합니다");
function drawPark() {
  const p = cur(), own = S.own[p.id] || {}, st = statOf(p);
  $("park").innerHTML = `<div><h3>사직구장 적합도</h3><p class="sub">${st.h ? { 우: "우", 좌: "좌", 양: "양" }[st.h] + (st.p ? "투수" : "타자") + ", " : ""}최근 4년 성적 유형으로 추정</p></div><div id="pk" style="display:grid;gap:18px"></div>
  <div><p><b>실제 사직 기록을 넣으면 더 정확해집니다</b></p><div class="own" style="margin-block:8px"><label for="ov">${st.p ? "사직 평균자책" : "사직 OPS"}<input type="number" id="ov" step="0.001" min="0" max="20" inputmode="decimal" value="${own.v ?? ""}"></label><label for="on">${st.p ? "사직 이닝" : "사직 타석"}<input type="number" id="on" step="1" min="0" max="5000" inputmode="numeric" value="${own.n ?? ""}"></label></div><small>KBO 기록실의 선수 페이지에서 ‘경기별기록’의 구장별 표를 보면 나옵니다. KBO가 자동 수집을 금지해 직접 넣는 방식으로 만들었습니다. <a href="https://www.koreabaseball.com/Player/Search.aspx">KBO 선수 검색</a></small></div>`;
  const upd = () => { const s = sajik(p, S.own[p.id]); $("pk").innerHTML = `<div><div class="big huge">${s.park}점</div><p><b>${verdict(s.total, !p.team)}</b></p><p class="sub">사직 적합 ${s.park}점과 롯데 약점 보강 ${s.need}점의 평균은 ${s.total}점입니다.${s.w ? ` 넣은 사직 기록을 ${Math.round(s.w * 100)}% 반영했습니다.` : ""}</p></div><div class="bars">${s.parts.map(x => bar(x[0], x[1], 100, 0, x[1] + "점")).join("")}</div><small>${s.parts.map(x => x[0] + " " + x[3]).join(", ")}. 점수는 비교 선수들 사이의 백분위입니다. 롯데는 2026년 팀 홈런 최하위(113개), 홈 평균자책 9위(5.28)였습니다.</small>`; };
  upd(); for (const i of ["ov", "on"]) $(i).oninput = () => { S.own[p.id] = { v: +$("ov").value || undefined, n: +$("on").value || undefined }; save(); upd(); if (mode == "fa") drawRank(); };
}
function drawRank() {
  const r = [...NEXT, ...OPEN].map(p => ({ p, s: sajik(p, S.own[p.id]) })).sort((a, b) => b.s.total - a.s.total);
  $("rank").innerHTML = r.map(({ p, s }) => `<div class="bar ${s.total >= 60 ? "hot" : ""}" style="grid-template-columns:104px minmax(0,1fr) 116px"><button data-r="${p.id}" style="padding:4px 10px">${p.name}</button><i style="width:${s.total}%"></i><span style="text-align:right"><b>${s.total}점</b><br><small>시세 ${won(market(p).mid)}</small></span></div>`).join("");
  $("rank").querySelectorAll("button").forEach(b => b.onclick = () => choose(b.dataset.r, 1));
}
function drawBox() {
  const L = Object.entries(S.locks).filter(([id]) => who(id)), F = id => who(id).kind == "sal" ? sw : ex;
  $("locks").innerHTML = L.map(([id, l]) => `<div class="row"><span><b>${who(id).name} ${F(id)(l.v)}</b> ${{ sal: "연봉", ext: "비FA" }[who(id).kind] || "FA"}<br><small>${l.d} 봉인, ${l.r ? `실제 ${F(id)(RESULTS[id])}, ${l.r.p}포인트` : who(id).kind == "sal" ? "연봉 계약 발표를 기다리는 중" : who(id).kind || who(id).after == 2026 ? "계약 발표를 기다리는 중" : `${who(id).after}년 시즌 뒤 확인`}</small></span>${l.r ? "" : `<button data-u="${id}">취소</button>`}</div>`).join("") || "<p>협상 화면에서 ‘이 금액으로 봉인’을 누르면 여기에 담깁니다.</p>";
  $("locks").querySelectorAll("button").forEach(b => b.onclick = () => { delete S.locks[b.dataset.u]; save(); drawBox(); drawDeal(); });
}
function settle() { for (const id in S.locks) { const l = S.locks[id], a = RESULTS[id]; if (a && !l.r) { l.r = { p: Math.max(l.v / a, a / l.v) <= HIT + 1e-9 ? PRIZE : 0 }; S.pts += l.r.p; } } }

function drawClub() {
  $("news").innerHTML = NEWS.map((n, i) => `<li><input type="checkbox" id="n${i}" ${S.off.includes(i) ? "" : "checked"} aria-label="${n.o} ${n.d} 기사 반영"><div>${n.t}<br><small>${n.d} <a href="${n.u}">${n.o}</a></small></div><b>${n.s > 0 ? "+" : ""}${n.s}</b></li>`).join("");
  const say = () => { const m = news(), t = m < .95 ? "최근 뉴스는 신중한 쪽" : m > 1.05 ? "최근 뉴스는 지갑을 여는 쪽" : "최근 뉴스는 중립"; $("nm").textContent = `계약 ${giants.n}건을 보면 롯데는 시세의 ${giants.mult.toFixed(2)}배를 썼고, ${t}입니다. 두 값을 곱한 ${(giants.mult * m).toFixed(2)}배를 롯데 선수의 예상 몸값에 반영합니다.`; };
  say(); NEWS.forEach((_, i) => $("n" + i).onchange = e => { S.off = S.off.filter(x => x != i); if (!e.target.checked) S.off.push(i); save(); say(); drawAll(); });
}

const art = (bg, s) => `<svg viewBox="0 0 240 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect x="-200" width="640" height="150" fill="${bg}"/>${s}</svg>`;
const GOODS = [
  { id: "burger", n: "버거 세트 교환권", c: 60, a: art("#ffd9a8", `<ellipse cx="120" cy="128" rx="66" ry="8" fill="#0003"/><path d="M62 72q0-44 58-44t58 44z" fill="#d98232"/><path d="M150 36q28 10 28 36h-24z" fill="#b8641c"/><path d="M58 74h124l-10 14-14-8-14 9-15-9-16 9-14-9-14 8z" fill="#5da63a"/><rect x="60" y="88" width="120" height="16" rx="8" fill="#6b3518"/><path d="M62 106h116q0 20-18 20H80q-18 0-18-20z" fill="#d98232"/><g fill="#fff3d6"><ellipse cx="100" cy="44" rx="5" ry="3"/><ellipse cx="122" cy="38" rx="5" ry="3"/><ellipse cx="140" cy="50" rx="5" ry="3"/></g>`) },
  { id: "towel", n: "응원 타월", c: 120, a: art("#f2661f", `<path d="M40 44h160v62H40z" fill="#fff"/><path d="M40 44h160v10H40zM40 96h160v10H40z" fill="#0c2740"/><path d="M40 106v10M60 106v10M80 106v10M100 106v10M120 106v10M140 106v10M160 106v10M180 106v10M200 106v10" stroke="#fff" stroke-width="3"/><path d="M84 78q18-20 36 0 18-20 36 0" stroke="#1f7fae" stroke-width="8" fill="none" stroke-linecap="round"/>`) },
  { id: "ticket", n: "야구장 입장권 1매", c: 180, a: art("#1f7fae", `<g transform="rotate(-7 120 75)"><path d="M40 38h160v24a13 13 0 0 0 0 26v24H40V88a13 13 0 0 0 0-26z" fill="#fff"/><path d="M152 42v66" stroke="#9db4c2" stroke-width="3" stroke-dasharray="5 5"/><path d="M96 54l30 24-30 24-30-24z" fill="#d99a5a"/><path d="M96 64l18 14-18 14-18-14z" fill="#5da63a"/></g>`) },
  { id: "jersey", n: "홈 유니폼", c: 300, a: art("#8fd3ef", `<path d="M88 24l-44 22 14 32 20-8v66h84V70l20 8 14-32-44-22q-32 22-64 0z" fill="#fff"/><path d="M162 70v66h-26q12-40 8-96z" fill="#d5e4ec"/><path d="M120 36v100" stroke="#0c2740" stroke-width="3"/><path d="M88 24q32 22 64 0" stroke="#d3202f" stroke-width="5" fill="none"/>`) }
];
function drawShop() {
  $("goods").innerHTML = GOODS.map(g => `<div>${g.a}<div><h3>${g.n}</h3><p>${g.c.toLocaleString()}포인트</p></div><button class="${S.pts >= g.c ? "go" : ""}" data-g="${g.id}" ${S.pts < g.c ? "disabled" : ""}>${S.pts < g.c ? (g.c - S.pts).toLocaleString() + "포인트 더 필요" : "교환하기"}</button></div>`).join("");
  $("goods").querySelectorAll("button").forEach(b => b.onclick = () => { const g = GOODS.find(x => x.id == b.dataset.g); if (S.pts < g.c) return; S.pts -= g.c; S.coupons.unshift({ g: g.id, d: today() }); save(); drawShop(); });
  $("mine").innerHTML = S.coupons.map(c => `<div class="tick"><div><b>${GOODS.find(g => g.id == c.g).n}</b><br><small>${c.d} 교환</small></div><b>체험용, 사용 불가</b></div>`).join("");
}
function drawData() {
  const q = $("q").value.trim(); $("tb").innerHTML = DEALS.filter(p => !q || (p.name + p.from + p.to + p.y).includes(q)).sort((a, b) => b.y - a.y || b.total - a.total).map(p => `<tr><td><b>${p.name}</b></td><td>${p.y}</td><td>${p.from == p.to ? p.to + " 잔류" : p.from + " → " + p.to}</td><td>${p.age}세 ${POS[p.pos]} ${p.x ? "비FA" : p.grade == "-" ? "" : p.grade}</td><td>${p.term}</td><td class="n"><b>${ex(p.total)}</b></td><td class="n">${p.loo ? won(p.loo) : "제외"}</td></tr>`).join("");
}
function start(d) {
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
  if (d && d.locks) Object.assign(S, d);
  for (const k of ["next", "offer", "neg", "own", "locks", "sal", "dh", "at"]) S[k] ||= {}; delete S.g; if (S.sel) S.at.fa ||= S.sel; delete S.sel;
  if (!S.w) { S.w = newWinter(); for (const id in S.neg) { const g = S.neg[id]; g.k ??= g.n || 0; g.log = g.log.filter(c => c.me || !/^(저희는 )?3[56]\d\.\d+억/.test(c.t)); if (g.k) S.w.met[id] = 1; if (!g.end) g.n = Math.min(g.n || 0, TRIES - 1); } }
  settle(); save(); drawClub(); drawShop(); drawData();
  const rate = d => Math.round(d.filter(p => Math.abs(p.res) <= Math.log(2)).length / d.length * 100), fa = RECENT.filter(p => !p.x), near = d => Math.round(d.filter(x => Math.abs(x.e) <= Math.log(1.2)).length / d.length * 100);
  $("acc").textContent = `역대 계약 ${TRAIN.length}건으로 학습했습니다. 그 계약을 빼고 맞혀 보면 2023년 이후 FA의 ${rate(fa)}%, 전체의 ${rate(TRAIN)}%가 실제 금액의 2배 안에 듭니다. 과거 계약만 보고 다음 해를 맞히는 더 어려운 시험(2024~2027년)에서는 71%입니다. 연봉협상은 롯데의 2024~2026년 협상 ${SAL_DEALS.length}건으로 따로 학습했고, 그 건을 빼고 맞혀 보면 ${near(SAL_DEALS)}%, 최근 2년의 주요 선수만 보면 ${near(SAL_DEALS.filter(d => d.y >= 2025))}%가 실제 연봉의 20% 안에 듭니다. 여전히 오차가 크니 금액 하나보다 범위로 보세요.`;
  $("src").innerHTML = "출처: " + SOURCES.map(s => `<a href="${s[1]}">${s[0]}</a>`).join(", ");
  route();
}
$("q").oninput = drawData;
window.claude?.hot?.snapshot?.(() => S);
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
}
