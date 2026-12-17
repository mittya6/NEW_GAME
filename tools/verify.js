// ねこの散歩道 自動検証: 移動・イベント・時間帯切替・猫行動
// 実行: NODE_PATH=/tmp/cat-verify/node_modules node tools/verify.js
const { chromium } = require("playwright-core");
const EXE = process.env.CHROMIUM_EXE ||
  require("path").join(process.env.HOME,
    ".cache/ms-playwright/chromium_headless_shell-1259/" +
    "chrome-headless-shell-linux64/chrome-headless-shell");
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const MIME = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".ogg": "audio/ogg" };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, req.url === "/" ? "index.html" : decodeURIComponent(req.url));
  fs.readFile(p, (err, data) => {
    if (err) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream" });
    res.end(data);
  });
});

let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log("PASS", name); }
  else { fail++; console.log("FAIL", name); }
}

(async () => {
  await new Promise((r) => server.listen(0, r));
  const port = server.address().port;
  const browser = await chromium.launch({ executablePath: EXE, args: ["--autoplay-policy=no-user-gesture-required"] });
  const page = await browser.newPage({ viewport: { width: 1000, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(`http://localhost:${port}/`);
  await page.waitForTimeout(600);

  check("タイトル表示", (await page.textContent("h1")).includes("ねこの散歩道"));
  check("朝から開始", (await page.textContent("#time-label")) === "朝");
  check("場所スポット6つ", (await page.locator(".spot").count()) === 6);
  check("背景画像が読み込まれる", await page.evaluate(() => document.getElementById("town").naturalWidth > 0));

  // キーボード移動
  const x0 = await page.evaluate(() => window.__game.state.x);
  await page.keyboard.down("ArrowLeft");
  await page.waitForTimeout(900);
  await page.keyboard.up("ArrowLeft");
  const x1 = await page.evaluate(() => window.__game.state.x);
  check("左キーで猫が移動する", x1 < x0 - 3);

  // スポットへ移動してイベント表示（パン屋）
  await page.evaluate(() => { const s = window.__game.state; s.tx = 13; s.ty = 84; });
  await page.waitForTimeout(4000);
  check("パン屋に到着して場所名表示", (await page.textContent("#place-name")) === "パン屋さん");
  check("朝のパン屋イベント文", (await page.textContent("#message")).includes("焼きたて"));
  check("見たことログに記録", (await page.textContent("#log")).includes("パン屋さん"));

  // 時間を進める → 昼のイベントに変わる
  await page.click('[data-action="time"]');
  await page.waitForTimeout(300);
  check("昼に切り替わる", (await page.textContent("#time-label")) === "昼");
  check("昼のパン屋イベント文", (await page.textContent("#message")).includes("行列"));

  // 夕方・夜・翌朝
  await page.click('[data-action="time"]'); await page.waitForTimeout(200);
  check("夕方に切り替わる", (await page.textContent("#time-label")) === "夕方");
  await page.click('[data-action="time"]'); await page.waitForTimeout(200);
  check("夜に切り替わる", (await page.textContent("#time-label")) === "夜");
  check("夜の色味オーバーレイ", await page.evaluate(() => document.getElementById("stage").dataset.time === "night"));
  await page.screenshot({ path: path.join(ROOT, "verify", "01-night.png") });
  await page.click('[data-action="time"]'); await page.waitForTimeout(200);
  check("翌朝・2日目になる", (await page.textContent("#time-label")) === "朝" &&
        (await page.textContent("#day-label")) === "2日目");

  // 猫行動
  await page.click('[data-action="nap"]'); await page.waitForTimeout(200);
  check("昼寝で寝姿になる", await page.evaluate(() => document.getElementById("cat").classList.contains("sleeping")));
  await page.click('[data-action="sun"]'); await page.waitForTimeout(200);
  check("日向ぼっこの文", (await page.textContent("#message")).length > 10);
  await page.click('[data-action="wall"]'); await page.waitForTimeout(200);
  check("塀の上を歩く文", (await page.textContent("#message")).includes("塀"));

  // タップ移動（神社スポットをクリック）
  await page.click('.spot[data-id="shrine"]', { force: true });
  await page.waitForTimeout(5000);
  check("タップで神社へ移動してイベント", (await page.textContent("#place-name")) === "小さな神社");

  // BGMファイルが存在し再生可能
  check("昼BGMが読み込まれる", await page.evaluate(() => document.getElementById("bgm-day").readyState >= 2));
  check("夜BGMが読み込まれる", await page.evaluate(() => document.getElementById("bgm-night").readyState >= 2));

  // --- 猫の習性アクション・収集・手帳 ---
  // 神社にいる状態（2日目・朝）: 場所固有ボタンが出る
  check("場所固有アクションが表示される", await page.evaluate(() =>
    !document.getElementById("spot-action").hidden &&
    document.getElementById("spot-action").textContent.includes("鳩")));
  await page.click("#spot-action"); await page.waitForTimeout(300);
  check("習性アクションで落とし物を拾う", await page.evaluate(() =>
    window.__game.state.items.has("shrine:day")));
  check("落とし物の文が表示される", (await page.textContent("#message")).includes("おみくじ"));
  await page.click("#spot-action"); await page.waitForTimeout(300);
  check("2回目は重複収集しない", await page.evaluate(() =>
    window.__game.state.items.size === 1));

  // 匂いを嗅ぐ → 記録、4時間帯そろうと豆知識が開く
  await page.click('[data-action="sniff"]'); await page.waitForTimeout(200);
  check("匂いを記録する", await page.evaluate(() =>
    window.__game.state.scents.has("shrine:morning")));
  for (let i = 0; i < 3; i++) {
    await page.click('[data-action="time"]'); await page.waitForTimeout(200);
    await page.click('[data-action="sniff"]'); await page.waitForTimeout(200);
  }
  check("匂い4つで豆知識が開く", await page.evaluate(() =>
    window.__game.state.trivia.has("shrine") &&
    window.__game.state.scents.size === 4));
  check("豆知識の文が表示される", (await page.textContent("#message")).includes("秋祭り"));

  // 夕・夜グループの落とし物（今は夜のはず）
  check("夜になっている", (await page.textContent("#time-label")) === "夜");
  await page.click("#spot-action"); await page.waitForTimeout(300);
  check("夜の落とし物は別物", await page.evaluate(() =>
    window.__game.state.items.has("shrine:night") &&
    window.__game.state.items.size === 2));

  // 手帳UI
  await page.click("#notebook-btn"); await page.waitForTimeout(300);
  const nbText = await page.textContent("#notebook");
  check("手帳が開いて収集状況が見える", nbText.includes("ねこ手帳") &&
        nbText.includes("匂いの記録（4/24）") && nbText.includes("落とし物（2/12）") &&
        nbText.includes("町の豆知識（1/6）"));
  check("地図に訪れた場所が埋まる", await page.evaluate(() =>
    document.querySelectorAll(".map-spot.visited").length >= 2));
  check("未発見はヒント付きで伏せられる", nbText.includes("？？？"));
  await page.screenshot({ path: path.join(ROOT, "verify", "04-notebook.png"), fullPage: true });

  // セーブ保持: リロードしても収集が残る
  await page.reload(); await page.waitForTimeout(600);
  check("リロード後も収集が保持される", await page.evaluate(() =>
    window.__game.state.items.size === 2 &&
    window.__game.state.scents.size === 4 &&
    window.__game.state.trivia.size === 1));
  await page.evaluate(() => localStorage.removeItem("neko-sanpomichi-v1"));

  await page.screenshot({ path: path.join(ROOT, "verify", "02-morning.png") });

  // スマホ幅
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(400);
  check("スマホ幅で横スクロールなし", await page.evaluate(() =>
    document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1));
  await page.screenshot({ path: path.join(ROOT, "verify", "03-mobile.png") });

  check("JSエラーなし", errors.length === 0);
  if (errors.length) console.log(errors);

  console.log(`\nPASS ${pass} / FAIL ${fail}`);
  await browser.close();
  server.close();
  process.exit(fail ? 1 : 0);
})();
