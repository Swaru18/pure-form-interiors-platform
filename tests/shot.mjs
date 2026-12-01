// node tests/shot.mjs <path> <width> <dark|light> <out> [full]
import { chromium } from "playwright-core";
const [, , p, w, theme, out, full] = process.argv;
const b = await chromium.launch({ channel: "chrome" });
const page = await b.newPage({ viewport: { width: +w, height: +w < 800 ? 800 : 900 }, colorScheme: theme });
const errs = []; page.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 400))); page.on("pageerror", (e) => errs.push(e.message.slice(0, 400)));
await page.goto((process.env.BASE ?? "http://localhost:3001") + p, { waitUntil: "load" });
await page.waitForTimeout(1500);
if (full) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  let n = 0; for (let y = 0; y < h; y += 850) { await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y); await page.waitForTimeout(full === "parts" ? 1400 : 350); if (full === "parts") await page.screenshot({ path: `${out}-${String(n++).padStart(2, "0")}.jpg`, type: "jpeg", quality: 60 }); }
  if (full !== "parts") { await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" })); await page.waitForTimeout(700); await page.screenshot({ path: out + ".jpg", type: "jpeg", quality: 60, fullPage: true }); }
} else await page.screenshot({ path: out + ".jpg", type: "jpeg", quality: 70 });
console.log([...new Set(errs)].join("\n") || "no console errors", await page.evaluate(() => document.documentElement.scrollWidth + "/" + innerWidth));
await b.close();
