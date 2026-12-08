import puppeteer from 'puppeteer-core';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const cards = ['card-T5AYWMBLDU55','card-LSZHA4EH9HAA','card-JC3C6GLPKCQC','card-2U3E7JVCS6B7','card-3XPBC2W9TJDM','card-5UQW4DK5Y5UC','card-DCLFJV5332XS','card-LRJTUF4NWTQ5','card-RLD83ALRGYSY','card-ALSK4Q8UWW9N','card-T5AYWMBLDU55'];
const D = '/home/rune/.local/share/lopegutten-bot/';
for (const p of [...new Set(cards)]) {
  try {
    const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: D + p, protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
    const page = (await browser.pages())[0] || await browser.newPage();
    await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.waitForFunction(() => typeof store !== 'undefined', { timeout: 120000 });
    await sleep(5000);
    const r = await page.evaluate(() => {
      const slot = s => { const d = store.get(s, null), Sx = d && d.S; return Sx ? { day: Sx.day, rank: Sx.rankIdx, nick: Sx.dyn?.nick, fam: Sx.dyn?.fam, money: Math.round(Sx.money || 0), swiss: Sx.swiss ? Math.round(Sx.swiss.bal || 0) : 0, imp: !!Sx.imp, over: !!Sx.over, gf: Sx.gfDay ?? null, dist: Sx.dist ? Object.keys(Sx.dist).length : 0, distAll: Sx.dist ? JSON.stringify(Sx.dist).slice(0, 200) : '-' } : null };
      const code = store.get('cardCode', '');
      return { code: code.slice(0, 4) + '…', save: slot('save'), saveI: slot('saveI'), saveW: slot('saveW'), fams: (() => { try { return Object.entries((store.get('dyn', {}) || {}).fams || {}).map(([k, v]) => k + ':' + Object.keys(v.b || {}).length).join(' ') } catch (_) { return '?' } })() };
    });
    console.log(p.replace('card-', '') + ' :: ' + JSON.stringify(r));
    await browser.close();
  } catch (e) { console.log(p.replace('card-', '') + ' :: FEIL ' + String(e).slice(0, 60)) }
}
