// Imperiet-grind for eget kort (Sæther): full stakk bot.js+extra.js, Vålerenga/Glenn-maskinen,
// alt på figurens egen formue – ingen tribute, ingen kasino, ingen forfalskning.
//   LG_CARD=... node imperiet-grind.mjs [minutter]
// Stopper på LG_STOP-fil, CONFLICT-dialog (rc 5) eller tiden.
import puppeteer from 'puppeteer-core';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const CODE = (process.env.LG_CARD || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const PROFILE = process.env.LG_PROFILE || `/home/rune/.local/share/lopegutten-bot/card-${CODE}`;
const STAMP = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');
const LOGF = process.env.LG_LOG || `/tmp/lg/imp-${STAMP}.log`;
const STOPF = process.env.LG_STOP || '/home/rune/.local/share/lopegutten-bot/onkel/IMP-STOP';
const minutes = Number(process.argv[2] || 600);
const say = (...a) => { const line = new Date().toISOString().slice(11, 19) + ' ' + a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); process.stdout.write(line + '\n'); appendFileSync(LOGF, line + '\n') };
import { appendFileSync } from 'node:fs';
console.log = say;
const sleep = ms => new Promise(r => setTimeout(r, ms));
if (!CODE) throw new Error('LG_CARD er tom');

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/chromium', headless: true, userDataDir: PROFILE, protocolTimeout: 600000,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
});
const page = (await browser.pages())[0] || await browser.newPage();
page.setDefaultTimeout(60000);
const seenErr = new Map();
page.on('pageerror', err => { const k = String(err).slice(0, 300); if (Date.now() - (seenErr.get(k) || 0) > 600000) { seenErr.set(k, Date.now()); say('PAGEERR', k) } });
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof restoreDialog === 'function' && typeof store !== 'undefined' && typeof kbList === 'function' && typeof impResume === 'function', { timeout: 120000 });
await sleep(3000);
for (let n = 0; n < 6; n++) {
  const conf = await page.evaluate(() => { const v = document.querySelector('#veil'); return !!(v && !v.hidden && /TO SPILL|TWO GAMES/i.test(document.querySelector('#slip')?.innerText || '')) });
  if (conf) { say('CONFLICT – stopper uten å velge'); await browser.close(); process.exit(5) }
  const c = await page.evaluate(() => { const v = document.querySelector('#veil'); if (!v || v.hidden) return null; const b = [...document.querySelectorAll('#slip footer button')].filter(b => !b.disabled); const x = b.find(b => /SENERE|LUKK|OK|FORTSETT/i.test(b.innerText)) || b[0]; if (x) { x.click(); return x.innerText } return 'none' });
  if (!c) break; await sleep(1000);
}

const tab = {
  evaluate: (fn, arg) => page.evaluate(fn, arg),
  select: (sel, value) => page.select(sel, value),
  fill: async sel => { await page.$eval(sel, el => { el.value = ''; el.dispatchEvent(new Event('input', { bubbles: true })) }) },
  type: (sel, text) => page.type(sel, text, { delay: 15 }),
};
globalThis.browser = { tab: () => tab };
globalThis.print = (...a) => say(...a);
globalThis.tab = tab;
globalThis.EX_SAY = s => say('EX', s);
for (const f of ['bot.js', 'bergen.js', 'tromso.js', 'extra.js']) (0, eval)(readFileSync(join(ROOT, f), 'utf8'));
// speedrun.js kun for ruletten (srGamble): handels-overrides settes tilbake med én gang
{ const keep = {}; for (const k of ['buyDialogAct', 'handle', 'mainAction', 'muleAct', 'route', 'sellAct']) keep[k] = globalThis[k];
  (0, eval)(readFileSync(join(ROOT, 'speedrun.js'), 'utf8'));
  globalThis.BOT_SR_GAMBLE = globalThis.srGamble; Object.assign(globalThis, keep) }
globalThis.EX_CFG.deposit = 'afterVif'; globalThis.EX_CFG.pump = true; globalThis.EX_CFG.vifLastDay = 1e9; globalThis.EX_CFG.olPath = 'money';
globalThis.COAST = false; globalThis.LATE_TRADE = true; globalThis.TRIBUTE = false; globalThis.BG_IMP = true; globalThis.TR = true;

// inn i Imperiet-spillet
let inImp = false;
for (let k = 0; k < 20 && !inImp; k++) {
  const r = await page.evaluate(() => {
    if (!$('#title').hidden) {
      const d = document.querySelector('#veil');
      if (d && !d.hidden) { const b = [...document.querySelectorAll('#slip footer button')].filter(b => !b.disabled); const x = b.find(b => /FORTSETT|OK|SENERE|LUKK/i.test(b.innerText)) || b[0]; if (x) { x.click(); return 'dialog' } }
      if (typeof impResume === 'function' && impSaved()) { impResume(); return 'imp' }
      if (typeof resumeGame === 'function' && loadSave()) { resumeGame(); return 'save' }
      return 'wait';
    }
    if (typeof S !== 'undefined' && S && S.imp && !S.over) return 'in';
    if (impSaved()) { impResume(); return 'imp' }
    return 'noimp';
  });
  if (r === 'in') { inImp = true; break }
  if (r === 'noimp') { say('INGET IMPERIET-SPILL'); await browser.close(); process.exit(2) }
  await sleep(1500);
}
if (!inImp) { say('kom ikke i Imperiet'); await browser.close(); process.exit(2) }

const id = await page.evaluate(() => ({ nick: S.dyn && S.dyn.nick, t: S.dyn && S.dyn.t, day: S.day, rank: S.rankIdx, money: Math.round(S.money), swiss: S.swiss ? Math.round(S.swiss.bal || 0) : 0, vif: !!(S.vif && S.vif.own), bet: !!(S.ulk && S.ulk.bet) }));
say('IDENTITET', id);
const fame = () => page.evaluate(async () => { try { const t = await fameTop(true); return { mine: t.mine && { nick: t.mine.nick, t: t.mine.t, rank: t.mine.rank, score: t.mine.score }, top: t.top && t.top[0] && { nick: t.top[0].nick, score: t.top[0].score } } } catch (e) { return null } });
say('FAME VED START', await fame());

const t0 = Date.now(), stopAt = t0 + minutes * 60000;
async function reattach() {
  try { const old = page; page = await browser.newPage(); try { await old.close() } catch (_) {} } catch (_) { page = await browser.newPage() }
  page.setDefaultTimeout(60000);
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
    if (r === 'in') return true;
    await sleep(1800);
  }
  return false;
}
while (Date.now() < stopAt) {
  if (existsSync(STOPF)) { say('STOP-fil'); break }
  const conf = await page.evaluate(() => { const v = document.querySelector('#veil'); return !!(v && !v.hidden && /TO SPILL|TWO GAMES/i.test(document.querySelector('#slip')?.innerText || '')) });
  if (conf) { say('CONFLICT – stopper'); break }
  const r = await globalThis.run(300, null).catch(e => ({ stop: 'err', msg: String(e).slice(0, 100) }));
  try { await page.evaluate(async () => { try { if (S && !S.over) { saveGame(); await skyPush('saveI') } } catch (e) {} }) } catch (e) { say('ramme-feil: ' + String(e.message || e).slice(0, 60) + ' — re-attach'); if (!(await reattach())) break; continue; }
  let s; try { s = await page.evaluate(() => ({ day: S.day, date: dayDate(S.day).toISOString().slice(0, 10), rank: S.rankIdx, money: Math.round(S.money) })) } catch (e) { say('ramme-feil lesing — re-attach'); if (!(await reattach())) break; continue }
  say('TICK', { why: r.stop, min: Math.round((Date.now() - t0) / 60000), ...s, fame: await fame() });
  if (r.stop === 'decide' || r.stop === 'stuck') { say('DECIDE', r.inf && r.inf.title); const h = await globalThis.handle(r.inf).catch(() => null); if (!h) { await globalThis.closeAll(); await sleep(60000) } }
}
await page.evaluate(async () => { try { if (S && !S.over) { saveGame(); await skyPush('saveI'); await skyPush('prof') } } catch (e) {} });
say('SLUTT', { min: Math.round((Date.now() - t0) / 60000), fame: await fame() });
await browser.close();
