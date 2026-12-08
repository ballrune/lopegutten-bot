import puppeteer from 'puppeteer-core';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const D = '/home/rune/.local/share/lopegutten-bot';
const CODE = process.env.LG_CARD, PROFILE = process.env.LG_PROFILE;
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: PROFILE, protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof restoreDialog === 'function' && typeof store !== 'undefined', { timeout: 120000 });
await sleep(2500);
if (await page.evaluate(c => store.get('cardCode', '') !== c, CODE)) {
  await page.evaluate(c => { restoreDialog(c); return 0 }, CODE);
  await page.waitForSelector('#kIn').catch(() => {});
  for (let i = 0; i < 10 && await page.evaluate(c => store.get('cardCode', '') !== c, CODE); i++) {
    await page.evaluate(() => { const go = document.querySelector('#kGo'); if (go && !go.disabled) go.click() });
    await sleep(1500);
  }
}
const linked = await page.evaluate(c => store.get('cardCode', '') === c, CODE);
console.log('linket:', linked, await page.evaluate(() => ({ nick: store.get('player', ''), name: store.get('hsName', '') })));
await browser.close();
