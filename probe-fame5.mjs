import { createRequire } from 'node:module';
const puppeteer = (await import(createRequire('/home/rune/lopegutten-bot/package.json').resolve('puppeteer-core'))).default;
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: '/home/rune/.local/share/lopegutten-bot/card-356SKV5KKRE9', protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await new Promise(r => setTimeout(r, 5000));
const out = await page.evaluate(() => {
  const inl = [...document.querySelectorAll('script:not([src])')].map(s => s.textContent).join('\n/*---*/\n');
  const res = {};
  const grab = (re, tag, span = 300) => {
    const arr = []; let m;
    while ((m = re.exec(inl)) && arr.length < 6) arr.push(inl.slice(Math.max(0, m.index - span / 2), m.index + span / 2).replace(/\s+/g, ' '));
    res[tag] = arr;
  };
  grab(/fame\.php\?/g, 'get');
  grab(/fame\.php[^?]*/g, 'all');
  grab(/fameAdd|famePost|fameSend|addFame|famePts|mypos|fameBest/g, 'award');
  return res;
});
console.log(JSON.stringify(out, null, 1));
await browser.close();
