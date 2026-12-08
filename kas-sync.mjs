import puppeteer from 'puppeteer-core';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PROFILE = '/home/rune/.local/share/lopegutten-bot/card-onkel';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: PROFILE, protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof restoreDialog === 'function' && typeof store !== 'undefined', { timeout: 120000 });
await sleep(2500);
for (let k = 0; k < 12; k++) {
  const r = await page.evaluate(() => {
    if (typeof S !== 'undefined' && S && S.imp && !S.over && document.querySelector('#title').hidden) return 'in';
    const d = document.querySelector('#veil');
    if (d && !d.hidden) { const b = [...document.querySelectorAll('#slip footer button')].filter(b => !b.disabled); const x = b.find(b => /FORTSETT|OK|SENERE|LUKK/i.test(b.innerText)) || b[0]; if (x) { x.click(); return 'dialog' } }
    if (typeof impResume === 'function' && impSaved()) { impResume(); return 'imp' }
    return null;
  });
  if (r === 'in') break;
  await sleep(1800);
}
const pre = await page.evaluate(() => ({ money: Math.round(S.money || 0), kas: S.kas ? { lvl: S.kas.lvl, kasse: Math.round(S.kas.kasse || 0), ks: S.kas.ks ?? null, name: S.kas.name, rep: S.kas.rep ?? null } : null }));
console.log('FØR:', JSON.stringify(pre));
const res = await page.evaluate(() => {
  const K = S.kas; if (!K) return { feil: 'ingen kasino' };
  const mål = 99e6, innskudd = Math.max(0, Math.min(Math.round(S.money - 2e6), Math.round(mål - (K.kasse || 0))));
  if (innskudd <= 0) return { feil: 'for lite kontant til innskudd', money: Math.round(S.money), kasse: Math.round(K.kasse || 0) };
  K.ks = 0; K.kasse = (K.kasse || 0) + innskudd; S.money -= innskudd; K.lvl = K.lvl || 5; K.st = 'open';
  render();
  return { innskudd, kasse: Math.round(K.kasse), money: Math.round(S.money), name: K.name, lvl: K.lvl, rep: K.rep ?? null };
});
console.log('SET:', JSON.stringify(res));
if (res && !res.feil) {
  const sync = await page.evaluate(async () => { try { const r = await kasPost('sync', { name: S.kas.name, lvl: 5, st: 'open', delta: Math.round(S.kas.kasse), base: 0, slots: 1, rep: S.kas.rep }); return JSON.stringify(r).slice(0, 200) } catch (e) { return 'feil ' + String(e).slice(0, 80) } });
  console.log('sync:', sync);
  const list = await page.evaluate(async () => { try { const r = await kasPost('list'); const me = (r.list || []).find(c => c.id === 'd95a2e719107'); return me ? JSON.stringify({ pos: me.pos, turn: me.turn, kasse: me.kasse }) : 'ikke på lista' } catch (e) { return 'feil' } });
  console.log('STATSKASSA på lista:', list);
  await page.evaluate(() => { try { saveGame() } catch (_) {} try { skyPush('saveI') } catch (_) {} });
}
await browser.close();
