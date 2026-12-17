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

// 場所ごとの猫の習性アクション。昼（朝・昼）と夕・夜で落とし物が変わる
const SPOT_CATS = {
  bakery: { label: "裏口の段ボールに入る", bubble: "ぴったり", pose: "inbox",
    texts: ["裏口の段ボールにすっぽり入った。猫の体は、箱に合わせて形を変える。世界でいちばん落ち着く場所は、だいたい段ボールだ。",
            "段ボールの中から通りを眺める。誰にも見つからず、焼きたての匂いだけが届く。特等席とはこういうことだ。"],
    items: { day: { name: "パン屋のスタンプカード", text: "段ボールの隅に、スタンプが9個押されたカードが落ちていた。あと1個でクリームパン無料。落とした人は、きっと今ごろ探している。" },
             night: { name: "小さな鈴", text: "段ボールの底で、小さな鈴がころんと鳴った。誰かの首輪から外れたものだろう。夜の路地に、いい音がした。" } } },
  bench: { label: "大樹に登る", bubble: "高いところは特等席", ty: 63,
    texts: ["大樹に登った。枝の上から見る町は、屋根と洗濯物と、急ぐ人たちの頭でできている。高いところは、猫の特権だ。",
            "枝に腹ばいになって下を眺める。誰も上を見ない。人間は、だいたい前しか見ていない。"],
    items: { day: { name: "色あせた凧", text: "枝に引っかかった凧を見つけた。去年の正月のものだろう。風が吹くたび、まだ飛びたそうに揺れている。" },
             night: { name: "フクロウの羽根", text: "枝の付け根に、フクロウの羽根が落ちていた。夜の町には、自分の他にも見張りがいるらしい。" } } },
  alley: { label: "狭い隙間を抜ける", bubble: "猫は液体", ty: 68, dash: 4,
    texts: ["家と家の狭い隙間を抜けた。髭が触れなければ通れる。猫は液体だという説は、たぶん本当だ。",
            "隙間の向こうは、知らない裏庭だった。人の知らない近道をいくつも持っているのが、猫の自慢だ。"],
    items: { day: { name: "落とし物のハンカチ", text: "隙間の途中に、洗濯物から落ちたらしいハンカチがあった。太陽の匂いがする。持ち主は夕方、1枚足りないことに気づくだろう。" },
             night: { name: "古い鍵", text: "石畳の目地に、古い鍵が落ちていた。どこの鍵かは分からない。分からない鍵は、想像の中でいちばん面白い。" } } },
  shrine: { label: "鳩を追う", bubble: "まてまて", dash: 4,
    texts: ["鳩を追った。あと少しのところで、鳩は面倒くさそうに飛び立った。捕まえる気は、最初からなかった。本当だ。",
            "腰を低くして、尻尾を揺らして、鳩に忍び寄る。鳩は全部知っていて、知らないふりをしている。"],
    items: { day: { name: "結ばれたおみくじ", text: "石段の脇に、結び損ねたおみくじが落ちていた。中身は読まない。願いごとは、聞こえなくていい。" },
             night: { name: "小さな御守り", text: "鳥居の根元に、小さな御守りが落ちていた。落とした人の分まで、神様が預かってくれるといい。" } } },
  store: { label: "店先の籠で丸くなる", bubble: "ぴったり", pose: "inbox",
    texts: ["店先の籠で丸くなった。おばあちゃんは「あら、また来たね」と笑って、追い払わない。籠は猫のものになった。",
            "籠の中から店先を眺める。立ち話の内容はだいたい天気と夕飯のこと。それで町は回っている。"],
    items: { day: { name: "飴玉の包み紙", text: "籠の底に、飴玉の包み紙があった。商店のレジ横の飴は、子どもたちへの内緒のサービスらしい。" },
             night: { name: "魚の特売のレシート", text: "籠の下にレシートが挟まっていた。「本日、魚が安い」。夕方の献立が変わった瞬間の記録だ。" } } },
  river: { label: "橋の欄干を歩く", bubble: "川が見える", ty: 64,
    texts: ["橋の欄干を歩く。下では川が光って、鳥が水面すれすれを飛んでいく。落ちる気はしない。猫だから。",
            "欄干の真ん中で立ち止まって、川を眺める。橋を渡る人はみんな急いでいるのに、川だけは急がない。"],
    items: { day: { name: "川辺の貝殻", text: "欄干の付け根に、小さな貝殻が置いてあった。誰かが川辺で拾って、ここに置いていったのだろう。" },
             night: { name: "光る石", text: "月明かりで、欄干の上の石が少し光っていた。ただの石だと思う。でも夜は、ただの石が宝物になる。" } } },
};

// 匂いの記録: 場所×時間帯。4つ集めると町の豆知識が開く
const SCENTS = {
  bakery: { morning: ["焼きたてパンの匂い", "鼻をくすぐる焼きたての匂い。町の朝は、この匂いで始まる。"],
            day: ["クリームと小麦の匂い", "甘いクリームと小麦の匂い。行列の理由が、鼻で分かる。"],
            evening: ["夕方のバターの匂い", "バターの匂いに、仕事帰りの疲れが混じっている。半額シールの時間の匂いだ。"],
            night: ["明日の仕込みの匂い", "閉まった店から、酵母の匂いが漏れてくる。明日のパンは、もう膨らみ始めている。"] },
  bench: { morning: ["新聞と朝露の匂い", "朝露に濡れた草と、新聞のインクの匂い。おじいさんの朝の匂いだ。"],
           day: ["木漏れ日と土の匂い", "温かい土と若葉の匂い。日向ぼっこは、匂いでも楽しめる。"],
           evening: ["夕風と若葉の匂い", "夕風が若葉の匂いを運んでくる。部活帰りの笑い声と一緒に。"],
           night: ["街灯と夜露の匂い", "冷えた夜露と、街灯のほこりの匂い。夜のベンチは静かな匂いがする。"] },
  alley: { morning: ["洗剤と朝の風の匂い", "干したての洗濯物から、洗剤と朝の風の匂い。暮らしの始まる匂いだ。"],
           day: ["太陽で乾いたシャツの匂い", "太陽の匂いがするシャツ。夕方取り込む人の段取りまで見える気がする。"],
           evening: ["畳まれた洗濯物の匂い", "取り込まれる洗濯物の、温かい匂い。今日の終わりの合図の匂いだ。"],
           night: ["残り香と冷えた石畳の匂い", "昼間の洗濯物の残り香と、冷えた石畳。路地は一日を思い出している。"] },
  shrine: { morning: ["線香と杉の匂い", "線香と杉の匂い。願いごとの匂いは、静かだ。"],
            day: ["温かい石と鳩の羽の匂い", "日向の石段と、鳩の羽の匂い。平和な昼の匂いだ。"],
            evening: ["線香の残り香", "長く手を合わせていた子の、線香の残り香。結果はともかく、今日ここに来たことは残る。"],
            night: ["夜の土と草の匂い", "湿った土と草の匂い。虫の声と一緒に、夜の神社を満たしている。"] },
  store: { morning: ["掃き清めた店先と味噌の匂い", "掃いたばかりの店先と、味噌の匂い。おばあちゃんの朝は早い。"],
           day: ["立ち話と飴玉の匂い", "飴玉の甘い匂いと、立ち話の声。店は話すための場所でもある。"],
           evening: ["魚と夕飯の匂い", "今日は魚が安い。その匂いが、夕方の献立を決めていく。"],
           night: ["夕ごはんの残り香", "二階の窓から、夕ごはんの残り香とテレビの音。商店の一日が終わる匂いだ。"] },
  river: { morning: ["光る水と草の匂い", "朝の川の、水と草の匂い。今日の始まりの匂いだ。"],
           day: ["蝶と青草の匂い", "青草の匂いの中を、蝶が忙しそうに飛んでいる。何も急いでいないのに。"],
           evening: ["金色の川と夕ごはんの煙の匂い", "夕日の川と、家々から上がる夕ごはんの煙の匂い。帰る理由が少し遠のく。"],
           night: ["水音と夜の草の匂い", "水の音と夜の草の匂い。考えごとは、だいたいどうでもよくなる。"] },
};

// 町の豆知識: 場所の匂いを4つ集めると開く（架空の町「ひなた町」）
const TRIVIA = {
  bakery: "ひなた町のパン屋は創業60年。初代の焼きたての時刻が、町の時計代わりだったという。今も朝の匂いで、近所の人はだいたいの時刻が分かるらしい。",
  bench: "大樹は樹齢100年を超える。夏祭りの夜はこの枝に提灯が吊るされ、ベンチは特等席になる。猫の登る枝は、祭りの夜だけ少し賑やかだ。",
  alley: "洗濯物の路地は、昔は用水路だった。井戸のあった場所に今も石が残っていて、洗濯物を干す家々は、その水の記憶の上に暮らしている。",
  shrine: "小さな神社の秋祭りは、ひなた町でいちばん大きな行事。受験の季節は絵馬が増え、七五三の季節は小さな着物が石段を登る。猫は一年中、見物している。",
  store: "小さな商店は町の掲示板であり、回覧板の起点でもある。年末には店先で餅つきがあり、つきたての匂いが通りいっぱいに広がる。猫はその日も籠の中だ。",
  river: "橋は今のもので三代目。春は川辺の桜、夏は蛍、秋は夕日の金色。川開きの日は子どもたちが水辺に集まる。川は町の季節を運んでくる。",
};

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
  scents: new Set(), items: new Set(), trivia: new Set(),
  music: true, started: false, sleeping: false,
};

const SAVE_KEY = "neko-sanpomichi-v1";
function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      seen: [...state.seen], scents: [...state.scents],
      items: [...state.items], trivia: [...state.trivia], day: state.day,
    }));
  } catch (e) { /* 保存できなくてもゲームは続く */ }
}
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
    if (!d) return;
    state.seen = new Set(d.seen || []);
    state.scents = new Set(d.scents || []);
    state.items = new Set(d.items || []);
    state.trivia = new Set(d.trivia || []);
    if (d.day > 1) state.day = d.day;
  } catch (e) { /* 壊れたセーブは無視 */ }
}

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

function collect(set, key, label) {
  if (set.has(key)) return false;
  set.add(key);
  save();
  log("手帳に記録：" + label);
  renderNotebook();
  return true;
}

function spotActionButton() {
  const btn = $("spot-action");
  if (state.currentSpot) {
    btn.hidden = false;
    btn.textContent = SPOT_CATS[state.currentSpot.id].label;
  } else {
    btn.hidden = true;
  }
}

function renderNotebook() {
  const nb = $("notebook");
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  // 地図: 訪れた場所が埋まる
  const dots = SPOTS.map((s, i) => {
    const seenCount = TIMES.filter((t) => state.seen.has(s.id + ":" + t)).length;
    const y = i % 2 ? 33 : 13;
    const short = {bakery:"パン屋",bench:"大樹のベンチ",alley:"洗濯物の路地",shrine:"小さな神社",store:"小さな商店",river:"川辺と橋"}[s.id];
    const anchor = s.id === "river" ? "end" : "middle";
    return `<g class="map-spot${seenCount ? " visited" : ""}">
      <circle cx="${s.x}" cy="${y}" r="3.2"></circle>
      <text x="${s.x}" y="${y - 5}" text-anchor="${anchor}">${esc(short)}</text>
      <text x="${s.x}" y="${y + 8}" text-anchor="middle" class="map-count">${seenCount}/4</text></g>`;
  }).join("");
  const map = `<svg id="town-map" viewBox="0 0 100 45" role="img" aria-label="ひなた町の地図">
    <path d="M4 23 Q 30 20 55 23 T 96 21" class="map-street"></path>
    <path d="M93 2 Q 89 14 94 26 T 92 42" class="map-river"></path>
    ${dots}</svg>`;
  const scentRows = SPOTS.map((s) => {
    const cells = TIMES.map((t) => state.scents.has(s.id + ":" + t)
      ? `<li>${TIME_LABEL[t]}：${esc(SCENTS[s.id][t][0])}</li>`
      : `<li class="unknown">${TIME_LABEL[t]}：？？？</li>`).join("");
    return `<div class="nb-group"><h4>${esc(s.name)}</h4><ul>${cells}</ul></div>`;
  }).join("");
  const itemRows = SPOTS.map((s) => ["day", "night"].map((g) => {
    const key = s.id + ":" + g;
    const hint = g === "day" ? "朝か昼" : "夕方か夜";
    return state.items.has(key)
      ? `<li><b>${esc(SPOT_CATS[s.id].items[g].name)}</b>（${esc(s.name)}）<br>${esc(SPOT_CATS[s.id].items[g].text)}</li>`
      : `<li class="unknown">？？？（${esc(s.name)}で${hint}、猫らしい行動をすると見つかるかも）</li>`;
  }).join("")).join("");
  const triviaRows = SPOTS.map((s) => state.trivia.has(s.id)
    ? `<li><b>${esc(s.name)}</b><br>${esc(TRIVIA[s.id])}</li>`
    : `<li class="unknown">？？？（${esc(s.name)}の匂いを4つ集めると開く）</li>`).join("");
  nb.innerHTML = `
    <h3>ねこ手帳</h3>
    <p class="nb-note">集めても何ももらえない。でも、町は少しずつ自分のものになっていく。</p>
    <h4 class="nb-head">ひなた町の地図（訪れた場所 ${SPOTS.filter((s) => TIMES.some((t) => state.seen.has(s.id + ":" + t))).length}/${SPOTS.length}）</h4>
    ${map}
    <h4 class="nb-head">匂いの記録（${state.scents.size}/${SPOTS.length * 4}）</h4>
    <div class="nb-grid">${scentRows}</div>
    <h4 class="nb-head">落とし物（${state.items.size}/${SPOTS.length * 2}）</h4>
    <ul class="nb-list">${itemRows}</ul>
    <h4 class="nb-head">町の豆知識（${state.trivia.size}/${SPOTS.length}）</h4>
    <ul class="nb-list">${triviaRows}</ul>`;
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
    save();
    renderNotebook();
  }
  spotActionButton();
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
    spotActionButton();
    cat.classList.remove("inbox");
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
  if (idx >= TIMES.length) { idx = 0; state.day += 1; save(); }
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

// 場所ごとの猫の習性アクション
function doSpotCatAction() {
  const spot = state.currentSpot;
  if (!spot) return;
  const act = SPOT_CATS[spot.id];
  const group = (time() === "morning" || time() === "day") ? "day" : "night";
  const item = act.items[group];
  const isNew = collect(state.items, spot.id + ":" + group, item.name);
  if (isNew) {
    say(act.texts[0] + " " + item.text, spot.name);
    showBubble("落とし物を見つけた");
  } else {
    say(act.texts[Math.floor(Math.random() * act.texts.length)], spot.name);
    showBubble(act.bubble);
  }
  cat.classList.toggle("inbox", act.pose === "inbox");
  if (act.ty) state.ty = act.ty;
  if (act.dash) state.tx = spot.x + (state.x <= spot.x ? act.dash : -act.dash);
}

function doSniff() {
  const spot = state.currentSpot;
  if (!spot) {
    const street = ["通りの匂い。夕ごはんの煙、洗濯物、どこかのカレー。町は匂いでできている。",
                    "鼻をひくひくさせる。光る場所の匂いは、時間ごとに違う。手帳に集めてみよう。"];
    say(street[Math.floor(Math.random() * street.length)], "町の通り");
    showBubble("くんくん");
    return;
  }
  const [name, text] = SCENTS[spot.id][time()];
  const isNew = collect(state.scents, spot.id + ":" + time(), name);
  let msg = text;
  if (isNew) {
    showBubble("匂いを記録した");
    const complete = TIMES.every((t) => state.scents.has(spot.id + ":" + t));
    if (complete && collect(state.trivia, spot.id, spot.name + "の豆知識")) {
      msg += " この場所の匂いが全部集まった。町の豆知識が手帳に開いた：" + TRIVIA[spot.id];
    }
  } else {
    showBubble("くんくん");
  }
  say(msg, spot.name);
}

$("spot-action").addEventListener("click", () => { startMusic(); doSpotCatAction(); });
$("notebook-btn").addEventListener("click", () => {
  const nb = $("notebook");
  nb.hidden = !nb.hidden;
  $("notebook-btn").setAttribute("aria-expanded", String(!nb.hidden));
  if (!nb.hidden) renderNotebook();
});

// actions
document.querySelectorAll("#actions button[data-action]").forEach((btn) => {
  btn.addEventListener("click", () => {
    startMusic();
    const a = btn.dataset.action;
    if (a === "time") { advanceTime(); return; }
    if (a === "sniff") { doSniff(); return; }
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

load();
setTime(0);
$("seen-count").textContent = `(${state.seen.size}/${SPOTS.length * 4})`;
renderNotebook();
cat.style.left = state.x + "%";
cat.style.top = state.y + "%";
requestAnimationFrame(tick);

// for verification
window.__game = { state, SPOTS, SPOT_CATS, SCENTS, TRIVIA, advanceTime, setTime, doSpotCatAction, doSniff };
