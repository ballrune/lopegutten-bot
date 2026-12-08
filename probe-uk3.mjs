// probe-uk3.mjs — start ukens oslo via ukStart() og dump starttilstand
import puppeteer from 'puppeteer-core';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: '/tmp/uk-probe', protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.setUserAgent('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131 Safari/537.36');
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof store !== 'undefined' && typeof ukStart === 'function', { timeout: 120000 });
await sleep(4000);
const r = await page.evaluate(async () => {
  try { await ukStart(); return 'ukStart kjørt' } catch (e) { return 'feil: ' + e.message }
});
console.log(r);
await sleep(8000);
const st = await page.evaluate(() => {
  const ing = !!S && !(document.querySelector('#game')?.hidden ?? true);
  if (!ing) return { feil: 'ikke i spill', tekst: (document.querySelector('#slip')?.innerText || '').slice(0, 200) };
  return {
    money: S.money, day: S.day, dato: S.dayStr || null, gjeld: typeof debt === 'function' ? debt() : null,
    dist: S.dist, wkNo: S.wkNo, wkVri: S.wkVri, ukTries: S.ukTries,
    pris: S.pr ? Object.entries(S.pr).slice(0, 12).map(([k, v]) => k + ':' + v).join(' ') : null,
    varer: typeof G === 'object' ? Object.keys(G).join(',') : null,
    makt: typeof makt === 'function' ? makt() : null, over: S.over ?? null
  };
});
console.log('START:', JSON.stringify(st, null, 1));
await browser.close();
