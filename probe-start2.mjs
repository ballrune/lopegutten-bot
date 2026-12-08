import puppeteer from 'puppeteer-core';
const PROFILE = process.env.HOME + '/.local/share/lopegutten-bot/card-gjest';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: PROFILE, protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
page.on('pageerror', e => console.log('PAGEERROR:', String(e).slice(0, 100)));
page.on('framenavigated', f => console.log('NAVIGERT:', f.url().slice(0, 60)));
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof restoreDialog === 'function' && typeof store !== 'undefined', { timeout: 120000 });
await sleep(2500);
await page.type('#tName', 'Kas-Gjest');
await sleep(400);
await page.evaluate(() => document.querySelector('#tStart').click());
await sleep(6000);
const st = await page.evaluate(() => ({
  url: location.href.slice(0, 60), titleHidden: document.querySelector('#title')?.hidden,
  gameHidden: document.querySelector('#game')?.hidden, day: typeof S !== 'undefined' && S ? S.day : null,
  save: !!store.get('saveW', '') || !!store.get('save', ''), cardCode: (store.get('cardCode', '') || '').slice(0, 4) + '…'
}));
console.log('etter start:', JSON.stringify(st));
await browser.close();
