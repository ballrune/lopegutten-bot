import puppeteer from 'puppeteer-core';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: process.env.HOME + '/.local/share/lopegutten-bot/card-gjest', protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof kasPost === 'function', { timeout: 120000 });
const out = await page.evaluate(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let list = null, err = '';
  try { const r = await kasPost('list'); if (r.ok) list = r.list; else err = r.err || 'fail'; } catch (e) { err = String(e).slice(0, 100); }
  if (!list) await sleep(2000);
  const CID = 'd95a2e719107';
  const kas = list ? list.find(c => c.id === CID) : null;
  const sorted = list ? [...list].sort((a, b) => (b.turn || 0) - (a.turn || 0)) : [];
  const rank = kas ? sorted.findIndex(c => c.id === CID) + 1 : 0;
  const Sx = (typeof S !== 'undefined' && S) ? S : {};
  return {
    err,
    player: Sx.player || null,
    nick: Sx.nick || (Sx.dyn && Sx.dyn.nick) || null,
    money: typeof Sx.money === 'number' ? Sx.money : null,
    rankIdx: typeof Sx.rankIdx === 'number' ? Sx.rankIdx : null,
    day: Sx.day || null,
    kas: kas ? { turn: kas.turn, kasse: kas.kasse ?? (kas.st && kas.st.kasse), st: kas.st || null, open: kas.open, me: !!kas.me } : null,
    rank, total: list ? list.length : 0,
    top3: sorted.slice(0, 3).map(c => ({ id: c.id, turn: c.turn }))
  };
});
console.log(JSON.stringify(out, null, 1));
await browser.close();
