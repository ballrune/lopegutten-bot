// Sjekk kortkoden i profilen (lesteading — klikker ingenting)
import puppeteer from 'puppeteer-core';
const PROFILE = process.env.LG_PROFILE || (process.env.LG_PROFILE || "");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: PROFILE, protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof store !== 'undefined', { timeout: 120000 });
await sleep(2500);
const r = await page.evaluate(() => ({
  cardCode: store.get('cardCode', ''),
  player: store.get('player', ''),
  hsName: store.get('hsName', ''),
  saveLocal: (() => { const d = store.get('save', null); return d && d.S ? { day: d.S.day, fam: d.S.dyn?.fam, money: Math.round(d.S.money) } : null })(),
  saveILocal: (() => { const d = store.get('saveI', null); return d && d.S ? { day: d.S.day } : null })(),
  dynLocal: store.get('dyn', null) ? Object.keys(store.get('dyn', null).fams || {}) : null,
  kasse: store.get('kasKasse', store.get('kas', null))
}));
console.log(JSON.stringify(r, null, 1));
await browser.close();
