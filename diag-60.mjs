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
  const e = await kasPost('enter', { id: '08d0679d48b1', gid: S.gid || (S.gid = hsRand()), gday: (S.day || 0) + 300117 });
  if (!e.ok) return { enter: e.err };
  let wins = 0, spins = 0, payTot = 0, takeTot = 0, bet = 100, samples = [];
  for (let i = 0; i < 60; i++) {
    const x = await kasPost('play', { tok: e.tok, game: 'rou', bets: [{ c: 'red', a: bet }] });
    if (!x.ok) { samples.push({ i, err: x.err }); break }
    spins++; if (x.pay > 0) { wins++; payTot += x.pay } takeTot += x.take || 0;
    if (i < 4 || x.pay > 0) samples.push({ i, num: x.num, take: x.take, pay: x.pay });
    await new Promise(r => setTimeout(r, 700));
  }
  const slot = [];
  for (let i = 0; i < 5; i++) {
    const s = await kasPost('play', { tok: e.tok, game: 'slot', bets: [{ a: 1000 }] });
    slot.push(s.ok ? { pay: s.pay, res: (s.res || s.sym || JSON.stringify(s).slice(0, 120)) } : { err: s.err });
    await new Promise(r => setTimeout(r, 900));
  }
  return { spins, wins, payoutPct: payTot / Math.max(1, takeTot), samples: samples.slice(0, 10), slot };
});
console.log(JSON.stringify(r, null, 1).slice(0, 1600));
await browser.close();
