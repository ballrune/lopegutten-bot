import puppeteer from 'puppeteer-core';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: process.env.HOME + '/.dev-browser/v1/browsers/../../.local/share/lopegutten-bot/card-gjest', protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof store !== 'undefined' && typeof kasPost === 'function', { timeout: 120000 });
await sleep(2500);
const out = await page.evaluate(async () => {
  const L = await kasPost('list');
  const c = L.ok ? L.list.find(x => x.id === 'd95a2e719107') : null;
  return { err: L.ok ? null : L.err, row: c || null, player: store.get('player', ''), code: store.get('cardCode', '') };
});
console.log(JSON.stringify(out, null, 1));
await browser.close();
