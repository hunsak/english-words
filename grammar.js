// [주제, 문장(빈칸 ___), [보기 4개], 정답 번호(0~3), 해석, 해설]
const GRAMMAR_RAW = {
  elem: [
    ["be동사", "My brothers ___ in the garden.", ["is","am","are","be"], 2, "내 남동생들은 정원에 있다.", "주어가 복수(brothers)이면 be동사는 are를 써요."],
    ["3인칭 단수", "She ___ to school by bus.", ["go","goes","going","gone"], 1, "그녀는 버스로 학교에 간다.", "주어가 3인칭 단수(she, he, it)이면 일반동사에 -(e)s를 붙여요."],
    ["과거형", "We ___ a movie yesterday.", ["watch","watched","watching","watches"], 1, "우리는 어제 영화를 봤다.", "yesterday는 과거를 나타내므로 동사에 -ed를 붙여요."],
    ["불규칙 과거형", "He ___ a cake last night.", ["makes","maked","made","make"], 2, "그는 어젯밤에 케이크를 만들었다.", "make의 과거형은 불규칙으로 made예요."],
    ["현재진행형", "Look! The baby ___ now.", ["sleep","sleeps","is sleeping","slept"], 2, "봐! 아기가 지금 자고 있어.", "'지금 ~하고 있다'는 be동사 + 동사ing로 나타내요."],
    ["의문사", "___ is your birthday? — It's May 5th.", ["Who","When","Where","Why"], 1, "네 생일은 언제니? — 5월 5일이야.", "날짜·시간을 물을 때는 When을 써요."],
    ["의문사", "___ is that man? — He is my uncle.", ["What","Where","Who","How"], 2, "저 남자분은 누구니? — 우리 삼촌이야.", "사람이 누구인지 물을 때는 Who를 써요."],
    ["조동사 can", "She can ___ the piano well.", ["plays","play","played","playing"], 1, "그녀는 피아노를 잘 칠 수 있다.", "조동사(can, will 등) 뒤에는 항상 동사원형이 와요."],
    ["미래 will", "I ___ visit my grandma tomorrow.", ["will","did","am","was"], 0, "나는 내일 할머니를 뵈러 갈 것이다.", "tomorrow는 미래이므로 will + 동사원형을 써요."],
    ["비교급", "An elephant is ___ than a horse.", ["big","bigger","biggest","more big"], 1, "코끼리는 말보다 더 크다.", "than과 함께 쓰면 비교급(-er)을 써요. big은 g를 한 번 더 써서 bigger."],
    ["최상급", "Mt. Halla is the ___ mountain in Korea.", ["high","higher","highest","more high"], 2, "한라산은 한국에서 가장 높은 산이다.", "'가장 ~한'은 the + 최상급(-est)으로 나타내요."],
    ["전치사", "We have lunch ___ noon.", ["in","at","on","for"], 1, "우리는 정오에 점심을 먹는다.", "시각이나 정오 같은 시점 앞에는 at을 써요."],
    ["전치사", "My birthday is ___ July.", ["at","on","in","to"], 2, "내 생일은 7월이다.", "월, 계절, 연도 앞에는 in을 써요. (날짜·요일은 on)"],
    ["부정문", "He ___ like carrots.", ["don't","doesn't","isn't","not"], 1, "그는 당근을 좋아하지 않는다.", "3인칭 단수 주어의 일반동사 부정문은 doesn't + 동사원형이에요."],
    ["의문문", "___ you like pizza?", ["Do","Does","Are","Is"], 0, "너는 피자를 좋아하니?", "you 주어의 일반동사 의문문은 Do로 시작해요."],
    ["There is/are", "There ___ two books on the desk.", ["is","are","be","was"], 1, "책상 위에 책 두 권이 있다.", "뒤에 오는 명사가 복수(two books)이면 There are를 써요."],
    ["to부정사", "I want ___ a pilot.", ["be","being","to be","am"], 2, "나는 조종사가 되고 싶다.", "want 뒤에는 to + 동사원형이 와요."],
    ["부사", "She sings ___.", ["beautiful","beautifully","beauty","beautify"], 1, "그녀는 아름답게 노래한다.", "동사를 꾸며 주는 말은 부사예요. 형용사 + ly로 만들어요."],
    ["인칭대명사", "Please give ___ the book.", ["I","my","me","mine"], 2, "그 책을 나에게 주세요.", "동사 뒤 목적어 자리에는 목적격(me)을 써요."],
    ["접속사", "I was tired, ___ I finished my homework.", ["so","but","because","or"], 1, "나는 피곤했지만 숙제를 끝냈다.", "서로 반대되는 내용을 이을 때는 but(그러나)을 써요."]
  ],
  mid: [
    ["현재완료 (경험)", "I ___ been to Japan twice.", ["have","had","am","did"], 0, "나는 일본에 두 번 가 본 적이 있다.", "have been to ~는 '~에 가 본 적이 있다'는 경험을 나타내요."],
    ["현재완료 (계속)", "She has lived here ___ 2020.", ["for","since","during","from"], 1, "그녀는 2020년부터 여기에 살고 있다.", "since + 시작 시점, for + 기간으로 구분해요."],
    ["for와 since", "He has studied English ___ five years.", ["since","for","during","at"], 1, "그는 5년 동안 영어를 공부해 왔다.", "five years는 기간이므로 for를 써요."],
    ["수동태", "The window ___ by Tom yesterday.", ["broke","was broken","is broken","has broken"], 1, "그 창문은 어제 Tom에 의해 깨졌다.", "과거 수동태는 was/were + 과거분사(p.p.)예요."],
    ["수동태", "English ___ in many countries.", ["speaks","is spoken","spoke","is speaking"], 1, "영어는 많은 나라에서 쓰인다.", "영어가 '쓰이는' 대상이므로 is + 과거분사(spoken)예요."],
    ["관계대명사 who", "The girl ___ lives next door is my friend.", ["which","who","whom","what"], 1, "옆집에 사는 소녀는 내 친구다.", "선행사가 사람이고 주어 역할이면 주격 관계대명사 who를 써요."],
    ["관계대명사 which", "This is the book ___ I bought yesterday.", ["who","which","where","what"], 1, "이것은 내가 어제 산 책이다.", "선행사가 사물(book)이면 which를 써요."],
    ["동명사", "He enjoys ___ basketball.", ["play","to play","playing","played"], 2, "그는 농구하는 것을 즐긴다.", "enjoy, finish, mind 등은 동명사(-ing)를 목적어로 취해요."],
    ["to부정사", "She decided ___ abroad.", ["study","studying","to study","studied"], 2, "그녀는 해외에서 공부하기로 결심했다.", "decide, hope, plan 등은 to부정사를 목적어로 취해요."],
    ["원급 비교", "He is as ___ as his father.", ["tall","taller","tallest","more tall"], 0, "그는 아버지만큼 키가 크다.", "as ~ as 사이에는 형용사·부사의 원래 형태(원급)를 써요."],
    ["최상급", "This is the ___ movie I have ever seen.", ["good","better","best","most good"], 2, "이것은 내가 본 영화 중 최고다.", "good의 최상급은 불규칙으로 best예요. (good - better - best)"],
    ["조동사 should", "You ___ see a doctor.", ["should","should to","shoulds","are should"], 0, "너는 병원에 가 보는 게 좋겠다.", "should(~해야 한다) 뒤에는 동사원형이 와요."],
    ["추측 must", "She ___ be tired. She worked all night.", ["must","might not","can't","shouldn't"], 0, "그녀는 피곤한 게 틀림없다. 밤새 일했다.", "강한 추측 '~임에 틀림없다'는 must예요."],
    ["접속사 although", "___ it rained, we played soccer.", ["Because","Although","So","If"], 1, "비가 왔지만 우리는 축구를 했다.", "Although는 '비록 ~이지만'이라는 양보를 나타내요."],
    ["조건절 if", "If it ___ tomorrow, we will stay home.", ["rains","will rain","rained","is raining"], 0, "내일 비가 오면 우리는 집에 있을 것이다.", "조건을 나타내는 if절에서는 현재형이 미래를 대신해요."],
    ["간접의문문", "Do you know where ___?", ["he lives","does he live","lives he","he does live"], 0, "그가 어디 사는지 아니?", "간접의문문은 의문사 + 주어 + 동사 순서로 써요."],
    ["현재분사", "The boy ___ on the bench is my brother.", ["sits","sat","sitting","sit"], 2, "벤치에 앉아 있는 소년은 내 동생이다.", "'~하고 있는'은 현재분사(-ing)가 명사를 뒤에서 꾸며요."],
    ["감정 분사", "I was ___ by the news.", ["surprising","surprised","surprise","surprises"], 1, "나는 그 소식에 놀랐다.", "감정을 느끼는 사람이 주어이면 과거분사(-ed)를 써요."],
    ["가정법 과거", "If I ___ a bird, I would fly.", ["am","was","were","be"], 2, "내가 새라면 날아갈 텐데.", "현실과 반대되는 가정은 If + 주어 + were(과거형), would + 동사원형이에요."],
    ["too ~ to", "He is ___ young to drive.", ["so","very","too","enough"], 2, "그는 운전하기에는 너무 어리다.", "too ~ to ...는 '너무 ~해서 ...할 수 없다'는 뜻이에요."]
  ]
};
const GRAMMAR = Object.entries(GRAMMAR_RAW).flatMap(([lv, arr]) =>
  arr.map(([topic, q, opts, ans, ko, why], i) => ({ id: "g:" + lv + i, lv, topic, q, opts, ans, ko, why })));
