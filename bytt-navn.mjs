// bytt-navn.mjs — sletter gjestefiguren på card-gjest slik at pumpen starter en ny figur med nytt navn
import puppeteer from 'puppeteer-core';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const P = process.env.HOME + '/.local/share/lopegutten-bot/card-gjest';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: P, protocolTimeout: 120000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof store !== 'undefined', { timeout: 120000 });
await sleep(3000);
console.log(await page.evaluate(() => {
  let old = null; try { old = store.get('save') ? (JSON.parse(store.get('save')).day ?? '?') : null } catch (e) {}
  store.set('save', null); store.set('saveI', null);
  try { localStorage.removeItem('save'); localStorage.removeItem('saveI') } catch (e) {}
  return 'gammel figur (dag ' + old + ') slettet — ny figur ved neste pump-start';
}));
await sleep(800);
await browser.close();
