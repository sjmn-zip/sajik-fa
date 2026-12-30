// 롯데 예비 FA, 구단 뉴스, 출처. 새 소식이 나오면 이 파일만 고치면 됩니다.
const LOTTE = [
  { id: "psw", name: "박세웅", b: 1995, pos: "SP", grade: "A", after: 2027, memo: "5년 90억 원 다년계약이 2027년에 끝나고 첫 FA가 됩니다." },
  { id: "nga", name: "나균안", b: 1998, pos: "SP", grade: "B", after: 2027, memo: "포수로 등록된 2년 덕분에 FA가 빨리 옵니다." },
  { id: "jjw", name: "전준우", b: 1986, pos: "OF", grade: "C", after: 2027, memo: "4년 최대 47억 원 계약의 마지막 해가 2027년입니다. 은퇴 여부가 변수입니다." },
  { id: "ygn", name: "유강남", b: 1992, pos: "C", grade: "B", after: 2027, memo: "80억 원 계약이 끝났지만 등록일수가 모자라 2027년 뒤 FA에 다시 도전합니다." },
  { id: "njh", name: "노진혁", b: 1989, pos: "IF", grade: "B", after: 2027, memo: "50억 원 계약이 끝났고, 2027년 등록일수를 채워야 FA가 됩니다." },
  { id: "hhh", name: "한현희", b: 1993, pos: "RP", grade: "B", after: 2027, memo: "3+1년 최대 40억 원 계약이 끝났고, 2027년 등록일수를 채워야 FA가 됩니다." },
  { id: "hdh", name: "한동희", b: 1999, pos: "IF", grade: "B", after: 2028, memo: "팀 홈런 113개 중 25개를 쳤습니다. 언론에서 ‘100억 FA’ 후보로 부릅니다." },
  { id: "cjy", name: "최준용", b: 2001, pos: "RP", grade: "B", after: 2028, memo: "아시안게임 금메달로 병역을 해결해 2028년 시즌 뒤 FA가 됩니다." },
  { id: "kwj", name: "김원중", b: 1993, pos: "RP", grade: "B", after: 2028, memo: "2025년에 시작한 4년 54억 원 계약이 끝나면 두 번째 FA입니다." },
  { id: "ksm", name: "고승민", b: 2000, pos: "IF", grade: "B", after: 2029, memo: "2029년 시즌 뒤 FA 자격을 얻습니다. 2026년 초 30경기 출장정지 징계를 받았습니다." }
];
// 2026-12-28 기준 아직 계약하지 않은 이번 겨울 FA
const OPEN = [
  { id: "o1", name: "김민혁", b: 1995, pos: "OF", grade: "A", team: "KT" }, { id: "o2", name: "오윤석", b: 1992, pos: "IF", grade: "B", team: "KT" },
  { id: "o3", name: "김민수", b: 1992, pos: "RP", grade: "B", team: "KT" }, { id: "o4", name: "한승혁", b: 1993, pos: "RP", grade: "B", team: "KT" },
  { id: "o5", name: "최재훈", b: 1989, pos: "C", grade: "B", team: "한화" }, { id: "o6", name: "권희동", b: 1990, pos: "OF", grade: "B", team: "NC" },
  { id: "o7", name: "박치국", b: 1998, pos: "RP", grade: "B", team: "두산" }
].map(p => ({ ...p, after: 2026, open: 1, memo: `${p.team}에서 뛰었고 12월 28일 기준 아직 계약하지 않았습니다.` }));
// 2027년 시즌 뒤 FA로 보도된 다른 팀 선수 (재경일보 2026.12.19). 등급은 가정
const NEXT = [
  { id: "n1", name: "나성범", b: 1989, pos: "OF", grade: "B", team: "KIA" }, { id: "n2", name: "박건우", b: 1990, pos: "OF", grade: "B", team: "NC" },
  { id: "n3", name: "김재윤", b: 1990, pos: "RP", grade: "B", team: "삼성" }, { id: "n4", name: "김지찬", b: 2001, pos: "OF", grade: "B", team: "삼성" }
].map(p => ({ ...p, after: 2027, memo: `${p.team} 소속이고 2027년 시즌 뒤 FA가 될 것으로 보도됐습니다.` }));
// 계약이 발표되면 { psw: 60 } 처럼 총액(억)을 적으세요. 봉인한 예측이 자동으로 채점됩니다.
// 연봉협상은 { "s나균안1998": 3 }, 비FA는 { xnga: 100 } 처럼 적습니다.
const RESULTS = {};
// s: 구단이 돈을 더 쓸 신호면 +, 아낄 신호면 − (−2 ~ +2, 직접 읽고 매긴 점수)
const NEWS = [
  { d: "2026.12.24", o: "파이낸셜뉴스", u: "https://www.fnnews.com/news/202612240603470287", s: -1, t: "다른 구단이 큰돈을 쓰는 동안 롯데는 외부 FA를 영입하지 않았다" },
  { d: "2026.12.19", o: "재경일보", u: "https://news.jkn.co.kr/post/1178453", s: 1, t: "나균안을 지키려고 연봉을 올려 보상금 장벽을 높이는 방안을 검토한다" },
  { d: "2026.12.15", o: "스포츠경향", u: "https://sports.khan.co.kr/article/202612151615003/", s: 2, t: "2026년 상위 40명 연봉 109억 1,220만 원, 샐러리캡까지 약 34억 8,500만 원 여유" },
  { d: "2026.12.11", o: "스포티비뉴스", u: "https://www.spotvnews.co.kr/news/articleView.html?idxno=1024647", s: -1, t: "박세웅·나균안과 장기계약 논의가 아직 없고, 육성에 무게를 둔다" },
  { d: "2026.12.01", o: "일간스포츠", u: "https://isplus.com/article/view/isp202612010091", s: 0, t: "170억 원 3인방을 방출하지 않고 크게 깎은 연봉으로 동행할 전망이다" },
  { d: "2026.01.13", o: "OSEN", u: "https://osen.co.kr/article/G1112727415", s: -2, t: "3인방의 FA 재자격이 무산됐고, 실패한 투자가 자금 운용을 조였다" },
  { d: "2025.11.17", o: "OSEN", u: "https://osen.co.kr/article/G1112697606", s: -2, t: "3년 동안 외부 FA 영입이 없었고 뒤로 몰린 연봉이 샐러리캡을 눌렀다" },
  { d: "2025.11.15", o: "OSEN", u: "https://osen.co.kr/article/G1112696830", s: -2, t: "박찬호에게 제대로 된 제안을 하지 않았고, 대형 FA에 회의적이다" },
  { d: "2025.11.12", o: "엑스포츠뉴스", u: "https://www.xportsnews.com/article/2077410", s: 0, t: "대형 영입 필요성은 크지만 앞선 실패가 부담이다" },
  { d: "2024.11.03", o: "OSEN", u: "https://v.daum.net/v/20241103114053538", s: 1, t: "외부 영입 대신 김원중·구승민 등 내부 FA를 붙잡는 데 돈을 쓴다" }
];
const SOURCES = [
  ["나무위키 역대 FA","https://namu.wiki/w/KBO%20리그/역대%20FA"],
  ["나무위키 비FA 다년계약","https://namu.wiki/w/비FA%20다년계약"],
  ["나무위키 롯데 선수단","https://namu.wiki/w/롯데%20자이언츠/선수단"],
  ["나무위키 롯데 스토브리그(연봉 협상 결과)","https://namu.wiki/w/롯데%20자이언츠/2026년/스토브리그"],
  ["최저연봉 3,300만 원","https://osen.co.kr/article/G1112736163"],
  ["OSEN 구단별 샐러리캡","https://www.osen.co.kr/article/G1112923646"],
  ["뉴스1 롯데 외국인 재계약","https://www.news1.kr/sports/baseball/6384040"],
  ["삼성 라이온즈 FA 선수 현황","https://www.samsunglions.com/history/stat_6_4.asp"],
  ["뉴시스 김주원 10년 310억","https://mobile.newsis.com/view/NISX20261223_0003921502"],
  ["월간중앙 2022 FA 총결산","https://www.m-joongang.com/news/articleView.html?idxno=335291"],
  ["서울신문 박용택 4년 50억","https://m.seoul.co.kr/news/2014/11/26/20141126800238"],
  ["스포츠경향 박용택 최대 34억","https://sports.khan.co.kr/article/201011032337433"],
  ["선수 연도별 기록: 한국어 위키백과 (CC BY-SA 4.0)", "https://ko.wikipedia.org/"], ["2027년 뒤 FA 예고", "https://news.jkn.co.kr/post/1178453"], ["사직 담장과 홈런", "https://v.daum.net/v/20250903113314093"], ["롯데 홈 성적", "https://sports.khan.co.kr/article/202612151711003/"],
  ["2023년 계약", "https://v.daum.net/v/20230114183908049"], ["2024년 계약 19건", "https://www.mt.co.kr/sports/2024/01/26/2024012613375998110"],
  ["2025년 계약", "https://www.xportsnews.com/article/1938094"], ["2025년 등급", "https://www.xportsnews.com/article/1925519"],
  ["2026년 등급", "https://www.etoday.co.kr/news/view/2524222"], ["2026년 총액", "https://www.yagoonara.com/stove/2025/fa"],
  ["2027년 계약", "https://many-information.com/kbo-fa-2027-22-players-tracker-hub-202612/"], ["2027년 총액 998억", "https://senmoney.co.kr/news/100201"],
  ["롯데 FA 일정", "https://www.osen.co.kr/article/G1112883906"],
  ["롯데 팀 홈런", "https://www.fnnews.com/news/202612261208318345"]
];
if (typeof module != "undefined") module.exports = { LOTTE, OPEN, NEXT, NEWS };
