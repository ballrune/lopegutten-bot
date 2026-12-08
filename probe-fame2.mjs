import { createRequire } from 'node:module';
const puppeteer = (await import(createRequire('/home/rune/lopegutten-bot/package.json').resolve('puppeteer-core'))).default;
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: '/home/rune/.local/share/lopegutten-bot/card-356SKV5KKRE9', protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof fameTop === 'function', { timeout: 120000 });
await new Promise(r => setTimeout(r, 4000));
const out = await page.evaluate(async () => {
  const src = fameTop.toString();
  let bare = null, withT = null, list = null;
  try { bare = await fameTop(); } catch (e) { bare = 'err ' + String(e).slice(0, 60) }
  try { withT = await fameTop(true); } catch (e) { withT = 'err ' + String(e).slice(0, 60) }
  return { src: src.slice(0, 700), bare: JSON.parse(JSON.stringify(bare ?? null)), withT };
});
console.log(JSON.stringify(out, null, 1));
await browser.close();
