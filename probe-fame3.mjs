import { createRequire } from 'node:module';
const puppeteer = (await import(createRequire('/home/rune/lopegutten-bot/package.json').resolve('puppeteer-core'))).resolve ? null : null;
const puppeteer2 = (await import(createRequire('/home/rune/lopegutten-bot/package.json').resolve('puppeteer-core'))).default;
const browser = await puppeteer2.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: '/home/rune/.local/share/lopegutten-bot/card-356SKV5KKRE9', protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await new Promise(r => setTimeout(r, 5000));
const out = await page.evaluate(() => {
  const srcs = [...document.querySelectorAll('script[src]')].map(s => s.src);
  const hits = {};
  const scan = (name, txt) => {
    const re = /fame/g; let m, n = 0;
    while ((m = re.exec(txt)) && n < 40) { const i = m.index; hits[name + '@' + i] = txt.slice(Math.max(0, i - 120), i + 160).replace(/\s+/g, ' '); n++ }
  };
  return { srcs, hits: null, len: document.documentElement.outerHTML.length };
});
// fetch the game scripts and grep fame
const srcs = out.srcs;
const found = [];
for (const s of srcs) {
  try { const t = await page.evaluate(async u => await (await fetch(u)).text(), s); if (/fame/i.test(t)) found.push(s); } catch (e) {}
}
console.log(JSON.stringify({ srcs, found }, null, 1));
await browser.close();
