import { createRequire } from 'node:module';
const puppeteer = (await import(createRequire('/home/rune/lopegutten-bot/package.json').resolve('puppeteer-core'))).default;
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: '/home/rune/.local/share/lopegutten-bot/card-356SKV5KKRE9', protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await new Promise(r => setTimeout(r, 5000));
const out = await page.evaluate(() => {
  const names = [];
  for (const k of Object.getOwnPropertyNames(window)) { try { if (/fame/i.test(k)) names.push(k + (typeof window[k] === 'function' ? '()' : '=' + JSON.stringify(window[k]).slice(0, 100))) } catch (e) {} }
  const res = { names };
  try { res.dash = renderFameDash.toString().slice(0, 1200) } catch (e) { res.dash = 'err' }
  // find inline scripts mentioning fame
  const inl = [...document.querySelectorAll('script:not([src])')].map(s => s.textContent).filter(t => /fame/i.test(t));
  res.inline = inl.map(t => { const i = t.search(/fame/i); return t.slice(Math.max(0, i - 200), i + 400).replace(/\s+/g, ' ') }).slice(0, 4);
  return res;
});
console.log(JSON.stringify(out, null, 1));
await browser.close();
