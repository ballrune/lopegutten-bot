import puppeteer from 'puppeteer-core';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: process.env.HOME + '/.local/share/lopegutten-bot/chrome', protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof resumeGame === 'function', { timeout: 120000 });
await sleep(3500);
await page.evaluate(() => { if (loadSave()) resumeGame() });
await sleep(4000);
const r = await page.evaluate(async () => {
  const out = { money: Math.round(S.money || 0), day: S.day };
  const enter = async (cid) => kasPost('enter', { id: cid, gid: S.gid || (S.gid = hsRand()), gday: (S.day || 0) + 200000 });
  let e = await enter('7650cd05b9d8'); // Hølet Radarsen (ikke STATSKASSA)
  out.enter = { ok: e.ok, err: e.err || null, allow: e.allow || null };
  if (!e.ok) { e = await enter('08d0679d48b1'); out.enter2 = { ok: e.ok, err: e.err || null }; }
  if (e.ok) {
    out.tok = !!e.tok;
    const spin = async (bets) => kasPost('play', { tok: e.tok, game: 'rou', bets });
    out.red = await spin([{ c: 'red', a: 100 }]);
    out.num17 = await spin([{ c: '17', a: 100 }]);
    out.dozen = await spin([{ c: 'd2', a: 100 }]);
    for (const k of ['red', 'num17', 'dozen']) { const x = out[k]; out[k] = { ok: x.ok, err: x.err || null, take: x.take, pay: x.pay, num: x.num, res: x.res, allow: x.allow }; }
  }
  return out;
});
console.log(JSON.stringify(r, null, 1));
await browser.close();
