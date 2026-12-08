
const page = await browser.getPage("main");
const out = await page.evaluate(async () => {
  const G = window.__grind;
  try { saveGame(); } catch (_) {}
  const r = await kasPost("list");
  const mine = r.ok ? r.list.find(c => c.me || c.id === "d95a2e719107") : null;
  return {
    running: G ? G.running : false,
    done: G ? G.done : false,
    turnover: G ? G.turnover : 0,
    spins: G ? G.spins : 0,
    log: G ? (G.log || []).slice(-8) : [],
    pos: mine ? mine.pos : null,
    turn: mine ? mine.turn : 0,
    kasse: S.kas ? S.kas.kasse : null,
    st: mine ? mine.st : null,
    page: true
  };
});
console.log(JSON.stringify(out));
