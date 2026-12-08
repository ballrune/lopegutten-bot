// ==UserScript==
// @name         Løpegutten bot-status
// @namespace    lopegutten
// @version      1.0
// @description  Live overlay: pipeline-fase, pumpens spins/kasse, november-lista
// @match        https://lopegutten.com/*
// @grant        GM_xmlhttpRequest
// @connect      127.0.0.1
// ==/UserScript==
(function () {
  'use strict';
  const css = document.createElement('style');
  css.textContent = `
#lgstat{position:fixed;right:10px;bottom:10px;z-index:99999;font:11px/1.5 monospace;background:#0b0c12ee;color:#e8e8ef;border:1px solid #ff3ea5;border-radius:8px;padding:8px 10px;max-width:340px;cursor:pointer}
#lgstat b{color:#ff3ea5}
#lgstat .hd{font-weight:bold;margin-bottom:4px}
#lgstat .ok{color:#5dfa8d}.bad{color:#ff6b6b}
#lgstat table{border-collapse:collapse;width:100%}
#lgstat td{padding:0 6px 0 0;white-space:nowrap}
#lgstat.mini{padding:2px 8px}
`;
  document.head.appendChild(css);
  const box = document.createElement('div');
  box.id = 'lgstat';
  box.className = 'mini';
  box.textContent = '🤖 bot-status';
  document.body.appendChild(box);
  let mini = true;
  box.addEventListener('click', () => { mini = !mini; box.className = mini ? 'mini' : ''; if (mini) { box.textContent = '🤖 bot-status'; } else { update(); } });
  const esc = s => String(s).replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
  const ok = a => a ? '<span class="ok">✓</span>' : '<span class="bad">✗</span>';
  async function update() {
    if (mini) return;
    const status = await new Promise(res => GM_xmlhttpRequest({ url: 'http://127.0.0.1:8787/status.json?' + Date.now(), timeout: 4000, onload: r => { try { res(JSON.parse(r.responseText)) } catch (e) { res(null) } }, onerror: () => res(null), ontimeout: () => res(null) }));
    let top = '';
    try {
      const t = await (await fetch('/api/top.php')).json();
      const rows = (t.rows || t.top || t.list || []).slice(0, 8);
      top = rows.map(r => `<tr><td>${esc(r.pos || r.rank || '')}</td><td>${esc(r.name || '')}</td><td style="text-align:right">${esc(r.makt ?? r.pts ?? '')}</td></tr>`).join('');
      if (rows.length) top = `<table>${top}</table>`;
    } catch (e) { top = '<i>liste utilgjengelig</i>'; }
    if (!status) {
      box.innerHTML = `<div class="hd">🤖 bot-status</div><span class="bad">status-server nede</span><br>${top}`;
      return;
    }
    box.innerHTML = `<div class="hd">🤖 bot-status <span style="float:right">${esc(status.ts)}</span></div>
Pipeline ${ok(status.pipeline.alive)} fase <b>${esc(status.pipeline.phase)}</b> · forsøk ${esc(status.pipeline.attempts)}<br>
${esc(status.pipeline.info || '')}<br>
Speedrun ${ok(status.speedrun.alive)} <span style="opacity:.8">${esc((status.speedrun.last || '').slice(0, 60))}</span><br>
Pumpe ${ok(status.pump.alive)} spins <b>${esc(status.pump.spins)}</b> · turn <b>${esc(status.pump.turnMrd)} mrd</b><br>
Kasse <b>${(status.pump.kasse / 1e9).toFixed(2)} mrd</b> · vokter ${ok(status.watchdog.alive)}<br>
<div class="hd" style="margin-top:4px">November-lista</div>${top}`;
  }
  setInterval(update, 120000);
  update();
})();
