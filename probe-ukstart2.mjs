import puppeteer from 'puppeteer-core';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PROFILE = process.env.LG_PROFILE;
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: PROFILE, protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
page.on('dialog', d => { try { console.log('DIALOG: ' + (d.message() || '').slice(0, 90)); d.accept() } catch (_) {} });
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof store !== 'undefined', { timeout: 120000 });
await sleep(3000);
try { await page.evaluate(() => ukWindow('forceOn')) } catch (e) { console.log('ukWindow kastet: ' + String(e && e.message || e).slice(0, 80)) }
await sleep(3500);
const pre = await page.evaluate(() => { const s = document.querySelector('#slip');
  return { veil: !document.querySelector('#veil').hidden, t: s?.querySelector('h3')?.textContent?.trim()?.slice(0,30),
    btns: s ? [...s.querySelectorAll('button')].filter(b => b.offsetParent).map(b => ({ t: (b.innerText || '').trim().slice(0, 26), dis: b.disabled, id: b.id || null })) : [] };
});
console.log('popup:', JSON.stringify(pre).slice(0, 500));
const b0 = pre.btns.find(b => /SPILL UKENS/i.test(b.t));
if (b0) {
  try { await page.evaluate(() => { const b = [...document.querySelectorAll('#slip button')].find(b => /SPILL UKENS/i.test(b.innerText) && !b.disabled); b.click() }) } catch (e) { console.log('klikk kastet: ' + String(e && e.message || e).slice(0, 80)) }
  for (let i = 1; i <= 5; i++) {
    await sleep(2000);
    const r = await page.evaluate(() => ({ inGame: typeof S !== 'undefined' && !!S, day: S ? S.day : null, wk: S ? !!S.wk : null, veil: !document.querySelector('#veil').hidden,
      t: document.querySelector('#slip h3')?.textContent?.trim()?.slice(0, 26), btns: [...document.querySelectorAll('#slip button')].filter(b => b.offsetParent).map(b => b.innerText.trim().slice(0, 16)) }));
    console.log('t+' + i * 2 + ':', JSON.stringify(r).slice(0, 420));
  }
}
await browser.close();
