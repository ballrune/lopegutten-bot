// Probe Onkel-Akan-kortet (356S-KV5K-KRE9): lagringer, slekta, kasino, listestatus.
import puppeteer from 'puppeteer-core';
import { createRequire } from 'node:module';

const CODE = (process.env.LG_CARD || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const PROFILE = process.env.LG_PROFILE || `/home/rune/.local/share/lopegutten-bot/card-${CODE}`;
const say = (...a) => process.stdout.write(a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ') + '\n');

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/chromium', headless: true, userDataDir: PROFILE, protocolTimeout: 120000,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
});
const page = (await browser.pages())[0] || await browser.newPage();
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof restoreDialog === 'function' && typeof store !== 'undefined', { timeout: 120000 });
await new Promise(r => setTimeout(r, 3000));

if (await page.evaluate(() => store.get('cardCode', '')) !== CODE) {
  await page.evaluate(code => { restoreDialog(code); return 0 }, CODE);
  await page.waitForSelector('#kIn');
  for (let i = 0; i < 10 && await page.evaluate(() => store.get('cardCode', '')) !== CODE; i++) {
    await page.evaluate(() => { const go = document.querySelector('#kGo'); if (go && !go.disabled) go.click() });
    await new Promise(r => setTimeout(r, 1500));
  }
  say('LINK', await page.evaluate(() => store.get('cardCode', '')));
}

const out = await page.evaluate(() => {
  const slot = s => { const d = store.get(s, null), Sx = d && d.S; return Sx ? { day: Sx.day, rank: Sx.rankIdx, nick: Sx.dyn && Sx.dyn.nick, fam: Sx.dyn && Sx.dyn.fam, money: Math.round(Sx.money || 0), swiss: Sx.swiss ? Math.round(Sx.swiss.bal || 0) : 0, imp: !!Sx.imp, over: !!Sx.over, gfDay: Sx.gfDay ?? null, vif: !!(Sx.vif && Sx.vif.own) } : null };
  let fams = null, kas = null, fame = null;
  try { const d = dynStore(); fams = d.fams ? Object.fromEntries(Object.entries(d.fams).map(([k, f]) => [k, Object.values(f.b).map(b => b.n + ':' + b.e)])) : null } catch (e) { fams = 'ERR ' + e.message }
  try { kas = typeof kasLive === 'function' ? kasLive() : (S && S.kas ? { name: S.kas.name, kasse: S.kas.kasse } : null) } catch (e) { kas = 'ERR ' + e.message }
  const title = !document.querySelector('#title').hidden;
  return { linked: store.get('cardCode', ''), title, save: slot('save'), saveI: slot('saveI'), fams, kas, pid: typeof hsPid === 'function' ? hsPid() : '' };
});
say('STATE', out);
await browser.close();
