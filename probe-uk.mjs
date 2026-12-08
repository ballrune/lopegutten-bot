// probe-uk.mjs — utforsk Ukens Oslo på en engangsprofil (ingen kort)
import puppeteer from 'puppeteer-core';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const P = '/tmp/uk-probe';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: P, protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.setUserAgent('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131 Safari/537.36');
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof store !== 'undefined' && typeof ukWindow === 'function', { timeout: 120000 });
await sleep(4000);
console.log('TITLE:', await page.evaluate(() => document.title.slice(0, 80)));
// Åpne Ukens Oslo-vinduet
console.log(await page.evaluate(() => { try { ukWindow(); return 'ukWindow kalt' } catch (e) { return 'feil: ' + e.message } }));
await sleep(2500);
const dlg = await page.evaluate(() => {
  const t = [...document.querySelectorAll('#slip, .dlg')].find(x => x.offsetParent);
  if (!t) return { tom: true, btns: [...document.querySelectorAll('button')].filter(b => b.offsetParent).slice(0, 20).map(b => (b.textContent || '').trim().slice(0, 40)) };
  return { tekst: (t.innerText || '').slice(0, 700), knapper: [...t.querySelectorAll('button')].filter(b => b.offsetParent).map(b => (b.textContent || '').trim().slice(0, 50)) };
});
console.log('UKVINDU:', JSON.stringify(dlg, null, 1));
await browser.close();
