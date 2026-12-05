// Makt-run på Onkel-Akan-kortet (Sæther-slekta). Full stakk: bot.js + bergen.js + tromso.js + extra.js.
// Ingen rulett, ingen kasino, ingen forfalskning – bare spillets egne knapper.
//   node makt.mjs [minutter] [auto|resume|fresh]
// auto: fortsetter lagret Sæther-spill hvis det er resumébart (ikke over, ikke Imperiet), ellers ny figur.
// Hvert forsøk: ny figur LG_PREFIX<n> i LG_FAM når det forrige er over/dødt. rc: 0 ok, 4 avgjør-stop, 5 konflikt.
import puppeteer from 'puppeteer-core';
import { appendFileSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const CODE = (process.env.LG_CARD || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const PROFILE = process.env.LG_PROFILE || `/home/rune/.local/share/lopegutten-bot/card-${CODE}`;
const FAM = process.env.LG_FAM || 'Sæther';
const PREFIX = process.env.LG_PREFIX || 'NOV';
const STAMP = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');
const LOGF = process.env.LG_LOG || `/tmp/lg/makt-${STAMP}.log`;
const ATTEMPTS = process.env.LG_ATTEMPTS || `/tmp/lg/makt-attempts.jsonl`;
const minutes = Number(process.argv[2] || 240);
let mode = process.argv[3] || 'auto';
// abort-terskler: [wallMinutter, minNettoformue] – bak skjema → abort og neste figur
const MILESTONES = JSON.parse(process.env.LG_MILESTONES || '[[50,6e7],[130,4e8],[360,1.5e9]]');
const say = (...a) => {
  const line = new Date().toISOString().slice(11, 19) + ' ' + a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ');
  process.stdout.write(line + '\n'); appendFileSync(LOGF, line + '\n');
};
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
await page.waitForFunction(() => typeof restoreDialog === 'function' && typeof store !== 'undefined' && typeof kbList === 'function', { timeout: 120000 });
await sleep(3000);
const linked = await page.evaluate(() => !!store.get('cardCode', ''));
if (!linked) { await browser.close(); throw new Error('profilen er ikke koblet til et spillerkort') }
for (let n = 0; n < 6; n++) {
  // «TO SPILL, ÉN SPILLER»: aldri velge – bare stoppe
  const conf = await page.evaluate(() => { const v = document.querySelector('#veil'); return !!(v && !v.hidden && /TO SPILL|TWO GAMES/i.test(document.querySelector('#slip')?.innerText || '')) });
  if (conf) { say('CONFLICT – stopper uten å velge'); await browser.close(); process.exit(5) }
  const c = await page.evaluate(() => { const v = document.querySelector('#veil'); if (!v || v.hidden) return null; const b = [...document.querySelectorAll('#slip footer button')].filter(b => !b.disabled); const x = b.find(b => /SENERE|LUKK|OK|FORTSETT/i.test(b.innerText)) || b[0]; if (x) { x.click(); return x.innerText } return 'none' });
  if (!c) break; await sleep(1000);
}

const tab = {
  evaluate: (fn, arg) => page.evaluate(fn, arg),
  select: (sel, value) => page.select(sel, value),
  fill: async (sel) => { await page.$eval(sel, el => { el.value = ''; el.dispatchEvent(new Event('input', { bubbles: true })) }) },
  type: (sel, text) => page.type(sel, text, { delay: 15 }),
};
globalThis.browser = { tab: () => tab };
globalThis.print = (...a) => say(...a);
globalThis.tab = tab;
globalThis.EX_SAY = s => say('EX', s);
for (const f of ['bot.js', 'bergen.js', 'tromso.js', 'extra.js']) (0, eval)(readFileSync(join(ROOT, f), 'utf8'));
// samme oppsett som Onkel-boten (lopegutten.user.tpl.js)
globalThis.EX_CFG.deposit = 'afterVif'; globalThis.EX_CFG.olPath = 'money';
globalThis.COAST = false; globalThis.LATE_TRADE = true; globalThis.TRIBUTE = false; globalThis.BG_IMP = true; globalThis.TR = true;

const snap = () => page.evaluate(() => S ? {
  nick: (S.dyn && S.dyn.nick) || S.name || null, fam: S.dyn && S.dyn.fam, day: S.day, date: dayDate(S.day).toISOString().slice(0, 10),
  rank: S.rankIdx, money: Math.round(S.money), swiss: S.swiss ? Math.round(S.swiss.bal || 0) : 0, heat: Math.round(S.heat || 0),
  imp: !!S.imp, over: !!S.over, gfDay: S.gfDay ?? null, vif: !!(S.vif && S.vif.own), makt: Math.round(makt()),
  dist: Object.keys(S.dist || {}).length, slag: typeof slag === 'function' ? slag() : null,
} : null);
const fame = () => page.evaluate(async () => { try { const t = await fameTop(true); return { mine: t.mine && { nick: t.mine.nick, rank: t.mine.rank, score: t.mine.score }, top: t.top && t.top[0] && { nick: t.top[0].nick, score: t.top[0].score } } } catch (e) { return null } });

async function startNew() {
  const pick = await page.evaluate((fam) => {
    const d = dynStore(), f = d.fams && d.fams[fam];
    const used = f ? Object.values(f.b).map(b => b.f) : [];
    let free = 0; for (let i = 1; i <= 10; i++) if (!used.includes(i)) { free = i; break }
    return { free, branches: used.length, fams: Object.keys(d.fams || {}) };
  }, FAM);
  say('FAM', pick);
  const n = existsSync(ATTEMPTS) ? readFileSync(ATTEMPTS, 'utf8').split('\n').filter(Boolean).length + 1 : 1;
  const nick = PREFIX + n;
  const started = await globalThis.startFig(nick, pick.free || 10, FAM);
  say('STARTED', { nick, ...started });
  if (!started || !started.dyn || (started.famSet !== 'plain' && started.dyn.nick !== nick)) throw new Error('nytt spill startet ikke');
  return nick;
}

async function drive(stopAt, nick) {
  let decideN = 0;
  while (Date.now() < stopAt) {
    const st = await snap();
    if (!st) return { why: 'nogame' };
    const wall = Math.round((Date.now() - T0) / 60000);
    if (st.over) {
      const f = await fame();
      say('OVER', { ...st, fame: f });
      return { why: 'over', ...st, fame: f };
    }
    const ms = Math.min(stopAt - Date.now(), 4 * 60000);
    const r = await globalThis.run(300, null);
    await page.evaluate(() => { try { if (S && !S.over) saveGame() } catch (e) {} });
    if (r.stop === 'decide' || r.stop === 'stuck') {
      decideN++;
      const inf = r.inf ? { title: r.inf.title, btns: r.inf.btns && r.inf.btns.map(b => b.t) } : null;
      say('DECIDE', { n: decideN, wall, ...st, inf });
      if (decideN <= 4) { await globalThis.closeAll(); await sleep(60000); continue }
      return { why: r.stop, wall, ...st };
    }
    const f = await fame();
    say('TICK', { why: r.stop, wall, ...st, fame: f });
    // milepæler: bak skjema → abort
    const bad = MILESTONES.find(([wmin, nwMin]) => wall > wmin && (st.money + st.swiss) < nwMin);
    if (bad && !st.vif) return { why: 'behind', wall, ...st, at: bad };
  }
  return { why: 'time', ...(await snap()) };
}

let T0 = Date.now();
let stopAt = T0 + minutes * 60000;
let ended = null;

if (mode === 'auto' || mode === 'resume') {
  const s = await page.evaluate((fam) => {
    const d = store.get('save', null), Sx = d && d.S;
    return Sx && !Sx.over && !Sx.imp && ((Sx.dyn && Sx.dyn.fam) === fam) ? { ok: true, nick: Sx.dyn && Sx.dyn.nick, day: Sx.day } : { ok: false, why: Sx ? { over: Sx.over, imp: Sx.imp, fam: Sx.dyn && Sx.dyn.fam, day: Sx.day } : 'empty' };
  }, FAM);
  say('RESUME?', s);
  if (s.ok) {
    const t0 = await page.evaluate(() => !document.querySelector('#title').hidden);
    if (t0) { await page.evaluate(() => resumeGame()); await sleep(3000) }
    // prøv opp til 10 ganger å komme i spillet – og IKKE fall gjennom til ny figur på en resumébar lagring
    let inGame = false;
    for (let k = 0; k < 10 && !inGame; k++) {
      inGame = await page.evaluate(() => typeof S !== 'undefined' && S && !S.over && !S.imp && document.querySelector('#title').hidden);
      if (!inGame) {
        await page.evaluate(() => { const v = document.querySelector('#veil'); if (v && !v.hidden) { const b = [...document.querySelectorAll('#slip footer button')].filter(b => !b.disabled); const x = b.find(b => /FORTSETT|SENERE|LUKK|OK/i.test(b.innerText)) || b.find(b => b.classList.contains('primary')) || b[0]; if (x) x.click() } });
        await sleep(2500);
      }
    }
    if (!inGame) { say('RESUME FAILED – beholder lagringen, starter IKKE ny figur'); appendFileSync(ATTEMPTS, JSON.stringify({ t: Date.now(), mode, resumeFailed: true, save: s }) + '\n'); await browser.close(); process.exit(8) }
    say(mode === 'resume' ? 'RESUMER' : 'AUTO-RESUME', { nick: s.nick, day: s.day });
    T0 = Date.now(); ended = await drive(stopAt, s.nick);
  } else mode = 'fresh';
}
if (!ended && mode === 'fresh') {
  await startNew(); T0 = Date.now(); ended = await drive(stopAt, PREFIX);
}
const fin = await snap();
const rec = { t: Date.now(), mode, nick: fin && fin.nick, ...ended, end: fin };
appendFileSync(ATTEMPTS, JSON.stringify(rec) + '\n');
say('ATTEMPT END', rec);
say('SAVES', await page.evaluate(() => { const slot = s => { const d = store.get(s, null), Sx = d && d.S; return Sx ? { day: Sx.day, over: Sx.over, imp: Sx.imp, nick: Sx.dyn && Sx.dyn.nick } : null }; return { save: slot('save'), saveI: slot('saveI') } }));
await browser.close();
