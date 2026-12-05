// KTS: Kristiansand-kapittelet (4.12.2026): Havna → Markens gate → Dyreparken.
// Generisk driver: resumer normal-lagringen og klikker gjennom modaler, kamper (#fChoices)
// og KTS-handlinger. Spillets egne knapper — aldri «Gi opp», aldri kasino/lån.
//   LG_PROFILE=~/.local/share/lopegutten-bot/card-X node kts.mjs [minutter]
import puppeteer from 'puppeteer-core';
const PROFILE = process.env.LG_PROFILE || (process.env.LG_PROFILE || "");
const MIN = Number(process.argv[2] || 25);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const say = (...a) => process.stdout.write('[KTS] ' + a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ') + '\n');
const stopAt = Date.now() + MIN * 60000;

const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: PROFILE, protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
let page = (await browser.pages())[0] || await browser.newPage();
page.setDefaultTimeout(60000);
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof restoreDialog === 'function' && typeof store !== 'undefined', { timeout: 120000 });
await sleep(2500);

// link kortet hvis profilen ikke er linket (koden kommer via LG_CARD — aldri i git)
const CODE = (process.env.LG_CARD || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
if (CODE) {
  const linked = await page.evaluate(c => store.get('cardCode', '') === c, CODE);
  if (!linked) {
    await page.evaluate(c => { restoreDialog(c); return 0 }, CODE);
    await page.waitForSelector('#kIn').catch(() => {});
    for (let i = 0; i < 10 && await page.evaluate(c => store.get('cardCode', '') !== c, CODE); i++) {
      await page.evaluate(() => { const go = document.querySelector('#kGo'); if (go && !go.disabled) go.click() });
      await sleep(1500);
    }
    say('kort linket:', await page.evaluate(c => store.get('cardCode', '') === c, CODE));
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 120000 }).catch(() => {});
    await page.waitForFunction(() => typeof restoreDialog === 'function' && typeof store !== 'undefined', { timeout: 120000 });
    await sleep(5000);
  }
}

// resume normal-lagring (makt.mjs-mønster)
await page.evaluate(() => { if (typeof resumeGame === 'function') resumeGame() });
await sleep(3000);
let inGame = false;
for (let k = 0; k < 10 && !inGame; k++) {
  inGame = await page.evaluate(() => typeof S !== 'undefined' && S && !S.over && !S.imp && document.querySelector('#title').hidden);
  if (!inGame) {
    await page.evaluate(() => { const v = document.querySelector('#veil'); if (v && !v.hidden) { const b = [...document.querySelectorAll('#slip footer button')].filter(b => !b.disabled); const x = b.find(b => /FORTSETT|SENERE|LUKK|OK/i.test(b.innerText)) || b.find(b => b.classList.contains('primary')) || b[0]; if (x) x.click() } });
    await sleep(2500);
  }
}
if (!inGame) { say('RESUME FEILET — stopper, rører ikke lagringen'); await browser.close(); process.exit(8) }
say('i spill:', await page.evaluate(() => S ? { nick: S.dyn?.nick || S.name, day: S.day, rank: S.rankIdx, money: Math.round(S.money), heat: Math.round(S.heat || 0), kts: S.kts || null } : null));

// re-attach ved detached frame
async function reattach() {
  try { const old = page; page = await browser.newPage(); try { await old.close() } catch (_) {} } catch (_) { page = await browser.newPage() }
  page.setDefaultTimeout(60000);
  try { await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]) } catch (_) {}
  await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => typeof restoreDialog === 'function' && typeof store !== 'undefined', { timeout: 120000 });
  await sleep(2000);
  await page.evaluate(() => { if (typeof resumeGame === 'function') resumeGame() });
  await sleep(3000);
  say('re-attach ferdig');
}

while (Date.now() < stopAt) { try {
  const st = await page.evaluate(() => (typeof S !== 'undefined' && S) ? { day: S.day, money: Math.round(S.money), rank: S.rankIdx, heat: Math.round(S.heat || 0), over: S.over, imp: S.imp, kts: S.kts ? { arr: S.kts.arr, st: S.kts.st, on: S.kts.on, roy: { cool: S.kts.roy?.cool || 0 }, lev: S.kts.g?.lev, levN: S.kts.g?.levN } : null } : null);
  if (!st) { say('S borte — stopper'); break }
  if (st.over) { say('OVER dag ' + st.day); break }
  if (Date.now() >= stopAt) break;

  const veil = await page.evaluate(() => { const v = document.querySelector('#veil'); return v && !v.hidden });
  if (veil) {
    // 1) KTS-valg i landkartet (reise til Kristiansand)
    const ktsli = await page.evaluate(() => { const b = document.querySelector('.countrylist .ktsli, .countrylist button.ktsli'); if (b && b.offsetParent) { b.click(); return true } return false });
    if (ktsli) { say('→ KTS på kartet: valgt'); await sleep(900); continue }
    // 2) KTS-rutevelger (fly/bane/e18)
    const rt = await page.evaluate(() => { const b = [...document.querySelectorAll('.ktsrt')].find(b => b.offsetParent); if (b) { const v = b.dataset.v; b.click(); return v } return null });
    if (rt) { say('→ KTS-rute: ' + rt); await sleep(1500); continue }
    // 3) konfrontasjon: slåss ved ≥ 50 %, ellers stikk av
    const kf = await page.evaluate(() => { const s = document.querySelector('#slip'); const C = s.querySelector('#fChoices'); if (!C || C.hidden) return null;
      const pc = +((s.querySelector('.odds')?.innerText || '').match(/(\d+)\s*%/) || [])[1];
      const f = [...C.querySelectorAll('.choice')].find(b => b.dataset.c === 'fight');
      const y = [...C.querySelectorAll('.choice')].find(b => /yield|flee/i.test(b.dataset.c)) || [...C.querySelectorAll('.choice')].find(b => b !== f);
      const w = f && (isNaN(pc) || pc >= 50) ? f : y;
      if (!w) return null; w.click(); return (w.dataset.c || '?') + ' @' + (isNaN(pc) ? '?' : pc) + '%' });
    if (kf) { say('→ kamp: ' + kf); await sleep(1500); continue }
    // 4) kjøp-modal: avbryt (ingen handel under KTS)
    if (await page.evaluate(() => !!document.querySelector('#buyOk'))) { await page.evaluate(() => [...document.querySelectorAll('#slip footer button')].find(b => /avbryt/i.test(b.innerText))?.click()); say('→ kjøp avbrutt'); await sleep(1200); continue }
    // 5) selg: selg alt hvis etterspørsel
    const sold = await page.evaluate(() => { const all = document.querySelector('#sellAll'); const ok = document.querySelector('#sellOk');
      if (all && !all.disabled) { all.click(); return 'all' }
      if (ok && !ok.disabled) { ok.click(); return 'ok' }
      const c = [...document.querySelectorAll('#slip footer button')].find(b => /avbryt/i.test(b.innerText) && !b.disabled); if (c) { c.click(); return 'avbrutt' } return false });
    if (sold) { say('→ salg: ' + sold); await sleep(1500); continue }
    // 5) footer først: OK/VIDERE/SENERE/FORTSETT/LUKK — men aldri Gi opp
    const foot = await page.evaluate(() => { const b = [...document.querySelectorAll('#slip footer button')].filter(b => !b.disabled && b.offsetParent);
      const x = b.find(b => /^(OK|VIDERE|NESTE|FORTSETT|SENERE|JEG ER KLAR|TIL MÅNEDENS BESTE|SLÅSS|ANGREP|GÅ TIL ANGREP|START KAMPEN)$/i.test(b.innerText.trim()));
      if (x) { x.click(); return 'klikk: ' + x.innerText.trim().slice(0, 30) } return null });
    if (foot) { say('→ ' + foot); await sleep(1400); continue }
    // 5b) Havna/KTS-kjøp: MAKS-knapper, så KJØP (#ktsBuy)
    const ktsbuy = await page.evaluate(() => {
      if (!document.querySelector('#ktsBuy')) return null;
      let n = 0, cap = 0;
      [...document.querySelectorAll('#slip .body button.mx')].filter(b => b.offsetParent).forEach(b => { if (!b.disabled) { b.click(); n++ } else cap++ });
      if (n) return 'maks satt på ' + n + ' laster';
      if (cap) return 'tomt for i dag';
      return null });
    if (ktsbuy && !/tomt/.test(ktsbuy)) { say('→ havna: ' + ktsbuy); await sleep(900); continue }
    if (ktsbuy) { globalThis._havnaTom = 1; say('→ havna: ' + ktsbuy); await sleep(600); }
    // 6) KTS-handlinger i .body (data-a-knapper fra ktsActsRender), aldri lenke-knapper
    const ktsact = await page.evaluate(() => { const s = document.querySelector('#slip');
      const nav = /^(NORGESLISTA|HI-SCORE|TEKST-TV|PRESTASJONER|SPILLERKORT|GJENGEN|KARTET)$/i;
      const bad = /^\d+\s*%$|^✕$|^×$/;
      const f = [...s.querySelectorAll('[data-f="1"]')].filter(b => b.offsetParent && !b.disabled)[0]; if (f) { f.click(); return 'utfordrer Bedehusgjengen' }
      const on = s.querySelector('.fzc.on');
      if (on) { const tr = s.querySelector('.swp .swtrack') || s.querySelector('.swp'); if (tr) { tr.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); return 'sveip høyre: starter kampen' } }
      const kt = (s.querySelector('.body')?.innerText || '').toUpperCase();
      if (/KNYTTNEVENE|BEDEHU|GULLTANN|SJANSE/.test(kt)) { const bs = [...s.querySelectorAll('.body button')].filter(b => b.offsetParent && !b.disabled);
        const pref = b => /ALT DU HAR|ALT DU HAR/.test(b.innerText.toUpperCase()) ? 0 : /TORPEDO|HELIKOPTER/.test(b.innerText.toUpperCase()) ? 1 : /VÅPEN|VAAPEN/.test(b.innerText.toUpperCase()) ? 2 : /BARE DEG/.test(b.innerText.toUpperCase()) ? 9 : 5;
        const best = bs.sort((a, b) => pref(a) - pref(b))[0]; if (best) { best.click(); return 'kamp-valg: ' + (best.innerText || '').trim().slice(0, 30) } }
      const b = [...s.querySelectorAll('.body button,[data-a]')].filter(b => b.offsetParent && !b.disabled && !/gi opp/i.test(b.innerText || '') && !b.closest('footer') && !nav.test((b.innerText || '').trim()) && !bad.test((b.innerText || '').trim()))[0];
      if (b) { b.click(); return 'kts-handling: ' + (b.innerText || b.getAttribute('data-a') || '').trim().slice(0, 30) + ' | ' + (s.querySelector('.body')?.innerText || '').replace(/\s+/g, ' ').slice(0, 150) }
      return null });
    if (ktsact) { say('→ ' + ktsact); await sleep(1500); continue }
    // 7) generisk: klikk fremste synlige knapp (aldri Gi opp)
    const fb = await page.evaluate(() => { const s = document.querySelector('#slip');
      const vis = [...s.querySelectorAll('button,a,[data-c],.sbtn')].filter(b => b.offsetParent && !b.disabled && !/gi opp|bestikk/i.test(b.innerText || ''));
      const p = vis.find(b => b.closest('footer') && b.classList.contains('primary')) || vis.find(b => b.closest('footer')) || vis[vis.length - 1];
      if (p) { p.click(); return 'klikk: ' + (p.innerText || '').trim().slice(0, 30) }
      return 'ingen knapp: ' + (s.querySelector('.body')?.innerText || '').replace(/\s+/g, ' ').slice(0, 120) });
    say('modal | dag ' + st.day + ' kr ' + st.money + ' | ' + fb);
    globalThis._dumped = globalThis._dumped || 0;
    const key = (st.kts?.st ?? '?') + '|' + (fb || '').slice(0, 30);
    globalThis._dumped = globalThis._dumped || new Set();
    if (!globalThis._dumped.has(key)) { globalThis._dumped.add(key); const dd = await page.evaluate(() => { const s = document.querySelector('#slip');
      return { t: s.querySelector('h3')?.textContent?.trim(), cls: s.className, txt: (s.querySelector('.body')?.innerText || '').replace(/\s+/g, ' ').slice(0, 350), bd: [...s.querySelectorAll('.body button,[data-kst],[data-w]')].filter(b => b.offsetParent).map(b => ({ t: (b.innerText || '').trim().slice(0, 22), k: b.getAttribute('data-kst'), w: b.getAttribute('data-w') })) } }).catch(() => null);
      say('DUMP ' + JSON.stringify(dd)) }
    await sleep(1400); continue;
  }
  // kamp-utsettelse (7 dager etter tap): spol spilldager til nytt forsøk er mulig
  if (st.kts && st.kts.roy && st.day < (st.kts.roy.cool || 0)) {
    globalThis._w7 = (globalThis._w7 || 0) + 1;
    if (globalThis._w7 % 3 === 1) say('→ gjenkamp om ' + (st.kts.roy.cool - st.day) + ' dager — spoler');
    for (let i = 0; i < 5 && st.day < st.kts.roy.cool; i++) { await page.evaluate(() => { if (typeof ktsWaitDay === 'function') ktsWaitDay() }); await sleep(1200); st.day++ }
    continue;
  }
  // ingen modal: KTS-kortet i bystripen, ellers hvile ved høy heat
  if (globalThis._havnaTom) {
    const w = await page.evaluate(() => { const b = document.querySelector('#ktsHere [data-w]'); if (b) { b.click(); return 'kort' } if (typeof ktsWaitDay === 'function') { ktsWaitDay(); return 'funksjon' } return false });
    if (w) { globalThis._havnaTom = 0; say('→ venter en dag (fergelastene resettes)'); await sleep(2500); continue }
  }
  const home = await page.evaluate(() => { const s = document.querySelector('#ktsHere [data-kst].on') || document.querySelector('#ktsHere [data-kst]');
    if (s) { s.click(); return 'kts-steg: ' + (s.innerText || '').trim().slice(0, 30) } return false });
  if (home) { say('→ ' + home); await sleep(1500); continue }
  if (st.heat > 35) { await page.evaluate(() => { if (typeof layLow === 'function') layLow() }); say('→ ligger lavt (heat ' + st.heat + ')'); await sleep(1600); continue }
  await page.evaluate(() => { const v = document.querySelector('#veil'); if (v && !v.hidden) { const b = [...document.querySelectorAll('#slip footer button')].filter(b => !b.disabled); const x = b.find(b => /FORTSETT|SENERE|LUKK|OK/i.test(b.innerText)) || b.find(b => b.classList.contains('primary')) || b[0]; if (x) x.click() } });
  await sleep(1500);
} catch (e) {
  const msg = String(e.message || e).slice(0, 60);
  say('ramme-feil: ' + msg + ' — re-attach');
  try { await reattach() } catch (e2) { say('re-attach feil: ' + String(e2.message || e2).slice(0, 50)); await sleep(4000) }
} }
say('SLUTT', await page.evaluate(() => (typeof S !== 'undefined' && S) ? { day: S.day, money: Math.round(S.money), rank: S.rankIdx, kts: S.kts ? { st: S.kts.st } : null } : null).catch(() => null));
await browser.close();
