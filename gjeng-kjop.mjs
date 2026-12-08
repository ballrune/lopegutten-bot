// gjeng-kjop.mjs — kjøper Bestikkelse + fyller kausjonsfondet fra gjengkassa (Kassa-fanen)
// Kjørbar parallelt med pipeline (samme triks som reopen-kas.mjs). LG_PROFILE-env overstyrbart.
import puppeteer from 'puppeteer-core';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PROFILE = process.env.LG_PROFILE || process.env.HOME + '/.local/share/lopegutten-bot/chrome';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: PROFILE, protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => typeof store !== 'undefined' && typeof resumeGame === 'function', { timeout: 120000 });
await sleep(3500);
const inGame = () => page.evaluate(() => !!(typeof S !== 'undefined' && S && !S.over && !S.wk && !document.querySelector('#game').hidden));
for (let k = 0; k < 12 && !await inGame(); k++) {
  const h = await page.evaluate(() => { if (document.querySelector('#title').hidden) return 'wait'; if (loadSave()) { resumeGame(); return 'save' } return 'none' });
  if (h === 'none') { console.log('ingen save — avslutter'); break }
  await sleep(3000);
}
if (!await inGame()) { console.log('IKKE i spill'); await browser.close(); process.exit(1) }
console.log('i spill:', await page.evaluate(() => (S.dyn && S.dyn.nick) || ''));
const out = [];
for (const navn of ['Bestikkelse', 'kausjonsfondet', 'Kampdag']) {
  const r = await page.evaluate(async (navn) => {
    if (document.querySelector('#veil') && !document.querySelector('#veil').hidden === false) {}
    gjengDialog('k');
    await new Promise(r => setTimeout(r, 900));
    const cards = [...document.querySelectorAll('#slip *, .dlg *')].filter(e => e.children.length && e.textContent && e.textContent.includes(navn) && e.textContent.length < 400);
    const card = cards[cards.length - 1];
    if (!card) return { navn, err: 'fant ikke kortet' };
    const btn = [...card.querySelectorAll('button')].find(b => !/Brukt/i.test(b.textContent)) || card.querySelector('button');
    if (!btn) return { navn, err: 'ingen knapp' };
    if (btn.disabled) return { navn, err: 'knapp disabled (rettighet eller Brukt?)' };
    const txt = btn.textContent.trim();
    btn.click();
    await new Promise(r => setTimeout(r, 1200));
    const conf = [...document.querySelectorAll('#slip footer button.primary, #slip button.primary')].find(b => !b.disabled);
    if (conf) { conf.click(); await new Promise(r => setTimeout(r, 1200)); }
    const msg = [...document.querySelectorAll('#slip, .dlg')].map(e => e.textContent).join(' ').slice(0, 200);
    return { navn, kjopt: txt, msg };
  }, navn);
  out.push(r);
  console.log(JSON.stringify(r));
  await sleep(700);
}
console.log('FERDIG', JSON.stringify(out.map(o => o.navn + ':' + (o.err || o.kjopt || 'ok'))));
await browser.close();
