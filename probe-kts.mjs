// Probe: åpne KTS-kortet og dump modalens knapper.
import puppeteer from 'puppeteer-core';
const PROFILE = process.env.LG_PROFILE || (process.env.LG_PROFILE || "");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: PROFILE, protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof restoreDialog === 'function' && typeof store !== 'undefined', { timeout: 120000 });
await sleep(2500);
await page.evaluate(() => { if (typeof resumeGame === 'function') resumeGame() });
await sleep(3000);
const sv = await page.evaluate(() => { const d = store.get('save', null); return d && d.S ? { day: d.S.day, over: d.S.over, fam: d.S.dyn?.fam } : 'tom' });
console.log('lagring:', JSON.stringify(sv));
for (let k = 0; k < 12; k++) {
  const inGame = await page.evaluate(() => typeof S !== 'undefined' && S && !S.over && document.querySelector('#title').hidden);
  if (inGame) break;
  await page.evaluate(() => { const v = document.querySelector('#veil'); if (v && !v.hidden) { const b = [...document.querySelectorAll('#slip footer button')].filter(b => !b.disabled); const x = b.find(b => /FORTSETT|SENERE|LUKK|OK/i.test(b.innerText)) || b[0]; if (x) x.click() } });
  await sleep(2500);
}
await page.evaluate(() => { const c = document.querySelector('#ktsHere'); if (c) c.click() });
await sleep(2500);
const r = await page.evaluate(() => {
  const veil = document.querySelector('#veil');
  const s = document.querySelector('#slip');
  const all = [...document.querySelectorAll('button,[data-a],[data-c],[data-kts],.ktsbtn')].filter(b => b.offsetParent).slice(0, 25).map(b => ({ t: (b.innerText || '').trim().slice(0, 30), cls: (b.className || '').slice(0, 34), id: b.id || null, da: b.getAttribute('data-a') || b.getAttribute('data-c') || b.getAttribute('data-kts') || null }));
  return { veil: veil ? veil.hidden : 'no-veil', slipTitle: s ? (s.querySelector('h3')?.textContent?.trim() || '') : null, ktsHere: !!document.querySelector('#ktsHere'), all };
});
console.log(JSON.stringify(r, null, 1));
await browser.close();
