import puppeteer from 'puppeteer-core';
const PROFILE = process.env.HOME + '/.local/share/lopegutten-bot/card-gjest';
const NAME = process.argv[2] || 'Kas-Gjest';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: PROFILE, protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof store !== 'undefined' && typeof kEnsure === 'function' && typeof HS_API !== 'undefined' && !!HS_API, { timeout: 120000 });
const r = await page.evaluate(async (name) => {
  store.set('player', name);
  const code = await kEnsure();
  return { code: store.get('cardCode', ''), name: store.get('player', '') };
}, NAME);
console.log(JSON.stringify(r));
await browser.close();
