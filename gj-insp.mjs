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
const dump = await page.evaluate(async () => {
  let tabs = [];
  try { gjengDialog('k'); } catch (e) { return 'dialog-feil: ' + e }
  await new Promise(r => setTimeout(r, 1200));
  const s = document.querySelector('#slip');
  const txt = s ? s.innerText.slice(0, 1800) : 'ingen #slip';
  const btns = s ? [...s.querySelectorAll('button')].map(b => (b.disabled ? '[x]' : '[ ]') + b.textContent.trim().slice(0, 40)) : [];
  return { txt, btns };
});
console.log(JSON.stringify(dump, null, 1).slice(0, 2500));
await browser.close();
