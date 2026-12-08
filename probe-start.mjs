import puppeteer from 'puppeteer-core';
const PROFILE = process.env.HOME + '/.local/share/lopegutten-bot/card-gjest';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: PROFILE, protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof restoreDialog === 'function' && typeof store !== 'undefined', { timeout: 120000 });
await sleep(3000);
const dump = async tag => {
  const s = await page.evaluate(() => {
    const t = document.querySelector('#title'), v = document.querySelector('#veil'), sl = document.querySelector('#slip');
    return {
      titleHidden: !t || t.hidden, veilHidden: !v || v.hidden,
      slipTitle: sl ? (sl.querySelector('h3')?.textContent || '').trim() : null,
      body: sl ? sl.querySelector('.body')?.innerText.replace(/\s+/g, ' ').slice(0, 200) : null,
      btns: sl ? [...sl.querySelectorAll('footer button')].map(b => b.innerText.trim()).slice(0, 6) : null,
      dyNick: !!document.querySelector('#dyNick'), dyFam: !!document.querySelector('#dyFam'), dyGrid: !!document.querySelector('#dyGrid')
    };
  });
  console.log(tag, JSON.stringify(s));
};
await dump('start');
const pre = await page.evaluate(() => ({ name: document.querySelector('#tName')?.value, startDis: document.querySelector('#tStart')?.disabled, inp: !!document.querySelector('#tName') }));
console.log('for tStart:', JSON.stringify(pre));
await page.type('#tName', 'Kas-Gjest');
await sleep(500);
const st = await page.evaluate(async () => { try { await startGame(); return { ok: 1, titleHidden: document.querySelector('#title').hidden, gameHidden: document.querySelector('#game')?.hidden, day: S && S.day } } catch (e) { return { err: String(e && e.message || e).slice(0, 120) } } });
console.log('startGame:', JSON.stringify(st));
await sleep(3000); await dump('etter tStart');

