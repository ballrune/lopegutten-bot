import puppeteer from 'puppeteer-core';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: process.env.HOME + (process.env.LG_PROFILE || ""), protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof store !== 'undefined', { timeout: 120000 });
await sleep(3000);
await page.evaluate(() => ukWindow('forceOn'));
await sleep(3000);
await page.evaluate(() => { const b = [...document.querySelectorAll('#slip button')].find(b => /SPILL UKENS OSLO/i.test(b.innerText) && !b.disabled); if (b) b.click() });
for (let i = 1; i <= 4; i++) {
  await sleep(2500);
  const r = await page.evaluate(() => ({ veil: !document.querySelector('#veil').hidden, inGame: typeof S !== 'undefined' && !!S, day: typeof S !== 'undefined' && S ? S.day : null, wk: typeof S !== 'undefined' && S ? !!S.wk : null, t: document.querySelector('#slip h3')?.textContent?.trim()?.slice(0,30), btns: [...document.querySelectorAll('#slip button')].filter(b => b.offsetParent).map(b => b.innerText.trim().slice(0,18)) }));
  console.log('t+' + (i*2.5) + 's:', JSON.stringify(r).slice(0, 400));
}
await browser.close();
