import puppeteer from 'puppeteer-core';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PROFILE = process.env.LG_PROFILE;
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: PROFILE, protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
page.on('dialog', d => { console.log('DIALOG: ' + d.type() + ' — ' + (d.message() || '').slice(0, 100)); d.accept() });
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof store !== 'undefined', { timeout: 120000 });
await sleep(4000);
const info = await page.evaluate(() => ukInfo(true)).then(r => JSON.stringify(r).slice(0, 260)).catch(e => 'feil: ' + String(e).slice(0, 80));
console.log('ukInfo:', info);
await page.evaluate(() => ukWindow('forceOn'));
await sleep(3500);
const pre = await page.evaluate(() => { const s = document.querySelector('#slip');
  return { veil: !document.querySelector('#veil').hidden, t: s?.querySelector('h3')?.textContent?.trim()?.slice(0, 30),
    btns: s ? [...s.querySelectorAll('button')].filter(b => b.offsetParent).map(b => ({ t: (b.innerText || '').trim().slice(0, 24), dis: b.disabled })) : [] } }).catch(e => ({ feil: String(e).slice(0, 90) }));
console.log('popup:', JSON.stringify(pre).slice(0, 520));
const b = pre && pre.btns && pre.btns.find(x => /SPILL UKENS/i.test(x.t));
if (b && !b.dis) {
  await page.evaluate(() => { [...document.querySelectorAll('#slip button')].find(x => /SPILL UKENS/i.test(x.innerText) && !x.disabled).click() });
  for (let i = 1; i <= 4; i++) {
    await sleep(2200);
    const r = await page.evaluate(() => ({ inGame: typeof S !== 'undefined' && !!S, day: S ? S.day : null, wk: S ? !!S.wk : null, veil: !document.querySelector('#veil').hidden, t: document.querySelector('#slip h3')?.textContent?.trim()?.slice(0, 25) })).catch(e => ({ feil: 1 }));
    console.log('t+' + i * 2.2 + ':', JSON.stringify(r).slice(0, 260));
  }
} else console.log('ingen SPILL UKENS-knapp eller modal mangler');
await browser.close();
