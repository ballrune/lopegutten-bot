import { createRequire } from 'node:module';
const puppeteer = (await import(createRequire('/home/rune/lopegutten-bot/package.json').resolve('puppeteer-core'))).default;
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: '/home/rune/.local/share/lopegutten-bot/card-356SKV5KKRE9', protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof store !== 'undefined' && typeof fameTop === 'function', { timeout: 120000 });
await new Promise(r => setTimeout(r, 4000));
const out = await page.evaluate(async () => {
  const slot = s => { const d = store.get(s, null), S = d && d.S; return S ? { nick: S.dyn && S.dyn.nick, fam: S.dyn && S.dyn.fam, day: S.day, over: !!S.over, imp: !!S.imp, makt: typeof makt === 'function' && S.money != null ? Math.round(makt()) : null } : null };
  let top = null, mine = null;
  try { const t = await fameTop(true); top = t.top && t.top.slice(0, 5).map(x => ({ nick: x.nick, score: x.score })); mine = t.mine; } catch (e) { top = 'err: ' + String(e).slice(0, 80) }
  return { save: slot('save'), saveI: slot('saveI'), top, mine };
});
console.log(JSON.stringify(out, null, 1));
await browser.close();
