import puppeteer from 'puppeteer-core';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: process.env.HOME + '/.local/share/lopegutten-bot/chrome', protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof store !== 'undefined' && typeof kasPost === 'function', { timeout: 120000 });
await sleep(3500);
const out = await page.evaluate(async () => {
  const digKas = k => k ? { id: k.id || null, name: k.name || null, lvl: k.lvl, kasse: Math.round(k.kasse || 0), ks: Math.round(k.ks || 0), st: k.st || null, fam: k.fam || null } : null;
  const digS = d => d && d.S ? { nick: (d.S.dyn && d.S.dyn.nick) || S && S.name || null, fam: (d.S.dyn && d.S.dyn.fam) || null, day: d.S.day, over: d.S.over, imp: !!d.S.imp, kas: digKas(d.S.kas) } : null;
  let listErr = null, row = null;
  try { const L = await kasPost('list'); row = L.ok ? L.list.find(x => x.id === 'd95a2e719107') || null : null; if (!L.ok) listErr = L.err } catch (e) { listErr = String(e).slice(0, 60) }
  return {
    player: store.get('player', ''), code: store.get('cardCode', ''),
    kasFamMap: store.get('kasFam', {}),
    save: digS(store.get('save', null)),
    saveI: digS(store.get('saveI', null)),
    listErr, row: row ? { kasse: row.kasse ?? (row.st && row.st.kasse), turn: row.turn, st: row.st || null, name: row.name } : null
  };
});
console.log(JSON.stringify(out, null, 1));
await browser.close();
