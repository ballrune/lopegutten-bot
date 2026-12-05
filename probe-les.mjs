// Ren lasting: vent på at sky-synken leverer lagringene, så les. Klikker ingenting.
import puppeteer from 'puppeteer-core';
const PROFILE = process.env.LG_PROFILE || (process.env.LG_PROFILE || "");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: PROFILE, protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof store !== 'undefined', { timeout: 120000 });
await sleep(15000);
const r = await page.evaluate(() => {
  const slot = s => { const d = store.get(s, null), Sx = d && d.S; return Sx ? { day: Sx.day, rank: Sx.rankIdx, nick: Sx.dyn?.nick, fam: Sx.dyn?.fam, money: Math.round(Sx.money || 0), swiss: Sx.swiss ? Math.round(Sx.swiss.bal || 0) : 0, imp: !!Sx.imp, over: !!Sx.over, gfDay: Sx.gfDay ?? null } : null };
  let fams = {}; try { fams = Object.fromEntries(Object.entries((store.get('dyn', {}) || {}).fams || {}).map(([k, v]) => [k, Object.keys(v.b || {}).length])) } catch (_) {}
  return { cardCode: store.get('cardCode', ''), save: slot('save'), saveI: slot('saveI'), saveW: slot('saveW'), fams, ach: store.get('ach', null) ? Object.keys(store.get('ach', null)).length : null };
});
console.log(JSON.stringify(r, null, 1));
await browser.close();
