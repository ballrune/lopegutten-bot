import puppeteer from 'puppeteer-core';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, userDataDir: process.env.HOME + '/.local/share/lopegutten-bot/chrome', protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = (await browser.pages())[0] || await browser.newPage();
await page.goto('https://lopegutten.com/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await sleep(4000);
const r = await page.evaluate(() => {
  const t = n => { try { return typeof eval(n) } catch (_) { return 'ERR' } };
  return {
    bare: { kasPost: t('kasPost'), kasOn: t('kasOn'), S: t('S'), store: t('store'), hsPid: t('hsPid'), hsRand: t('hsRand'), saveGame: t('saveGame'), skyPush: t('skyPush'), restoreDialog: t('restoreDialog') },
    win: { kasPost: typeof window.kasPost, kasOn: typeof window.kasOn, S: typeof window.S, store: typeof window.store },
    sval: (typeof S !== 'undefined' && S) ? { day: S.day, wk: !!S.wk, imp: !!S.imp, kas: !!(S.kas && S.kas.lvl), money: Math.round(S.money) } : null
  };
});
console.log(JSON.stringify(r, null, 1));
await browser.close();
