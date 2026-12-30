// 계약 데이터 + 예측 모델. stats.js 다음에 불러옵니다. 브라우저와 node(test.js)에서 같은 파일을 씁니다.
if (typeof require != "undefined") globalThis.STATS = require("./stats.js").STATS;
// 한 줄 = 시즌|선수|출생연도|포지션(SP 선발, RP 불펜, C 포수, IF 내야, OF 외야)|등급|원소속|계약팀|연수(보장+옵션)|최대 총액(억)
const RAW = `2023|원종현|1987|RP|C|NC|키움|4|25
2023|유강남|1992|C|A|LG|롯데|4|80
2023|박동원|1990|C|A|KIA|LG|4|65
2023|장시환|1987|RP|C|한화|한화|3|9.3
2023|채은성|1990|OF|A|LG|한화|6|90
2023|양의지|1987|C|B|NC|두산|4+2|152
2023|노진혁|1989|IF|B|NC|롯데|4|50
2023|이태양|1990|SP|C|SSG|한화|4|25
2023|박민우|1993|IF|A|NC|NC|5+3|140
2023|박세혁|1990|C|A|두산|NC|4|46
2023|김상수(내야)|1990|IF|B|삼성|KT|4|29
2023|오태곤|1991|OF|C|SSG|SSG|4|18
2023|오선진|1989|IF|C|삼성|한화|1+1|4
2023|김진성|1985|RP|C|LG|LG|2|7
2023|이재학|1990|SP|B|NC|NC|2+1|9
2023|신본기|1989|IF|C|KT|KT|1+1|3
2023|한현희|1993|SP|A|키움|롯데|3+1|40
2023|정찬헌|1990|SP|B|키움|키움|2|8.6
2023|권희동|1990|OF|B|NC|NC|1|1.25
2023|이명기|1987|OF|C|NC|한화|1|1
2024|김재윤|1990|RP|B|KT|삼성|4|58
2024|임창민|1985|RP|C|키움|삼성|2|8
2024|김대우|1988|RP|C|삼성|삼성|2|4
2024|오승환|1982|RP|C|삼성|삼성|2|22
2024|강한울|1991|IF|C|삼성|삼성|1+1|3
2024|임찬규|1992|SP|B|LG|LG|4|50
2024|오지환|1990|IF|B|LG|LG|6|124
2024|함덕주|1995|RP|B|LG|LG|4|38
2024|홍건희|1992|RP|A|두산|두산|2+2|24.5
2024|양석환|1991|IF|A|두산|두산|4+2|78
2024|전준우|1986|OF|B|롯데|롯데|4|47
2024|김민성|1988|IF|B|LG|롯데|2+1|9
2024|안치홍|1990|IF|B|롯데|한화|4+2|72
2024|장민재|1990|SP|C|한화|한화|2+1|8
2024|고종욱|1989|OF|C|KIA|KIA|2|5
2024|김선빈|1989|IF|B|KIA|KIA|3|30
2024|김민식|1989|C|C|SSG|SSG|2|5
2024|이지영|1986|C|B|키움|SSG|2|4
2024|주권|1995|RP|A|KT|KT|2+2|16
2025|최원태|1997|SP|A|LG|삼성|4|70
2025|최정|1987|IF|C|SSG|SSG|4|110
2025|엄상백|1996|SP|B|KT|한화|4|78
2025|심우준|1995|IF|B|KT|한화|4|50
2025|허경민|1990|IF|B|두산|KT|4|40
2025|장현식|1995|RP|B|KIA|LG|4|52
2025|구승민|1990|RP|A|롯데|롯데|2+2|21
2025|김원중|1993|RP|A|롯데|롯데|4|54
2025|노경은|1984|RP|B|SSG|SSG|2+1|25
2025|김헌곤|1988|OF|C|삼성|삼성|2|6
2025|임정호|1990|RP|C|NC|NC|3|12
2025|우규민|1985|RP|C|KT|KT|2|7
2025|임기영|1993|RP|B|KIA|KIA|3|15
2025|김성욱|1993|OF|C|NC|NC|2|3
2025|김강률|1988|RP|C|두산|LG|3+1|14
2025|류지혁|1994|IF|B|삼성|삼성|4|26
2025|이용찬|1989|RP|B|NC|NC|2+1|10
2025|하주석|1994|IF|B|한화|한화|1|1.1
2025|서건창|1989|IF|C|KIA|KIA|1+1|5
2025|문성현|1991|RP|C|키움|키움|1|1.5
2026|강백호|1999|OF|A|KT|한화|4|100
2026|박찬호|1995|IF|A|KIA|두산|4|80
2026|김현수|1988|OF|C|LG|KT|3|50
2026|박해민|1990|OF|B|LG|LG|4|65
2026|최원준(외야)|1997|OF|A|NC|KT|4|48
2026|최원준(투수)|1994|SP|A|두산|두산|4|38
2026|한승택|1994|C|C|KIA|KT|4|10
2026|이영하|1997|RP|B|두산|두산|4|52
2026|조수행|1993|OF|B|두산|두산|4|16
2026|이준영|1992|RP|B|KIA|KIA|3|12
2026|최형우|1983|OF|C|KIA|삼성|2|26
2026|양현종|1988|SP|C|KIA|KIA|2+1|45
2026|강민호|1985|C|C|삼성|삼성|2|20
2026|김태훈|1992|RP|A|삼성|삼성|3+1|20
2026|이승현|1991|RP|B|삼성|삼성|2|6
2026|김범수|1995|RP|B|한화|KIA|3|20
2026|조상우|1994|RP|A|KIA|KIA|2|15
2026|장성우|1990|C|B|KT|KT|2|16
2026|김상수(투수)|1988|RP|B|롯데|롯데|1|3
2026|손아섭|1988|OF|C|한화|한화|1|1
2027|구자욱|1993|OF|A|삼성|SSG|8|308
2027|원태인|2000|SP|A|삼성|삼성|4|195
2027|홍창기|1993|OF|A|LG|KIA|4|100
2027|최지훈|1997|OF|B|SSG|SSG|4|67
2027|양의지|1987|C|C|두산|두산|2|55
2027|김호령|1992|OF|C|KIA|키움|4|55
2027|박동원|1990|C|B|LG|두산|4|50
2027|정수빈|1990|OF|B|두산|두산|4|44
2027|박상원|1994|RP|A|한화|한화|2+2|27
2027|김태군|1989|C|B|KIA|KIA|3|25
2027|김상수(내야)|1990|IF|C|KT|KT|2+1|18
2027|문승원|1989|SP|C|SSG|SSG|2+1|15
2027|전병우|1992|IF|C|삼성|삼성|4|14
2027|배정대|1995|OF|A|KT|두산|3|14
2027|오태곤|1991|OF|C|SSG|SSG|3|11`;
// 등급제 이전의 FA와 비FA 다년계약. 등급 칸은 -, 마지막 칸은 X 비FA 다년계약, O 해외 복귀, N 학습 제외
const RAW_OLD = `2005|심정수|1975|OF|-|현대|삼성|4|60
2005|박진만|1976|IF|-|현대|삼성|4|39
2005|김한수|1971|IF|-|삼성|삼성|4|28
2007|진갑용|1974|C|-|삼성|삼성|3|26
2008|양준혁|1969|OF|-|삼성|삼성|2|24
2009|박진만|1976|IF|-|삼성|삼성|1|12
2011|박용택|1979|OF|-|LG|LG|3+1|34
2012|이택근|1980|OF|-|LG|넥센|4|50
2012|정대현|1978|RP|-|SK|롯데|4|36
2012|조인성|1975|C|-|LG|SK|3|19
2012|진갑용|1974|C|-|삼성|삼성|2|21
2013|김주찬|1981|OF|-|롯데|KIA|4|50
2013|홍성흔|1976|OF|-|롯데|두산|4|31
2013|이호준|1976|IF|-|SK|NC|3|20
2014|강민호|1985|C|-|롯데|롯데|4|75
2014|정근우|1982|IF|-|SK|한화|4|70
2014|이용규|1985|OF|-|KIA|한화|4|67
2014|장원삼|1983|SP|-|삼성|삼성|4|60
2014|이종욱|1980|OF|-|두산|NC|4|50
2014|손시헌|1980|IF|-|두산|NC|4|30
2014|최준석|1983|IF|-|두산|롯데|4|35
2014|이대형|1983|OF|-|LG|KIA|4|24
2014|이병규|1974|OF|-|LG|LG|3|25.5
2014|박한이|1979|OF|-|삼성|삼성|4|28
2014|이대수|1981|IF|-|한화|한화|4|20
2015|최정|1987|IF|-|SK|SK|4|86
2015|장원준|1985|SP|-|롯데|두산|4|84
2015|윤성환|1981|SP|-|삼성|삼성|4|80
2015|안지만|1983|RP|-|삼성|삼성|4|65
2015|김강민|1982|OF|-|SK|SK|4|56
2015|박용택|1979|OF|-|LG|LG|4|50
2015|조동찬|1983|IF|-|삼성|삼성|4|28
2015|조동화|1981|OF|-|SK|SK|4|22
2015|배영수|1981|SP|-|삼성|한화|3|21.5
2015|송은범|1984|SP|-|KIA|한화|4|34
2015|권혁|1983|RP|-|삼성|한화|4|32
2016|박석민|1985|IF|-|삼성|NC|4|96
2016|정우람|1985|RP|-|SK|한화|4|84
2016|김태균|1982|IF|-|한화|한화|4|84
2016|유한준|1981|OF|-|넥센|KT|4|60
2016|손승락|1982|RP|-|넥센|롯데|4|60
2016|정상호|1982|C|-|SK|LG|4|32
2016|윤길현|1983|RP|-|SK|롯데|4|38
2016|송승준|1980|SP|-|롯데|롯데|4|40
2016|이승엽|1976|IF|-|삼성|삼성|2|36
2016|이범호|1981|IF|-|KIA|KIA|3+1|36
2016|이동현|1983|RP|-|LG|LG|3|30
2016|오재원|1985|IF|-|두산|두산|4|38
2016|박정권|1981|IF|-|SK|SK|4|30
2016|이택근|1980|OF|-|넥센|넥센|4|35
2017|최형우|1983|OF|-|삼성|KIA|4|100
2017|이대호|1982|IF|-|해외|롯데|4|150|O
2017|차우찬|1987|SP|-|삼성|LG|4|95
2017|우규민|1985|SP|-|LG|삼성|4|65
2017|이원석|1986|IF|-|두산|삼성|4|27
2017|김광현|1988|SP|-|SK|SK|4|85
2017|나지완|1985|OF|-|KIA|KIA|4|40
2017|김재호|1985|IF|-|두산|두산|4|50
2017|이현승|1983|RP|-|두산|두산|3|27
2017|양현종|1988|SP|-|KIA|KIA|1|22.5
2018|김현수|1988|OF|-|해외|LG|4|115|O
2018|손아섭|1988|OF|-|롯데|롯데|4|98
2018|황재균|1987|IF|-|해외|KT|4|88|O
2018|강민호|1985|C|-|롯데|삼성|4|80
2018|민병헌|1987|OF|-|두산|롯데|4|80
2018|정근우|1982|IF|-|한화|한화|2+1|35
2018|김주찬|1981|OF|-|KIA|KIA|2+1|27
2018|정의윤|1986|OF|-|SK|SK|4|29
2019|양의지|1987|C|-|두산|NC|4|125
2019|최정|1987|IF|-|SK|SK|6|106
2019|이재원|1988|C|-|SK|SK|4|69
2019|박용택|1979|OF|-|LG|LG|2|25
2019|이용규|1985|OF|-|한화|한화|2+1|26
2019|송광민|1983|IF|-|한화|한화|2|16
2019|모창민|1985|IF|-|NC|NC|3|20
2019|박경수|1984|IF|-|KT|KT|3|26
2019|김상수(내야)|1990|IF|-|삼성|삼성|3|18
2019|이보근|1986|RP|-|넥센|키움|3+1|19
2019|김민성|1988|IF|-|키움|LG|3|18
2020|안치홍|1990|IF|-|KIA|롯데|2+2|56
2020|전준우|1986|OF|-|롯데|롯데|4|34
2020|오지환|1990|IF|-|LG|LG|4|40
2020|김선빈|1989|IF|-|KIA|KIA|4|40
2020|박석민|1985|IF|-|NC|NC|2+1|34
2020|정우람|1985|RP|-|한화|한화|4|39
2020|이지영|1986|C|-|키움|키움|3|18
2020|유한준|1981|OF|-|KT|KT|2|20
2020|이성열|1984|IF|-|한화|한화|2|14
2020|김태군|1989|C|-|NC|NC|4|13
2020|오재원|1985|IF|-|두산|두산|3|19
2021|허경민|1990|IF|-|두산|두산|4+3|85
2021|정수빈|1990|OF|-|두산|두산|6|56
2021|최주환|1988|IF|-|두산|SK|4|42
2021|오재일|1986|IF|-|두산|삼성|4|50
2021|최형우|1983|OF|-|KIA|KIA|3|47
2021|이대호|1982|IF|-|롯데|롯데|2|26
2021|김재호|1985|IF|-|두산|두산|3|25
2021|차우찬|1987|SP|-|LG|LG|2|20
2021|이용찬|1989|RP|-|두산|NC|3+1|27
2021|이원석|1986|IF|-|삼성|삼성|2+1|20
2021|우규민|1985|RP|-|삼성|삼성|1+1|10
2022|나성범|1989|OF|-|NC|KIA|6|150
2022|김재환|1988|OF|-|두산|두산|4|115
2022|김현수|1988|OF|-|LG|LG|4+2|115
2022|양현종|1988|SP|-|해외|KIA|4|103|O
2022|박건우|1990|OF|-|두산|NC|6|100
2022|손아섭|1988|OF|-|롯데|NC|4|64
2022|박해민|1990|OF|-|삼성|LG|4|60
2022|황재균|1987|IF|-|KT|KT|4|60
2022|최재훈|1989|C|-|한화|한화|5|54
2022|장성우|1990|C|-|KT|KT|4|42
2022|강민호|1985|C|-|삼성|삼성|4|36
2022|백정현|1987|SP|-|삼성|삼성|4|38
2022|박병호|1986|IF|-|키움|KT|3|30
2022|정훈|1987|IF|-|롯데|롯데|3|18
2022|문승원|1989|SP|-|SSG|SSG|5|55|X
2022|박종훈|1991|SP|-|SSG|SSG|5|65|X
2022|한유섬|1989|OF|-|SSG|SSG|5|60|X
2022|구자욱|1993|OF|-|삼성|삼성|5|120|X
2022|김광현|1988|SP|-|해외|SSG|4|151|X
2023|박세웅|1995|SP|-|롯데|롯데|5|90|X
2023|구창모|1997|SP|-|NC|NC|6+1|132|X
2024|김태군|1989|C|-|KIA|KIA|3|25|X
2024|최형우|1983|OF|-|KIA|KIA|1+1|22|X
2024|김성현|1987|IF|-|SSG|SSG|3|6|X
2024|고영표|1991|SP|-|KT|KT|5|107|X
2025|최주환|1988|IF|-|키움|키움|2+1+1|12|X
2025|김재현|1993|C|-|키움|키움|6|10|X
2026|송성문|1996|IF|-|키움|키움|6|120|X
2026|노시환|2000|IF|-|한화|한화|11|307|X
2027|김주원|2002|IF|-|NC|NC|10|310|X
2024|류현진|1987|SP|-|해외|한화|8|170|N
2007|전병호|1973|SP|-|삼성|삼성|2|9
2007|김원형|1972|SP|-|SK|SK|2|7.5
2008|조웅천|1971|RP|-|SK|SK|2|8
2008|류택현|1971|RP|-|LG|LG|2+1|6.5
2009|손민한|1975|SP|-|롯데|롯데|1|15
2011|배영수|1981|SP|-|삼성|삼성|2|17
2012|정재훈|1980|RP|-|두산|두산|4|28
2013|이정훈|1977|RP|-|넥센|넥센|2|5
2013|유동훈|1977|RP|-|KIA|KIA|2|7.5
2014|강영식|1981|RP|-|롯데|롯데|4|17
2014|박정진|1976|RP|-|한화|한화|2|8
2015|윤석민|1986|SP|-|KIA|KIA|4|90
2016|마정길|1979|RP|-|넥센|넥센|2|6.2
2016|채병용|1982|SP|-|SK|SK|2+1|10.5
2018|권오준|1980|RP|-|삼성|삼성|2|6
2018|박정진|1976|RP|-|한화|한화|2|7.5
2018|김승회|1981|RP|-|두산|두산|1+1|3
2018|안영명|1984|RP|-|한화|한화|2|12
2019|금민철|1986|SP|-|kt|kt|2|7
2019|윤성환|1981|SP|-|삼성|삼성|1|10
2019|노경은|1984|RP|-|롯데|롯데|2|11
2020|송은범|1984|RP|-|LG|LG|2|10
2020|진해수|1986|RP|-|LG|LG|2+1|14
2020|윤규진|1984|SP|-|한화|한화|1+1|5
2020|오주원|1985|RP|-|키움|키움|2|7
2020|고효준|1983|RP|-|롯데|롯데|1|1.2
2021|김상수(투수)|1988|RP|-|키움|키움|2+1|15.5
2021|유희관|1986|SP|-|두산|두산|1|10
2007|김재걸|1972|IF|-|삼성|삼성|2|5.6
2007|김종국|1973|IF|-|KIA|KIA|2|5.5
2007|박경완|1972|C|-|SK|SK|2|10
2008|김동주|1975|IF|-|두산|두산|1|9
2008|조인성|1975|C|-|LG|LG|3+1|34
2008|이재주|1973|C|-|KIA|KIA|1|0.8
2009|이영우|1973|OF|-|한화|한화|1|2.1
2009|최동수|1971|IF|-|LG|LG|1|2.5
2010|김상훈|1977|C|-|KIA|KIA|1|2.25
2010|장성호|1977|IF|-|KIA|KIA|1|2.5
2010|박재홍|1973|OF|-|SK|SK|1|8
2010|최기문|1973|C|-|롯데|롯데|1|1.5
2010|박한이|1979|OF|-|삼성|삼성|1|6.5
2010|강동우|1974|OF|-|한화|한화|1|3
2012|신경현|1975|C|-|한화|한화|2|7
2012|신명철|1978|IF|-|삼성|삼성|2|4.5
2012|이승엽|1976|IF|-|삼성|삼성|1|11
2012|조성환|1976|IF|-|롯데|롯데|2|7.5
2012|임재철|1976|OF|-|두산|두산|2|5
2012|김동주|1975|IF|-|두산|두산|3|32
2013|정성훈|1980|IF|-|LG|LG|4|34
2013|이진영|1980|OF|-|LG|LG|4|34
2013|김원섭|1978|OF|-|KIA|KIA|3|14
2014|한상훈|1980|IF|-|한화|한화|3|13
2015|이성열|1984|OF|-|넥센|넥센|2|5
2015|나주환|1984|IF|-|SK|SK|1+1|5.5
2015|차일목|1981|C|-|KIA|KIA|2|4.5
2015|김경언|1982|OF|-|한화|한화|3|8.5
2016|김상현|1980|IF|-|kt|kt|4|17
2016|조인성|1975|C|-|한화|한화|2|10
2016|박재상|1982|OF|-|SK|SK|1+1|5.5
2016|고영민|1984|IF|-|두산|두산|1+1|5
2018|문규현|1983|IF|-|롯데|롯데|2+1|10
2018|최준석|1983|IF|-|롯데|롯데|1|0.55
2018|손시헌|1980|IF|-|NC|NC|2|15
2018|지석훈|1984|IF|-|NC|NC|2|6
2018|이종욱|1980|OF|-|NC|NC|1|5
2018|이대형|1983|OF|-|kt|kt|2|4
2018|채태인|1982|IF|-|넥센|넥센|2|10
2019|최진행|1985|IF|-|한화|한화|1+1|5
2020|김강민|1982|OF|-|SK|SK|1+1|10
2020|김태균|1982|IF|-|한화|한화|1|10
2021|김용의|1985|OF|-|LG|LG|1|2
2007|박명환|1977|SP|-|두산|LG|4|40
2012|임경완|1975|RP|-|롯데|SK|3|11
2012|이승호|1981|RP|-|SK|롯데|4|24
2012|송신영|1977|RP|-|LG|한화|3|13
2013|정현욱|1977|RP|-|삼성|LG|4|28.6
2015|김사율|1980|RP|-|롯데|kt|3+1|14.5
2016|심수창|1981|RP|-|롯데|한화|4|13
2009|정성훈|1980|IF|-|히어로즈|LG|3+1|24
2009|이진영|1980|OF|-|SK|LG|4|42
2009|홍성흔|1976|OF|-|두산|롯데|4|30
2011|이범호|1981|IF|-|한화|KIA|1|12
2013|이현곤|1980|IF|-|KIA|NC|3|10.5
2015|박경수|1984|IF|-|LG|kt|4|18
2015|박기혁|1981|IF|-|롯데|kt|3+1|11.4
2022|허도환|1984|C|-|KT|LG|2|4
2026|김진성|1985|RP|-|LG|LG|2+1|16|X
2027|하영민|1995|SP|-|키움|키움|8|80|X
2027|전상현|1996|RP|-|KIA|KIA|4|56|X
2027|함덕주|1995|RP|-|LG|이적|2|12|X
2026|김재환|1988|OF|-|두산|SSG|2|22|X
2026|이지영|1986|C|-|SSG|SSG|2|5|X
2027|서건창|1989|IF|-|키움|키움|2|12|X
2024|김상수(투수)|1988|RP|-|롯데|롯데|2|6|X`;
const DEALS = (RAW + "\n" + RAW_OLD).split("\n").map(l => {
  const [y, name, b, pos, grade, from, to, term, total, f] = l.split("|");
  return { y: +y, name, b: +b, age: y - b, pos, grade, from, to, term, years: term.split("+").reduce((s, v) => s + +v, 0), total: +total, x: +(f == "X"), o: +(f == "O"), skip: f == "N" };
});
// 계약 무렵 지명타자로 주로 뛴 선수 (직접 분류)
const DH = new Set("2008양준혁 2009홍성흔 2013홍성흔 2013이호준 2014최준석 2014이병규 2016이승엽 2016김태균 2017나지완 2018최준석 2018채태인 2019박용택 2019최진행 2020유한준 2020김태균 2021이대호 2021최형우 2024최형우 2024전준우 2026최형우 2026강백호 2026손아섭 2026김재환".split(" "));
DEALS.forEach(p => p.dh = +DH.has(p.y + p.name));
const POS = { SP: "선발투수", RP: "불펜투수", C: "포수", IF: "내야수", OF: "외야수" };
const NOW = 2027; // 몸값을 환산하는 기준 시즌

const isP = p => /P$/.test(p.pos), key = p => p.name.replace(/\(.*/, "") + p.b, statOf = p => STATS[key(p)];
const paOf = a => a[1] + a[7] + a[8], opsv = (a, k) => k * (a[2] + a[7] + a[8]) / paOf(a) + (a[2] + a[3] + 2 * a[4] + 3 * a[5]) / a[1];
// 해마다 다른 타고투저를 절반만큼 보정하려고 수록 선수들의 연도별 평균을 구해 둔다
const ENV = {};
for (const k in STATS) for (const y in STATS[k].y) { const a = STATS[k].y[y], pit = STATS[k].p, n = pit ? a[1] : a[1] && paOf(a); if (n < (pit ? 40 : 200)) continue; const e = ENV[pit + y] ??= [0, 0]; e[0] += n; e[1] += n * (pit ? a[2] : opsv(a, 1.7)); }
const env = (k, ref) => { const e = ENV[k]; return .5 * ((e ? (e[1] + ref * 1000) / (e[0] + 1000) : ref) - ref); };
// 한 시즌 성적을 가치 점수로. 타자는 출루·장타×출전량, 투수는 평균자책×이닝에 세이브·홀드를 조금 더함
function seasonValue(a, pit, y) {
  if (!a) return null;
  if (pit) return a[1] * (5.8 - a[2] + env(1 + y, 4.4)) / 9 * .2 + a[5] * .05 + a[6] * .03;
  const pa = paOf(a); return pa ? pa * (opsv(a, 1.7) - .93 - env(0 + y, 1.4)) / 30 + a[10] * .05 : null;
}
const seasons = p => { const s = statOf(p)?.y || {}; return y => seasonValue(s[y], isP(p), y); };
// 직전 4년을 4:3:2:1로 가중. 기록이 없는 해(입대, 부상)는 비중을 80% 줄여 거의 건너뜀
function form(vals) { let v = 0, w = 0; [4, 3, 2, 1].forEach((q, i) => { if (vals[i] == null) w += q * .2; else { v += q * vals[i]; w += q; } }); v /= w; return { v, last: vals[0] ?? v * .7 }; }
// 유형: 타자는 출전량·타율·홈런·도루, 투수는 이닝·평균자책·세이브와 홀드·탈삼진
function style(p, from) {
  const s = statOf(p)?.y || {}, T = [0, 0, 0, 0, 0]; let n = 0;
  [4, 3, 2, 1].forEach((q, i) => { const a = s[from - i]; if (!a) return; n += q; (isP(p) ? [a[1], a[2] * a[1], a[5] + a[6] / 2, a[9], 0] : [paOf(a), a[2], a[5], a[1], a[10]]).forEach((v, j) => T[j] += q * v); });
  if (!n) return null;
  return isP(p) ? { z: [T[0] / 500, T[1] / T[0] / .9, T[2] / 90, T[3] * 9 / T[0] / 1.6], a: T[1] / T[0], n: T[0] / n, sv: T[2] / n, k: T[3] * 9 / T[0] }
    : { z: [T[0] / 1700, T[1] / T[3] / .022, T[2] / T[0] / .015, T[4] / 100], a: T[1] / T[3], n: T[0] / n, hr: T[2] / n, sb: T[4] / n };
}
DEALS.forEach(p => { const at = seasons(p), v = [1, 2, 3, 4].map(d => at(p.y - d)); p.s = v.some(x => x != null) ? form(v) : null; p.st = style(p, p.y - 1); });
const TRAIN = DEALS.filter(p => p.s && p.st && !p.skip);
const feats = p => { const a = (p.age - 33) / 4, t = p.y - 2019; return [3, a, a * a, +(p.grade == "A"), +(p.grade == "B"), +(p.pos == "SP"), +(p.pos == "RP"), +(p.pos == "C"), +(p.pos == "OF"),
  isP(p) ? p.s.v : 0, isP(p) ? 0 : p.s.v, p.s.last * .7, p.x || 0, (p.o || 0) * 2, t / 5, p.s.v * t / 8, +(p.grade == "-"), p.dh || 0]; };
// 두 선수가 얼마나 비슷한가 (0~1): 나이, 성적 가치, 포지션, 유형
const alike = (p, q, r) => { if (isP(p) != isP(q)) return 0; let d = ((p.age - q.age) / 3) ** 2 + ((p.s.v - q.s.v) / 1.3) ** 2 + (p.pos == q.pos ? 0 : .7); p.st.z.forEach((v, i) => d += .5 * (v - q.st.z[i]) ** 2); return Math.exp(-d / 2 / r); };
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
// 가우스 과정: 조건·성적의 선형 효과 + 해마다 움직이는 시장가 + 비슷한 선수끼리 끌어당기는 항
const kern = (p, q) => .1 * dot(p.f, q.f) + .01 * (Math.min(p.y, q.y, NOW) - 2004) + .15 * alike(p, q, 3);
const MEAN = 3.3, NOISE = .3;
function invert(A) { const n = A.length, M = A.map((r, i) => Float64Array.from({ length: 2 * n }, (_, j) => j < n ? r[j] : +(j - n == i)));
  for (let i = 0; i < n; i++) { const d = M[i][i]; for (let c = 0; c < 2 * n; c++) M[i][c] /= d; for (let r = 0; r < n; r++) if (r != i) { const f = M[r][i]; if (f) for (let c = i; c <= n + i; c++) M[r][c] -= f * M[i][c]; } }
  return M.map(r => Array.from(r.slice(n))); }
function learn(D) { D.forEach(p => p.f = feats(p)); const inv = invert(D.map((p, i) => D.map((q, j) => kern(p, q) + (i == j ? NOISE : 0)))), Y = D.map(p => Math.log(p.total) - MEAN), al = inv.map(r => dot(r, Y));
  return { loo: al.map((a, i) => a / inv[i][i]), at: q => { q.f = feats(q); return MEAN + D.reduce((s, p, i) => s + kern(p, q) * al[i], 0); } }; }
const MODEL = learn(TRAIN);
// 자기 자신을 빼고 학습한 예측으로 오차를 잰다
TRAIN.forEach((p, i) => { p.res = MODEL.loo[i]; p.loo = p.total / Math.exp(p.res); });
const RECENT = TRAIN.filter(p => p.y >= 2023), RES = RECENT.map(p => p.res).sort((a, b) => a - b);
const quant = q => { const i = Math.max(0, Math.min(1, q)) * (RES.length - 1), f = Math.floor(i); return RES[f] + (RES[Math.min(f + 1, RES.length - 1)] - RES[f]) * (i - f); };
// 옛 계약을 지금 시세로: 같은 선수·같은 성적이 기준 시즌에 나왔을 때의 예측과 당시 예측의 비율
const priceNow = p => p.total * Math.exp(MODEL.at({ ...p, y: NOW }) - MODEL.at({ ...p }));
// 구단 성향(2023년 이후): 같은 조건·성적 대비 얼마나 더/덜 썼나. 표본이 적으므로 1배 쪽으로 당김
const DH_MULT = (() => { const q = TRAIN.find(p => p.dh); return Math.exp(MODEL.at({ ...q, dh: 1 }) - MODEL.at({ ...q, dh: 0 })); })();
const club = t => { const d = RECENT.filter(p => p.to == t), m = d.reduce((s, p) => s + p.res, 0) / (d.length || 1); return { t, n: d.length, raw: Math.exp(m), mult: Math.exp(m * d.length / (d.length + 8)) }; };
const NEWS_STEP = 0.02, NEWS_CAP = 0.15; // 기사 점수 1점 = 2%, 최대 ±15%
const newsMult = list => Math.exp(Math.max(-NEWS_CAP, Math.min(NEWS_CAP, NEWS_STEP * list.reduce((s, n) => s + n.s, 0))));
// 앞으로 FA가 될 선수: 남은 시즌을 가정(good/avg/bad)으로 채워 같은 모델에 넣는다. ext면 지금 비FA 다년계약을 맺는 경우
// 지명타자 비중(가정): 계약 중간 시점 나이로 계산. 포수 33세, 야수 34세부터 해마다 1/7씩 늘어 7년 뒤 전업
const dhShare = (p, age, years) => isP(p) ? 0 : Math.max(0, Math.min(1, (age + (years - 1) / 2 - (p.pos == "C" ? 33 : 34)) / 7));
// 선수 유형. 최근 4년 가중 평균 기준
const TYPES = { ace: "이닝이터 선발", sp: "선발투수", cl: "마무리·필승조", rp: "불펜투수", slug: "거포", mid: "중장거리형", con: "컨택형", run: "발 빠른 타자", def: "단타형" };
const typeOf = p => { const s = p.st; if (isP(p)) return p.pos == "SP" ? (s.n >= 130 && s.a < 4.8 ? "ace" : "sp") : s.sv >= 9 ? "cl" : "rp"; return s.hr >= 19 ? "slug" : s.a >= .295 && s.hr < 19 ? "con" : s.sb >= 17 ? "run" : s.hr >= 10 ? "mid" : "def"; };
// 같은 포지션·유형에서 가장 닮은 옛 계약(2019년 이전)과 요즘 계약(2022년 이후)
function twins(q) {
  const pool = TRAIN.filter(d => key(d) != key(q) && isP(d) == isP(q) && !d.o && d.total >= 2), pick = f => { const c = pool.filter(f), g = [d => d.pos == q.pos && typeOf(d) == typeOf(q), d => typeOf(d) == typeOf(q), d => d.pos == q.pos].map(t => c.filter(t)).find(a => a.length) || c; return g.map(d => ({ d, w: alike(q, d, 3) })).sort((a, b) => b.w - a.w)[0].d; };
  const old = pick(d => d.y >= 2007 && d.y <= 2019); return { old, now: pick(d => d.y >= 2022 && key(d) != key(old)) };
}
function predict(p, { next = "avg", mult = 1, ext = false, dh } = {}) {
  const at = seasons(p), known = [2026, 2025, 2024, 2023].map(at), real = known.filter(v => v != null), end = ext ? (p.start || 2027) - 1 : p.after;
  const fill = next == "good" ? Math.max(...real) : next == "bad" ? Math.min(...real) : form(known).v;
  const vals = [0, 1, 2, 3].map(d => end - d > 2026 ? fill : at(end - d));
  const q = { ...p, y: end + 1, age: end + 1 - p.b, s: form(vals), st: style(p, 2026), x: +ext, grade: ext ? "-" : p.grade };
  const len = m => Math.max(1, Math.min(q.age >= 37 ? 2 : q.age <= 31 && m >= 100 ? 6 : 4, Math.round(1 + Math.log(m / 3))));
  q.dh = dh ?? dhShare(q, q.age, len(Math.exp(MODEL.at({ ...q, dh: 0 })) * mult));
  const mid = Math.exp(MODEL.at(q)) * mult;
  const like = TRAIN.filter(d => d.y >= 2011 && !d.o && key(d) != key(p)).map(d => ({ d, w: alike(q, d, 1) })).sort((a, b) => b.w - a.w).slice(0, 4).map(({ d, w }) => ({ d, w, now: priceNow(d) }));
  return { mid, lo: mid * Math.exp(quant(.25)), hi: mid * Math.exp(quant(.75)), years: len(mid), s: q.s, like, q, dh: q.dh };
}
// ── 사직 적합도(추정) ─ 최근 4년 성적 유형을 비교군과 견준 백분위
const W4 = { 2026: 4, 2025: 3, 2024: 2, 2023: 1 };
function rates(p) {
  const st = statOf(p); if (!st) return null; const T = Array(11).fill(0); let n = 0;
  for (const y in st.y) { const w = W4[y]; if (!w) continue; n++; const a = st.y[y]; if (st.p) [a[1], a[2] * a[1], a[7], a[8], a[9]].forEach((v, i) => T[i] += v * w); else a.forEach((v, i) => T[i] += v * w); }
  if (!n) return null;
  if (st.p) { const [ip, era, hr, bb, so] = T; return { p: 1, era: era / ip, hr9: hr * 9 / ip, bb9: bb * 9 / ip, so9: so * 9 / ip }; }
  const [, ab, h, d, t, hr, , bb, hbp, so] = T, pa = ab + bb + hbp;
  return { p: 0, avg: h / ab, obp: (h + bb + hbp) / pa, ops: (h + bb + hbp) / pa + (h + d + 2 * t + 3 * hr) / ab, gap: (d + t) / ab, hr: hr / ab, con: 1 - so / pa };
}
const PEER = Object.keys(STATS).map(k => { const m = k.match(/^(.*?)(\d{4})$/); return rates({ name: m[1], b: +m[2] }); }).filter(r => r && !(r.p ? r.hr9 > 3 : r.ops < .3));
const pct = (r, f, low) => { const v = PEER.filter(q => q.p == r.p), c = v.filter(q => low ? q[f] > r[f] : q[f] < r[f]).length; return Math.round(c / (v.length - 1) * 100); };
// own: 사용자가 넣은 실제 사직 기록 { v: OPS 또는 평균자책, n: 타석 또는 이닝 }
function sajik(p, own) {
  const r = rates(p); if (!r) return null;
  const parts = r.p ? [["피홈런 억제", pct(r, "hr9", 1), .4, r.hr9.toFixed(2) + "개/9이닝"], ["탈삼진", pct(r, "so9"), .35, r.so9.toFixed(1) + "개/9이닝"], ["볼넷 억제", pct(r, "bb9", 1), .25, r.bb9.toFixed(1) + "개/9이닝"]]
    : [["2·3루타", pct(r, "gap"), .45, (r.gap * 100).toFixed(1) + "%"], ["맞히는 능력", pct(r, "con"), .3, "삼진 " + ((1 - r.con) * 100).toFixed(0) + "%"], ["홈런", pct(r, "hr"), .25, (r.hr * 100).toFixed(1) + "%"]];
  let park = parts.reduce((s, x) => s + x[1] * x[2], 0), w = 0;
  if (own?.n > 0 && own.v > 0) { const real = Math.max(0, Math.min(100, 50 + (r.p ? (r.era - own.v) * 20 : (own.v - r.ops) * 250))); w = own.n / (own.n + (r.p ? 50 : 200)); park = park * (1 - w) + real * w; }
  const need = r.p ? pct(r, "era", 1) : Math.round((pct(r, "hr") + pct(r, "ops")) / 2);
  return { park: Math.round(park), need, total: Math.round(park * .5 + need * .5), parts, r, w };
}
// ── 협상 확률 ─ 시세와 같은 제안이면 50%. 보장 비율과 연수도 선수 쪽 가치에 반영
const erf = x => { const t = 1 / (1 + .3275911 * Math.abs(x)), y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x); return x < 0 ? -y : y; };
function accept(o, market) { const eff = o.total * (.7 + .3 * o.guar / 85 * 1) * (o.years / market.years) ** -.25; return Math.max(.01, Math.min(.99, .5 * (1 + erf(Math.log(eff / market.mid) / .35 / Math.SQRT2)))); }
if (typeof module != "undefined") module.exports = { seasonValue, DEALS, TRAIN, RECENT, MODEL, RES, learn, club, newsMult, predict, dhShare, DH_MULT, typeOf, TYPES, twins, priceNow, alike, quant, sajik, accept, rates };
