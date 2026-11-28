"use strict";
const $app = document.getElementById("app");
const KEY = "engword.v1";
const ALL = Object.entries(CATEGORIES).flatMap(([k, c]) => c.words.map(([w, m, e]) => ({ w, m, e, cat: k, lv: c.level })));
const LEVELS = { elem: "🌱 초등", mid: "🎓 중등" };
const ROUND = 10, LEVEL_XP = 200;

/* ---------- 저장 ---------- */
let S = (() => {
  const d = { xp: 0, streak: 0, last: "", prog: {}, lv: "elem", off: [] };
  try { return Object.assign(d, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { return d; }
})();
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const ymd = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
function touchDay() {
  const t = new Date(), today = ymd(t);
  if (S.last === today) return;
  const y = new Date(t); y.setDate(t.getDate() - 1);
  S.streak = S.last === ymd(y) ? S.streak + 1 : 1;
  S.last = today; save();
}

/* ---------- 유틸 ---------- */
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const prog = (w) => S.prog[w] || { box: 0, wrong: 0 };
const curAll = () => ALL.filter((x) => x.lv === S.lv);
const pool = () => { const p = curAll().filter((x) => !S.off.includes(x.cat)); return p.length ? p : curAll(); };
const wrongWords = () => curAll().filter((x) => { const p = prog(x.w); return p.wrong > 0 && p.box < 3; });
const mastered = () => curAll().filter((x) => prog(x.w).box >= 3).length;
const pickGrammar = () => GRAMMAR.filter((g) => g.lv === S.lv)
  .map((g) => [g, prog(g.id).box + Math.random() * 2]).sort((a, b) => a[1] - b[1]).slice(0, ROUND).map((x) => x[0]);
const pick = (n) => pool().map((x) => [x, prog(x.w).box + Math.random() * 2]).sort((a, b) => a[1] - b[1]).slice(0, n).map((x) => x[0]);

let ac;
function beep(ok) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain();
    o.connect(g); g.connect(ac.destination);
    o.type = "sine"; g.gain.value = 0.12;
    const t = ac.currentTime;
    if (ok) { o.frequency.setValueAtTime(660, t); o.frequency.setValueAtTime(880, t + 0.1); }
    else { o.frequency.setValueAtTime(220, t); o.frequency.setValueAtTime(160, t + 0.12); }
    o.start(t); o.stop(t + 0.25);
  } catch {}
}
function speak(w) {
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(w);
    u.lang = "en-US"; u.rate = 0.85;
    speechSynthesis.speak(u);
  } catch {}
}
let toastT;
function toast(msg) {
  let t = document.querySelector(".toast");
  if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 1400);
}

/* ---------- 게임 상태 ---------- */
let G = null; // {mode, list, i, score, correct, combo}
function mark(w, ok) {
  touchDay();
  const p = prog(w);
  if (ok) p.box = Math.min(5, p.box + 1); else { p.box = 0; p.wrong++; }
  S.prog[w] = p;
  let gain = 0;
  if (ok) { G.correct++; G.combo++; gain = 10 + Math.min(G.combo - 1, 5) * 2; } else G.combo = 0;
  G.score += gain; S.xp += gain; save();
  beep(ok);
  return gain;
}
const level = () => Math.floor(S.xp / LEVEL_XP) + 1;

const act = {};
$app.addEventListener("click", (e) => {
  const el = e.target.closest("[data-a]");
  if (el && act[el.dataset.a]) act[el.dataset.a](el);
});

/* ---------- 홈 ---------- */
function home() {
  G = null;
  const m = mastered(), wn = wrongWords().length, total = curAll().length;
  const cats = Object.entries(CATEGORIES).filter(([, c]) => c.level === S.lv);
  $app.innerHTML = `
    <h1>🌟 영어 단어 탐험</h1>
    <div class="chips" style="margin:8px 0 14px">${Object.entries(LEVELS).map(([k, n]) =>
      `<button class="chip ${S.lv === k ? "on" : ""}" style="flex:1;font-size:17px;text-align:center" data-a="lv" data-k="${k}">${n}</button>`).join("")}</div>
    <div class="stats">
      <div class="stat"><b>Lv.${level()}</b><span>레벨</span></div>
      <div class="stat"><b>🔥 ${S.streak}</b><span>연속 학습일</span></div>
      <div class="stat"><b>${m}/${total}</b><span>외운 단어</span></div>
    </div>
    <div class="bar"><i style="width:${(S.xp % LEVEL_XP) / LEVEL_XP * 100}%"></i></div>
    <div class="label">공부할 주제 (여러 개 선택 가능)</div>
    <div class="chips">${cats.map(([k, c]) =>
      `<button class="chip ${S.off.includes(k) ? "" : "on"}" data-a="cat" data-k="${k}">${c.icon} ${c.name}</button>`).join("")}</div>
    <div class="label">게임 고르기</div>
    <div class="modes">
      <button class="mode" data-a="start" data-m="card">📖 단어 카드<small>보고, 듣고, 익히기</small></button>
      <button class="mode" data-a="start" data-m="quiz">🎯 퀴즈<small>4지선다</small></button>
      <button class="mode" data-a="start" data-m="spell">🔤 스펠링<small>글자 맞추기</small></button>
      <button class="mode" data-a="start" data-m="match">🧩 짝 맞추기<small>영어 ↔ 뜻</small></button>
      <button class="mode" style="grid-column:1/-1;background:linear-gradient(135deg,#55efc4,#00b894)" data-a="start" data-m="grammar">✏️ 문법 퀴즈<small>빈칸 채우기 + 해설</small></button>
      <button class="mode alt" style="grid-column:1/-1" data-a="notes">📝 오답 노트 (${wn}개)<small>틀린 단어 다시 도전</small></button>
    </div>`;
}
act.lv = (el) => { S.lv = el.dataset.k; save(); home(); };
act.cat = (el) => {
  const k = el.dataset.k, i = S.off.indexOf(k);
  if (i >= 0) S.off.splice(i, 1);
  else {
    const left = Object.entries(CATEGORIES).filter(([kk, c]) => c.level === S.lv && kk !== k && !S.off.includes(kk));
    if (!left.length) return toast("주제를 하나는 골라야 해요");
    S.off.push(k);
  }
  save(); home();
};
act.home = home;

function startGame(mode, list) {
  list = list || shuffle(pick(ROUND));
  if (!list.length) return toast("단어가 없어요");
  G = { mode, list: mode === "match" ? list.slice(0, 6) : list, i: 0, score: 0, correct: 0, combo: 0, wrongRoute: !!list.fromNotes };
  show();
}
act.start = (el) => startGame(el.dataset.m, el.dataset.m === "grammar" ? pickGrammar() : null);
function show() {
  ({ card: showCard, quiz: showQuiz, spell: showSpell, match: showMatch, grammar: showGrammar }[G.mode])();
}
function head() {
  const total = G.list.length;
  const pct = G.mode === "match" ? (G.correct / total) * 100 : (G.i / total) * 100;
  return `<div class="top"><button class="back" data-a="home">← 홈</button>
    <div class="bar prog" style="margin:0 12px"><i style="width:${pct}%"></i></div>
    <span class="score">⭐ ${G.score}</span></div>`;
}
function next() { G.i++; G.i >= G.list.length ? finish() : show(); }

function finish() {
  const total = G.list.length, acc = G.correct / total;
  const emoji = acc >= 0.9 ? "🏆" : acc >= 0.6 ? "🎉" : "💪";
  const msg = acc >= 0.9 ? "완벽해요!" : acc >= 0.6 ? "잘했어요!" : "조금만 더 연습해요!";
  $app.innerHTML = `<div class="result"><div class="big">${emoji}</div><h1>${msg}</h1>
    <div class="card"><div class="mean">${G.correct} / ${total} 정답</div>
    <div class="ex">획득 점수 ⭐ ${G.score}<br>Lv.${level()} · 🔥 ${S.streak}일 연속</div></div>
    <div class="row"><button class="btn ghost" data-a="home">홈으로</button>
    <button class="btn" data-a="again">다시 하기</button></div></div>`;
}
act.again = () => startGame(G.mode, G.mode === "grammar" ? pickGrammar() : null);

/* ---------- 문법 ---------- */
function showGrammar() {
  const g = G.list[G.i];
  G.locked = false;
  $app.innerHTML = head() + `
    <div class="card" style="text-align:left">
      <div class="sub" style="margin-bottom:8px">✏️ ${g.topic} · 빈칸에 알맞은 것은?</div>
      <div class="big" style="font-size:24px;line-height:1.4">${g.q.replace("___", '<span id="blank" style="border-bottom:3px solid var(--p);padding:0 14px">&nbsp;</span>')}</div>
      <div id="gexp" style="display:none"></div>
    </div>
    <div class="opts">${g.opts.map((o, i) => `<button class="opt" data-a="gpick" data-i="${i}">${o}</button>`).join("")}</div>
    <div id="gnext"></div>`;
}
act.gpick = (el) => {
  if (G.locked) return;
  G.locked = true;
  const g = G.list[G.i], i = +el.dataset.i, ok = i === g.ans;
  mark(g.id, ok);
  document.querySelectorAll(".opt")[g.ans].classList.add("right");
  if (!ok) el.classList.add("wrong", "shake");
  const b = document.getElementById("blank");
  b.textContent = g.opts[g.ans]; b.style.color = "var(--ok)"; b.style.fontWeight = "800";
  const ex = document.getElementById("gexp");
  ex.style.display = "block";
  ex.innerHTML = `<div class="ex">${ok ? "👏 정답!" : "💡 아쉬워요!"} ${g.ko}<br><b>${g.why}</b></div>`;
  document.getElementById("gnext").innerHTML =
    `<button class="btn" style="width:100%;margin-top:14px" data-a="gnext">${G.i + 1 >= G.list.length ? "결과 보기" : "다음 →"}</button>`;
  speak(g.q.replace("___", g.opts[g.ans]));
};
act.gnext = () => next();

/* ---------- 카드 ---------- */
function showCard() {
  const x = G.list[G.i];
  $app.innerHTML = head() + `
    <div class="card" data-a="flip" id="cardbox" style="min-height:230px">
      <div class="big">${x.w}</div>
      <button class="say" data-a="say" data-w="${x.w}">🔊</button>
      <div id="back" style="visibility:hidden">
        <div class="mean">${x.m}</div><div class="ex">${x.e}</div></div>
      <div class="hint" id="hint">카드를 눌러 뜻을 확인하세요</div>
    </div>
    <div class="row"><button class="btn ghost" data-a="cardAns" data-v="0">🤔 헷갈려요</button>
    <button class="btn" data-a="cardAns" data-v="1">😎 알아요</button></div>`;
  speak(x.w);
}
act.say = (el) => { speak(el.dataset.w); };
act.flip = (e) => {
  document.getElementById("back").style.visibility = "visible";
  document.getElementById("hint").style.display = "none";
};
act.cardAns = (el) => {
  const x = G.list[G.i];
  mark(x.w, el.dataset.v === "1");
  next();
};

/* ---------- 퀴즈 ---------- */
function showQuiz() {
  const x = G.list[G.i], enToKo = G.i % 2 === 0;
  const others = shuffle(ALL.filter((y) => y.lv === x.lv && y.w !== x.w && y.m !== x.m));
  const same = others.filter((y) => y.cat === x.cat);
  const wrong = [...same, ...others.filter((y) => y.cat !== x.cat)].slice(0, 3);
  const opts = shuffle([x, ...wrong]);
  $app.innerHTML = head() + `
    <div class="card">
      <div class="sub">${enToKo ? "이 단어의 뜻은?" : "알맞은 영어 단어는?"}</div>
      <div class="big">${enToKo ? x.w : x.m}</div>
      ${enToKo ? `<button class="say" data-a="say" data-w="${x.w}">🔊</button>` : ""}
    </div>
    <div class="opts">${opts.map((o) => `<button class="opt" data-a="pick" data-w="${o.w}">${enToKo ? o.m : o.w}</button>`).join("")}</div>`;
  if (enToKo) speak(x.w);
}
act.pick = (el) => {
  if (G.locked) return;
  G.locked = true;
  const x = G.list[G.i], ok = el.dataset.w === x.w;
  mark(x.w, ok);
  document.querySelectorAll(".opt").forEach((b) => { if (b.dataset.w === x.w) b.classList.add("right"); });
  if (!ok) el.classList.add("wrong", "shake");
  if (G.i % 2 !== 0) speak(x.w);
  setTimeout(() => { G.locked = false; next(); }, ok ? 900 : 1600);
};

/* ---------- 스펠링 ---------- */
function showSpell() {
  const x = G.list[G.i];
  G.picked = []; G.tiles = shuffle(x.w.split("").map((c, idx) => ({ c, idx })));
  $app.innerHTML = head() + `
    <div class="card"><div class="sub">뜻에 맞는 영어 단어를 만들어요</div>
      <div class="mean">${x.m}</div>
      <button class="say" data-a="say" data-w="${x.w}">🔊</button>
      <div class="slots" id="slots"></div></div>
    <div class="tiles" id="tiles"></div>
    <div class="row"><button class="btn ghost" data-a="spellUndo">⌫ 지우기</button>
    <button class="btn ghost" data-a="spellSkip">모르겠어요</button></div>`;
  drawSpell();
}
function drawSpell(state) {
  const x = G.list[G.i];
  document.getElementById("slots").innerHTML = x.w.split("").map((_, i) =>
    `<div class="slot ${state || ""}">${G.picked[i] ? G.picked[i].c : ""}</div>`).join("");
  document.getElementById("tiles").innerHTML = G.tiles.map((t) =>
    `<button class="tile ${G.picked.includes(t) ? "used" : ""}" data-a="tile" data-i="${t.idx}">${t.c}</button>`).join("");
}
act.tile = (el) => {
  if (G.locked) return;
  const x = G.list[G.i], t = G.tiles.find((t) => t.idx == el.dataset.i);
  if (G.picked.includes(t)) return;
  G.picked.push(t);
  if (G.picked.length < x.w.length) return drawSpell();
  const ok = G.picked.map((t) => t.c).join("") === x.w;
  G.locked = true;
  mark(x.w, ok); drawSpell(ok ? "good" : "bad");
  if (ok) speak(x.w); else toast("정답: " + x.w);
  setTimeout(() => { G.locked = false; next(); }, ok ? 900 : 1800);
};
act.spellUndo = () => { if (!G.locked) { G.picked.pop(); drawSpell(); } };
act.spellSkip = () => {
  if (G.locked) return;
  const x = G.list[G.i]; G.locked = true; mark(x.w, false); toast("정답: " + x.w);
  setTimeout(() => { G.locked = false; next(); }, 1600);
};

/* ---------- 짝 맞추기 ---------- */
function showMatch() {
  if (!G.left) {
    G.left = shuffle(G.list); G.right = shuffle(G.list); G.done = new Set(); G.tried = new Set(); G.sel = null;
  }
  $app.innerHTML = head() + `<div class="card"><div class="sub">영어 단어와 뜻을 짝지어 보세요</div></div>
    <div class="match"><div class="opts">${G.left.map((x) =>
      `<button class="opt ${G.done.has(x.w) ? "done" : ""} ${G.sel === x.w ? "sel" : ""}" data-a="mL" data-w="${x.w}">${x.w}</button>`).join("")}</div>
    <div class="opts">${G.right.map((x) =>
      `<button class="opt ${G.done.has(x.w) ? "done" : ""}" data-a="mR" data-w="${x.w}">${x.m}</button>`).join("")}</div></div>`;
}
act.mL = (el) => { G.sel = el.dataset.w; speak(G.sel); showMatch(); };
act.mR = (el) => {
  if (!G.sel) return toast("먼저 왼쪽 영어 단어를 눌러요");
  const w = el.dataset.w;
  if (w === G.sel) {
    if (!G.tried.has(w)) mark(w, true); else beep(true);
    G.done.add(w); G.sel = null;
    if (G.done.size === G.list.length) return finish();
    showMatch();
  } else {
    if (!G.tried.has(G.sel)) mark(G.sel, false);
    G.tried.add(G.sel);
    el.classList.add("wrong", "shake");
    setTimeout(showMatch, 450);
  }
};

/* ---------- 오답 노트 ---------- */
function notes() {
  const list = wrongWords();
  $app.innerHTML = `<div class="top"><button class="back" data-a="home">← 홈</button><b>📝 오답 노트</b><span></span></div>` +
    (list.length ? `<div class="opts">${list.map((x) =>
      `<button class="opt" style="text-align:left" data-a="say" data-w="${x.w}">🔊 <b>${x.w}</b> — ${x.m}</button>`).join("")}</div>
      <p class="hint">여러 번 맞히면 오답 노트에서 사라져요</p>
      <button class="btn" style="width:100%;margin-top:10px" data-a="notesQuiz">오답 퀴즈 시작</button>`
      : `<div class="empty">🎉<br>틀린 단어가 없어요!<br>퀴즈를 풀어 보세요.</div>`);
}
act.notes = notes;
act.notesQuiz = () => startGame("quiz", shuffle(wrongWords()).slice(0, ROUND));

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
touchDay();
home();
