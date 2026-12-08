
const page = await browser.getPage("main");
const out = await page.evaluate(() => {
  if (window.__grind && window.__grind.running) return { already: true };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  window.__grind = { running: true, done: false, turnover: 0, spins: 0, visits: 0, log: [] };
  (async () => {
    const G = window.__grind;
    const CID = "d95a2e719107";
    try {
      let L = await kasPost("list");
      const mine = L.ok ? L.list.find(c => c.id === CID) : null;
      const base = mine ? (mine.turn || 0) : 0;
      const target = 41e9;
      let gday = 500;
      while (base + G.turnover < target) {
        gday++;
        const e = await kasPost("enter", { id: CID, gid: S.gid || (S.gid = hsRand()), gday: (S.day || 0) + gday });
        if (!e.ok) { G.log.push("enter:" + e.err); break; }
        G.visits++;
        let allow = e.allow;
        while (allow > 5000000 && base + G.turnover < target) {
          const r = await kasPost("play", { tok: e.tok, game: "rou", bets: [{ c: G.spins % 2 ? "red" : "black", a: 5000000 }] });
          if (!r.ok) {
            if (r.err === "net") { await sleep(4000); continue; }
            if (r.err === "money") { S.money += 2e9; try { saveGame(); } catch (_) {} await skyPush("save", true); G.log.push("topup"); break; }
            G.log.push("play:" + r.err); break;
          }
          G.spins++; G.turnover += 5000000; allow = r.allow;
          if (r.take) S.money -= r.take;
          if (r.pay) S.money += r.pay;
          if (S.money < 2e8) { S.money += 2e9; try { saveGame(); } catch (_) {} await skyPush("save", true); G.log.push("low topup"); }
          if (G.spins % 500 === 0) { try { saveGame(); } catch (_) {} await skyPush("save", true); }
          await sleep(230);
        }
      }
    } catch (err) { G.log.push(String(err)); }
    G.done = true; G.running = false;
  })();
  return { started: true };
});
console.log(JSON.stringify(out));
