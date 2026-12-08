// probe-uk2.mjs — start Ukens Oslo-run og dump starttilstand
import puppeteer from 'puppeteer-core';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: '/tmp/uk-probe', protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.setUserAgent('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131 Safari/537.36');
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof store !== 'undefined' && typeof ukWindow === 'function', { timeout: 120000 });
await sleep(4000);
console.log(await page.evaluate(() => { try { ukWindow(); return 'vindu åpnet' } catch (e) { return 'ukWindow-feil: ' + e.message } }));
await sleep(2500);
const r = await page.evaluate(() => {
  const btn = [...document.querySelectorAll('button')].find(b => b.offsetParent && /SPILL UKENS OSLO/i.test(b.textContent));
  if (!btn) return { feil: 'fant ikke spill-knapp' };
  btn.click();
  return 'klikket Spill Ukens Oslo';
});
console.log(r);
await sleep(6000);
const st = await page.evaluate(() => {
  const ing = !(document.querySelector('#game')?.hidden ?? true);
  if (!ing) return { feil: 'ikke i spill', d: (document.querySelector('#slip')?.innerText || '').slice(0, 300) };
  const pr = G ? Object.keys(G).slice(0, 10).map(k => k + '=' + (S.pr?.[k] ?? '?')) : null;
  return {
    inGame: ing, money: S.money, day: S.day, dato: S.dayStr || (S.date || null),
    gjeld: typeof debt === 'function' ? debt() : S.loan || null, by: S.city || S.dist || null, dist: S.dist,
    wk: { wkNo: S.wkNo, wkVri: S.wkVri, ukTries: S.ukTries },
    pris: pr, varer: Object.keys(G || {}).slice(0, 24),
    helse: S.hp ?? null, varme: S.heat ?? null, sus: S.sus ?? null,
    dod: S.over ?? null, makt: typeof makt === 'function' ? makt() : null
  };
});
console.log('START:', JSON.stringify(st, null, 1));
// Sjekk lagre-felt og om dagslengde-innstillinger finnes
const ekstra = await page.evaluate(() => ({
  lagre: typeof store.get === 'function' ? Object.keys(store.get('saveW') ? JSON.parse(store.get('saveW')) : {}).slice(0, 30) : null,
  dagLengde: typeof DAY_MS !== 'undefined' ? DAY_MS : (typeof CFG !== 'undefined' && CFG.dayMs) || null
}));
console.log('EKSTRA:', JSON.stringify(ekstra));
await browser.close();
