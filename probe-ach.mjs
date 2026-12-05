import puppeteer from 'puppeteer-core';
const PROFILE = process.env.LG_PROFILE;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: PROFILE, protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof store !== 'undefined', { timeout: 120000 });
await sleep(4000);
const r = await page.evaluate(() => {
  const ach = store.get('ach', {}) || {};
  const info = store.get('achInfo', {}) || {};
  return { n: Object.keys(ach).length, ids: Object.keys(ach), info };
});
console.log(JSON.stringify(r, null, 1));
await browser.close();
