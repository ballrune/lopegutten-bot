import puppeteer from 'puppeteer-core';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const CODE = (process.env.LG_CODE || '').replace(/[^A-Z0-9]/gi, '').toUpperCase();
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: process.env.HOME + '/.local/share/lopegutten-bot/card-gjest', protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof store !== 'undefined' && typeof restoreDialog === 'function' && typeof kasPost === 'function', { timeout: 120000 });
await sleep(3000);
const before = await page.evaluate(() => store.get('cardCode', ''));
await page.evaluate((code) => { setTimeout(() => restoreDialog(code), 10) }, CODE);
await sleep(2500);
for (let k = 0; k < 4; k++) {
  const c = await page.evaluate(() => { const g = document.querySelector('#slip #kGo'); if (g && !g.disabled) { g.click(); return 'klikk' } return 'ingen' });
  if (c === 'ingen') break;
  await sleep(3500);
}
await sleep(4000);
const out = await page.evaluate(async () => {
  const L = await kasPost('list');
  const c = L.ok ? L.list.find(x => x.id === 'd95a2e719107') : null;
  const s = store.get('save', null);
  return {
    code: store.get('cardCode', ''), player: store.get('player', ''),
    save: s && s.S ? { day: s.S.day, over: s.S.over, money: Math.round(s.S.money || 0), nick: s.S.nick || null } : null,
    listErr: L.ok ? null : L.err,
    row: c ? { kasse: c.kasse ?? (c.st && c.st.kasse), turn: c.turn, st: c.st || null, open: c.open, me: !!c.me, name: c.name } : null
  };
});
console.log(JSON.stringify(out, null, 1));
await browser.close();
