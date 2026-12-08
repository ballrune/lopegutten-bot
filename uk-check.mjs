import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: '/tmp/uk-probe', protocolTimeout: 120000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const tab = await browser.newPage();
await tab.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await new Promise(r => setTimeout(r, 4000));
const d = await tab.evaluate(async () => {
  const info = await ukInfo(true);
  return { spillere: info.players, rows: (info.rows || []).map(r => ({ n: (r.name || '').slice(0, 14), v: r.val, me: !!r.me, tries: r.tries })), mypos: info.mypos, mine: info.mine };
});
console.log(JSON.stringify(d));
await browser.close();
