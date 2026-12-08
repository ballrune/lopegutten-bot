import puppeteer from 'puppeteer-core';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: process.env.HOME + '/.local/share/lopegutten-bot/chrome', protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof resumeGame === 'function', { timeout: 120000 });
await sleep(3500);
await page.evaluate(() => { if (loadSave()) resumeGame() });
await sleep(4000);
const res = await page.evaluate(async () => {
  const log = [];
  gjengDialog('k');
  await new Promise(r => setTimeout(r, 1200));
  const fond0 = (document.querySelector('#slip').innerText.match(/Kausjonsfond: kr ([\d ]+)/) || [])[1];
  for (const [navn, re] of [['Bestikkelse', /^kr 10 000 000$/], ['Kausjonsfond', /^\+ kr 2 000 000$/]]) {
    const btn = [...document.querySelectorAll('#slip button')].find(b => re.test(b.textContent.trim()));
    if (!btn) { log.push(navn + ': knapp mangler'); continue }
    btn.click();
    await new Promise(r => setTimeout(r, 1400));
    const conf = [...document.querySelectorAll('#slip button')].find(b => b.classList.contains('primary') && !b.disabled && !/Lukk|Tributt|Se|Forlat/i.test(b.textContent));
    if (conf) { conf.click(); await new Promise(r => setTimeout(r, 1400)); }
    log.push(navn + ': klikket' + (conf ? '+bekreftet' : '(ingen bekreftelsesknapp)'));
    gjengDialog('k');
    await new Promise(r => setTimeout(r, 1000));
  }
  const fond1 = (document.querySelector('#slip').innerText.match(/Kausjonsfond: kr ([\d ]+)/) || [])[1];
  const toast = document.body.innerText.match(/(kjøpt|Bestikkelse|bestikk)[^\n]{0,80}/);
  return { log, fond0, fond1, toast: toast ? toast[0] : null };
});
console.log(JSON.stringify(res, null, 1));
await browser.close();
