import puppeteer from 'puppeteer-core';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: process.env.HOME + '/.dev-browser/v1/browsers/guest1/profile-headless', protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof store !== 'undefined' && typeof kasPost === 'function', { timeout: 120000 });
await sleep(3000);
const out = await page.evaluate(async () => {
  const dig = d => d && d.S ? { day: d.S.day, over: d.S.over, imp: !!d.S.imp, money: Math.round(d.S.money || 0), nick: d.S.nick || null, fam: d.S.dyn && d.S.dyn.fam, gid: d.S.gid || null } : null;
  let cloud = 'skip';
  try { await skyPull('card'); cloud = 'ok' } catch (e) { cloud = String(e).slice(0, 80) }
  return { player: store.get('player', ''), card: store.get('cardCode', ''), save: dig(store.get('save', null)), saveI: dig(store.get('saveI', null)), cloud };
});
console.log(JSON.stringify(out, null, 1));
await browser.close();
