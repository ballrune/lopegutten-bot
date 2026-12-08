const page = await browser.getPage("main");
const sleep = ms => new Promise(r => setTimeout(r, ms));
for (let i = 0; i < 10; i++) { try { if (await page.evaluate(() => typeof store !== 'undefined' && typeof kasPost === 'function')) break; } catch (e) {} await sleep(2000); }
const out = await page.evaluate(async () => {
  const s = store.get('save', null), si = store.get('saveI', null);
  const dig = d => d && d.S ? { day: d.S.day, over: d.S.over, imp: !!d.S.imp, money: Math.round(d.S.money || 0), nick: d.S.nick || null, fam: d.S.dyn && d.S.dyn.fam } : null;
  let cloud = 'skip';
  try { await skyPull('card'); cloud = 'ok' } catch (e) { cloud = String(e).slice(0, 60) }
  const s2 = store.get('save', null);
  return { save: dig(s), saveI: dig(si), saveAfterPull: dig(s2), player: store.get('player', '') };
});
console.log(JSON.stringify(out));
