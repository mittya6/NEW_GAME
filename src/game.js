"use strict";
// ねこの散歩道 — 猫になって町を歩く、勝ち負けのないゲーム
const TIMES = ["morning", "day", "evening", "night"];
const TIME_LABEL = { morning: "朝", day: "昼", evening: "夕方", night: "夜" };

const SPOTS = [
  { id: "bakery", name: "パン屋さん", x: 13, y: 74, events: {
    morning: "パン屋のシャッターが開いたばかり。焼きたての匂いが通りに流れて、店主が「おはよう、今日も早いね」と声をかけてくれた。返事はしない。猫だから。",
    day: "昼のパン屋は行列ができている。ランドセルの子が小銭を数え直して、結局いつものクリームパンを買った。決めるまでの時間が、いちばん楽しそうだった。",
    evening: "夕方のパン屋は半額シールの時間。仕事帰りの人が、今日は少しだけ贅沢なパンを選んでいる。自分へのご褒美、という顔をしている。",
    night: "閉まったパン屋の窓に、明日の仕込みのメモが貼ってある。町は眠っても、誰かの明日はもう始まっている。" } },
  { id: "bench", name: "大樹の下のベンチ", x: 31, y: 74, events: {
    morning: "ベンチでおじいさんが新聞を読んでいる。読むより、通る人と挨拶する時間の方が長い。新聞は口実なのだろう。",
    day: "ベンチは日向ぼっこの特等席。誰も座っていない今がチャンス。木漏れ日が背中を温める。世界はこれで十分だ。",
    evening: "夕方のベンチでは、部活帰りの二人が何でもない話で笑っている。何でもない話が、いちばん長持ちする。",
    night: "夜のベンチは静かだ。街灯の下で、今日一日を思い出すにはちょうどいい。思い出すほどのことはしていないけれど。" } },
  { id: "alley", name: "洗濯物の路地", x: 45, y: 72, events: {
    morning: "路地に洗濯物が干されたばかり。シャツが風に揺れて、まるで誰かが手を振っているみたいだ。振り返してあげてもいい。",
    day: "洗濯物はよく乾いている。夕方取り込む人の段取りまで、なんとなく見える気がする。暮らしのリズムは、こういうところに出る。",
    evening: "洗濯物が取り込まれていく。一枚ずつ畳まれる音が、今日の終わりの合図みたいだ。",
    night: "夜の路地はひんやりしている。昼間の洗濯物の匂いが、まだ少しだけ残っている。" } },
  { id: "shrine", name: "小さな神社", x: 57, y: 74, events: {
    morning: "神社では誰かが手を合わせている。願いごとは聞こえない。聞こえなくていい。そういうものだ。",
    day: "昼の神社は誰もいない。石段は温かく、鳩が二羽、喧嘩もせずに並んでいる。平和とはこういうことかもしれない。",
    evening: "夕方の神社に、受験生らしい子が来た。長く手を合わせていた。結果はともかく、今日ここに来たことは残る。",
    night: "夜の神社は、町のいちばん静かな場所。鳥居の向こうの暗がりで、虫の声だけが続いている。" } },
  { id: "store", name: "小さな商店", x: 76, y: 74, events: {
    morning: "商店のおばあちゃんが店先を掃いている。「あら、来たね」と言って、今日も何もくれない。くれないけど、来たことは喜んでくれる。それでいい。",
    day: "商店の前で近所の人が立ち話をしている。買うものは決まっているのに、話はなかなか終わらない。店は、話すための場所でもある。",
    evening: "夕方の商店は夕飯の買い物客で賑わう。「今日は魚が安いよ」の声に、献立がその場で変わっていく。",
    night: "商店の明かりが消えた。でも二階の窓はまだ明るい。テレビの音が、かすかに聞こえる。" } },
  { id: "river", name: "川辺と橋", x: 91, y: 72, events: {
    morning: "朝の川は光っている。橋を渡る自転車の音が、今日の始まりを運んでいく。",
    day: "川辺の草むらでは、蝶が忙しそうに飛んでいる。忙しそうに見えるだけで、たぶん何も急いでいない。",
    evening: "夕日の川は金色だ。橋の上で誰かが立ち止まって、しばらく眺めていた。急いで帰る理由が、少しだけ遠のいた顔だった。",
    night: "夜の川は音だけが流れている。水の音を聞いていると、考えごとはだいたいどうでもよくなる。" } },
];

const CAT_ACTIONS = {
  nap: ["丸くなって目を閉じた。世界のことは、起きてから考えればいい。……考えないかもしれない。",
        "昼寝。夢の中で、もっと大きな日向で寝ていた。夢の中でもマイペースだ。"],
  sun: ["日向に体を伸ばす。太陽は誰のものでもないのに、今日は自分のものみたいだ。",
        "日向ぼっこ。温かさが骨まで届く。急ぐ理由は、どこにもない。"],
  wall: ["塀の上を歩く。少し高いだけで、町は違って見える。人の頭の上を通り過ぎるのは、ちょっとした特権だ。",
         "塀の上は猫の高速道路。誰にも邪魔されず、自分のペースで進める。"],
};

const state = {
  x: 50, y: 86, tx: 50, ty: 86,
  timeIdx: 0, day: 1,
  seen: new Set(), currentSpot: null,
  music: true, started: false, sleeping: false,
};

const $ = (id) => document.getElementById(id);
const stage = $("stage"), cat = $("cat"), message = $("message"),
      placeName = $("place-name"), bubble = $("bubble");

function time() { return TIMES[state.timeIdx]; }

function say(text, place) {
  message.textContent = text;
  if (place) placeName.textContent = place;
}

function log(text) {
  const li = document.createElement("li");
  li.textContent = `${TIME_LABEL[time()]}・${text}`;
  $("log").prepend(li);
  $("seen-count").textContent = `(${state.seen.size}/${SPOTS.length * 4})`;
}

function showBubble(text) {
  bubble.textContent = text;
  bubble.hidden = false;
  bubble.style.left = state.x + "%";
  bubble.style.top = (state.y - 12) + "%";
  clearTimeout(showBubble.t);
  showBubble.t = setTimeout(() => { bubble.hidden = true; }, 2200);
}

function arrive(spot) {
  state.currentSpot = spot;
  const key = spot.id + ":" + time();
  say(spot.events[time()], spot.name);
  if (!state.seen.has(key)) {
    state.seen.add(key);
    log(spot.name);
  }
  document.querySelectorAll(".spot").forEach((el) => {
    const s = SPOTS.find((p) => p.id === el.dataset.id);
    el.classList.toggle("seen", state.seen.has(s.id + ":" + time()));
  });
}

function checkSpot() {
  const near = SPOTS.find((s) => Math.abs(s.x - state.x) < 5 && Math.abs(s.y - state.y) < 13);
  if (near && state.currentSpot !== near) arrive(near);
  if (!near && state.currentSpot) {
    state.currentSpot = null;
    placeName.textContent = "町の通り";
  }
}

function setTime(idx) {
  state.timeIdx = idx;
  stage.dataset.time = time();
  $("time-label").textContent = TIME_LABEL[time()];
  $("day-label").textContent = state.day + "日目";
  const day = $("bgm-day"), night = $("bgm-night");
  if (state.started && state.music) {
    if (time() === "night") { day.pause(); night.play().catch(() => {}); }
    else { night.pause(); day.play().catch(() => {}); }
  }
  if (state.currentSpot) { const s = state.currentSpot; state.currentSpot = null; arrive(s); }
  document.querySelectorAll(".spot").forEach((el) => {
    el.classList.toggle("seen", state.seen.has(el.dataset.id + ":" + time()));
  });
}

function advanceTime() {
  let idx = state.timeIdx + 1;
  if (idx >= TIMES.length) { idx = 0; state.day += 1; }
  setTime(idx);
  const notes = {
    morning: "新しい朝。町がまた動き出す。猫は、今日も自分のペースで。",
    day: "昼になった。日差しが強くなって、日向の場所が少しずつ移っていく。",
    evening: "夕方。町が金色に染まって、家々の窓に明かりが灯り始める。",
    night: "夜。町は静かになって、星が見える。夜の散歩も、なかなかいい。",
  };
  if (!state.currentSpot) say(notes[time()], "町の通り");
  showBubble(TIME_LABEL[time()] + "になった");
}

// spots
SPOTS.forEach((s) => {
  const el = document.createElement("button");
  el.className = "spot"; el.dataset.id = s.id;
  el.style.left = s.x + "%"; el.style.top = s.y + "%";
  el.title = s.name; el.setAttribute("aria-label", s.name);
  el.addEventListener("click", (e) => {
    e.stopPropagation();
    startMusic();
    state.tx = s.x; state.ty = Math.min(90, s.y + 10);
  });
  $("spots").appendChild(el);
});

// movement
const keys = {};
addEventListener("keydown", (e) => { keys[e.key.toLowerCase()] = true; startMusic(); });
addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });

stage.addEventListener("pointerdown", (e) => {
  startMusic();
  const r = stage.getBoundingClientRect();
  state.tx = Math.max(3, Math.min(97, (e.clientX - r.left) / r.width * 100));
  state.ty = Math.max(62, Math.min(93, (e.clientY - r.top) / r.height * 100));
});

let walkPhase = 0;
function tick() {
  let dx = 0, dy = 0;
  if (keys["arrowleft"] || keys["a"]) dx -= 1;
  if (keys["arrowright"] || keys["d"]) dx += 1;
  if (keys["arrowup"] || keys["w"]) dy -= 1;
  if (keys["arrowdown"] || keys["s"]) dy += 1;
  if (dx || dy) {
    state.tx = Math.max(3, Math.min(97, state.x + dx * 6));
    state.ty = Math.max(62, Math.min(93, state.y + dy * 4));
  }
  const vx = state.tx - state.x, vy = state.ty - state.y;
  const dist = Math.hypot(vx, vy);
  const moving = dist > 0.25;
  if (moving) {
    const step = Math.min(0.55, dist);
    state.x += vx / dist * step;
    state.y += vy / dist * step;
    cat.classList.toggle("flip", vx > 0.3);
    if (vx < -0.3) cat.classList.remove("flip");
    walkPhase += 0.35;
    const swing = Math.sin(walkPhase) * 4;
    $("leg1").setAttribute("x2", 32 + swing);
    $("leg4").setAttribute("x2", 75 - swing);
    $("leg2").setAttribute("x2", 48 - swing);
    $("leg3").setAttribute("x2", 60 + swing);
    state.sleeping = false;
    cat.classList.remove("sleeping");
  }
  cat.style.left = state.x + "%";
  cat.style.top = state.y + "%";
  const scale = 0.75 + (state.y - 62) / 31 * 0.45;
  cat.style.width = (9 * scale) + "%";
  if (!bubble.hidden) { bubble.style.left = state.x + "%"; bubble.style.top = (state.y - 12) + "%"; }
  checkSpot();
  requestAnimationFrame(tick);
}

// actions
document.querySelectorAll("#actions button").forEach((btn) => {
  btn.addEventListener("click", () => {
    startMusic();
    const a = btn.dataset.action;
    if (a === "time") { advanceTime(); return; }
    if (a === "look") {
      if (state.currentSpot) { const s = state.currentSpot; state.currentSpot = null; arrive(s); }
      else say("通りを眺める。人も自転車も、それぞれの用事で動いている。自分だけが、用事なしでここにいる。それが少し誇らしい。", "町の通り");
      return;
    }
    const texts = CAT_ACTIONS[a];
    say(texts[Math.floor(Math.random() * texts.length)], state.currentSpot ? state.currentSpot.name : "町の通り");
    if (a === "nap") { state.sleeping = true; cat.classList.add("sleeping"); showBubble("すやすや…"); }
    if (a === "sun") showBubble("ぽかぽか");
    if (a === "wall") { state.ty = 66; showBubble("塀の上は気持ちいい"); }
  });
});

// music
function startMusic() {
  if (state.started) return;
  state.started = true;
  if (state.music) (time() === "night" ? $("bgm-night") : $("bgm-day")).play().catch(() => {});
}
$("music-btn").addEventListener("click", () => {
  state.music = !state.music;
  $("music-btn").classList.toggle("off", !state.music);
  if (!state.music) { $("bgm-day").pause(); $("bgm-night").pause(); }
  else { state.started = false; startMusic(); }
});

setTime(0);
cat.style.left = state.x + "%";
cat.style.top = state.y + "%";
requestAnimationFrame(tick);

// for verification
window.__game = { state, SPOTS, advanceTime, setTime };
