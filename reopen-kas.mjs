// reopen-kas.mjs — eierens gjenåpning av slektskasinoet (Erfaringer-kommandoen):
// sett kasse over level-min og sync st:'open'. Kjør KUN når chrome-profilen er fri.
import puppeteer from 'puppeteer-core';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const CID = process.env.LG_CID || 'd95a2e719107';
const TARGET = Number(process.env.LG_TOP || 600e6);  // ønsket kasse etter sync (varians-sikker seed)
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: process.env.HOME + '/.local/share/lopegutten-bot/chrome', protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof store !== 'undefined' && typeof kasPost === 'function' && typeof resumeGame === 'function', { timeout: 120000 });
await sleep(3500);
// fortsett lagret (Rotta, normal-spillet — kasSync krever !S.imp)
const inGame = () => page.evaluate(() => !!(typeof S !== 'undefined' && S && !S.over && !S.wk && !document.querySelector('#game').hidden));
for (let k = 0; k < 12 && !await inGame(); k++) {
  const h = await page.evaluate(() => { if (document.querySelector('#title').hidden) return 'wait'; if (loadSave()) { resumeGame(); return 'save' } return 'none' });
  if (h === 'none') { console.log('ingen save — avslutter'); break }
  await sleep(3000);
}
if (!await inGame()) { console.log('IKKE i spill'); await browser.close(); process.exit(1) }
const fig = await page.evaluate(() => ({ nick: (S.dyn && S.dyn.nick) || null, fam: (S.dyn && S.dyn.fam) || null, imp: !!S.imp }));
console.log('i spill:', JSON.stringify(fig));
const r = await page.evaluate(async ([cid, target]) => {
  const me = (S.dyn && S.dyn.fam) || '';
  const L0 = await kasPost('list');
  const cur = L0.ok ? (L0.list.find(x => x.id === cid)?.kasse ?? 0) : 0;
  const delta = Math.max(0, Math.round(target - cur));
  if (delta <= 0 && L0.ok) return { skip: 'allerede nok', kasse: cur, row: null, fam: me };
  const K = S.kas || (S.kas = {});
  K.ks = 0;               // Erfaringer-kommandoen: nullstill base slik at delta setter kasse
  K.kasse = cur + delta;
  const pay = { name: 'STATSKASSA', lvl: 5, st: 'open', delta, base: 0, slots: 1, rep: K.rep || 0 };
  const r = await kasPost('sync', pay);
  const L = await kasPost('list');
  const row = L.ok ? L.list.find(x => x.id === cid) : null;
  return { syncErr: r.ok ? null : r.err, delta, row: row ? { kasse: row.kasse ?? (row.st && row.st.kasse), turn: row.turn, st: row.st || null } : null, fam: me };
}, [CID, TARGET]);
console.log(JSON.stringify(r, null, 1));
await browser.close();
