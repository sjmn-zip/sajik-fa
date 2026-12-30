// node test.js : 모델 오차, 미래 예측 시험, 예측·비교 선수·사직 점수·협상 확률 출력
const E = require("./engine.js"), { LOTTE, NEXT, OPEN, NEWS } = require("./lotte.js");
const met = e => { const a = e.map(Math.abs).sort((x, y) => x - y), n = a.length; return `n${n} RMSE ${Math.sqrt(a.reduce((s, v) => s + v * v, 0) / n).toFixed(3)} 중앙 ${Math.exp(a[n >> 1]).toFixed(2)}배 2배 안 ${Math.round(a.filter(v => v <= Math.log(2)).length / n * 100)}%`; };
console.log("계약", E.DEALS.length, "학습", E.TRAIN.length);
console.log("2023년 이후 FA", met(E.RECENT.filter(p => !p.x).map(p => p.res)), "| 비FA", met(E.TRAIN.filter(p => p.x).map(p => p.res)), "| 전체", met(E.TRAIN.map(p => p.res)));
const fw = [], fo = []; for (const y of [2024, 2025, 2026, 2027]) { const te = E.TRAIN.filter(p => p.y == y && !p.x), run = f => { const m = E.learn(E.TRAIN.filter(p => p.y < y && f(p)).map(p => ({ ...p }))); return te.map(p => Math.log(p.total) - m.at({ ...p })); }; fw.push(...run(() => 1)); fo.push(...run(p => p.y >= 2023 && !p.x)); }
console.log("과거로 다음 해 맞히기: 역대 자료", met(fw), "| 2023년 이후 FA만", met(fo));
const mult = E.club("롯데").mult * E.newsMult(NEWS); console.log("롯데", E.club("롯데"), "뉴스", E.newsMult(NEWS).toFixed(2));
for (const p of [...LOTTE, ...NEXT, ...OPEN]) { const o = { mult: LOTTE.includes(p) ? mult : 1 }, m = E.predict(p, o); if (!isFinite(m.mid)) throw p.name;
  console.log(p.name, m.mid.toFixed(0), `(${m.lo.toFixed(0)}~${m.hi.toFixed(0)})`, m.years + "년", "부진/최고", E.predict(p, { ...o, next: "bad" }).mid.toFixed(0), E.predict(p, { ...o, next: "good" }).mid.toFixed(0), "비FA", E.predict(p, { ...o, ext: true }).mid.toFixed(0), "사직", E.sajik(p).total, "|", m.like.map(l => `${l.d.name}${l.d.y}${l.d.x ? "비" : ""} ${l.d.total}→${l.now.toFixed(0)}`).join(", ")); }
for (const [n, y] of [["박용택", 2011], ["박용택", 2015], ["이대호", 2017], ["심정수", 2005], ["김태균", 2016], ["구자욱", 2027], ["김주원", 2027], ["노시환", 2026]]) { const p = E.TRAIN.find(d => d.name == n && d.y == y); console.log(n, y, p.total, "→ 지금", E.priceNow(p).toFixed(0), "모델", p.loo.toFixed(0), JSON.stringify(p.st)); }
console.log("50억 시세", [30, 40, 50, 60, 80].map(t => t + ":" + Math.round(E.accept({ total: t, years: 4, guar: 85 }, { mid: 50, years: 4 }) * 100) + "%").join(" "));
