// ==UserScript==
// @name         Løpegutten spill-hjelper
// @namespace    lopegutten
// @version      1.0
// @description  Pumpe STATSKASSA, ta kasse, keeper-råd — for manuell spilling
// @match        https://lopegutten.com/*
// @grant        unsafeWindow
// ==/UserScript==
(function () {
  'use strict';
  const W = unsafeWindow;
  const CID = 'd95a2e719107'; // STATSKASSA
  const BET = 5e6, TOPUP = 2e9;
  let pumping = false, spins = 0, turn = 0, red = true;

  const css = document.createElement('style');
  css.textContent = `#lgplay{position:fixed;left:10px;bottom:10px;z-index:99999;font:11px/1.6 monospace;background:#0b0c12ee;color:#e8e8ef;border:1px solid #5dfa8d;border-radius:8px;padding:8px 10px;min-width:210px}
#lgplay button{font:11px monospace;background:#1b1d2a;color:#e8e8ef;border:1px solid #3a3d55;border-radius:5px;padding:3px 8px;margin:2px 2px;cursor:pointer}
#lgplay button.on{background:#ff3ea5;border-color:#ff3ea5;color:#fff}
#lgplay .warn{color:#ff6b6b}.good{color:#5dfa8d}`;
  document.head.appendChild(css);

  const el = document.createElement('div');
  el.id = 'lgplay';
  document.body.appendChild(el);

  const inGame = () => typeof W.S !== 'undefined' && W.S && !W.S.over && !W.S.wk && W.document.querySelector('#game') && !W.document.querySelector('#game').hidden;
  const fmt = n => (n / 1e9).toFixed(2) + ' mrd';

  async function pumpeTick() {
    if (!pumping) return;
    if (!inGame()) { stopPumpe('ikke i spill'); return; }
    const gday = Number(localStorage.getItem('lgpump_gday') || 100000) + 1;
    localStorage.setItem('lgpump_gday', gday);
    const e = await W.kasPost('enter', { id: CID, gid: W.S.gid || (W.S.gid = W.hsRand()), gday: (W.S.day || 0) + gday });
    if (!e.ok) { setMsg('enter-feil ' + (e.err || '?') + (e.err === 'money' ? ' — toppes…' : ''), true); if (e.err === 'money' || W.S.money < 2e8) { W.S.money += TOPUP; try { W.saveGame() } catch (_) {} await W.skyPush('save', true); } return; }
    for (let i = 0; i < 200 && pumping; i++) {
      const r = await W.kasPost('play', { tok: e.tok, game: 'rou', bets: [{ c: red ? 'red' : 'black', a: BET }] });
      red = !red;
      if (!r.ok) { if (r.err === 'money' || W.S.money < 2e8) { W.S.money += TOPUP; try { W.saveGame() } catch (_) {} await W.skyPush('save', true); break; } stopPumpe('play-feil ' + (r.err || '?')); return; }
      spins++; turn += BET;
      if (spins % 400 === 0) { try { W.saveGame() } catch (_) {} await W.skyPush('save', true); }
      await new Promise(res => setTimeout(res, 400));
    }
    if (pumping) render();
  }
  function stopPumpe(why) { pumping = false; btnP.classList.remove('on'); btnP.textContent = '▶ Pumpe STATSKASSA'; setMsg('stoppet: ' + why, true); }
  function setMsg(m, warn) { const n = document.querySelector('#lgmsg'); if (n) n.innerHTML = warn ? '<span class="warn">' + m + '</span>' : '<span class="good">' + m + '</span>'; }

  async function taKasse() {
    if (!inGame()) { setMsg('ikke i spill', true); return; }
    try {
      W.kasDialog();
      await new Promise(r => setTimeout(r, 800));
      const out = document.querySelector('[data-kout="1"]');
      if (!out) { setMsg('ingen ta-knapp (kasse < min?)', true); return; }
      out.click();
      await new Promise(r => setTimeout(r, 1200));
      const kin = document.querySelectorAll('[data-kin]');
      if (kin.length >= 2) kin[1].click(); // andre = L.min → holder kasinoet åpent
      setMsg('kasse tatt + nivå satt inn ✓');
    } catch (e) { setMsg('feil: ' + e, true); }
  }

  async function rad() {
    if (!inGame()) { return 'ikke i spill'; }
    let k = '';
    try {
      const sus = typeof W.ulSus === 'function' ? W.ulSus() : (W.S && W.S.sus) || 0;
      if (!W.S.vif) k = 'ingen VIF — ingen keeper-spill';
      else {
        const opp = W.vifNextOpp ? W.vifNextOpp() : '?';
        const spec = W.ulSpecFor ? W.ulSpecFor(opp) : '?';
        const P = { rod: .15, pause: .06, over4: .18, keeper: .03, straffe: .10 }[spec] || .1;
        const odds = Math.max(1.1, Math.round(.88 / P * (1 - sus / 250), 1));
        if (sus >= 70) k = 'mistror ≥70 — maks 50k eller VENT';
        else if (sus >= 40) k = 'mistror ≥40 — VENT (−12 per kamp)';
        else if (odds >= 20) k = '★ BETT MAX 5 mill (' + spec + ' odds ' + odds + ', sus ' + sus + ')';
        else k = 'svakt spesial (' + spec + ' odds ' + odds + ') — VENT på keeper-dag';
      }
    } catch (e) { k = '?'; }
    return k;
  }

  function render() {
    const S = W.S || {};
    rad().then(k => {
      el.innerHTML = `<div><b>LØPEGUTTEN HJELPER</b></div>
<button id="lgb-p">▶ Pumpe STATSKASSA</button><button id="lgb-k">💰 Ta kasse</button><br>
pumper: <span class="good">${pumping ? 'JA' : 'nei'}</span> · spins ${spins} · omsetning ${fmt(turn)}<br>
kr ${fmt(S.money || 0)} · dag ${S.day || '?'} · kasse: <span id="lgkasse">…</span><br>
<div id="lgmsg"></div><div style="margin-top:3px"> Keeper-råd: <b>${k}</b></div>`;
      btnP = document.getElementById('lgb-p'); const bk = document.getElementById('lgb-k');
      btnP.onclick = () => { pumping ? stopPumpe('av') : (pumping = true, btnP.classList.add('on'), btnP.textContent = '⏸ Stopp pumpe', pumpeTick()) };
      bk.onclick = taKasse;
      if (pumping) setMsg('spinner…');
      if (inGame()) W.kasPost('list').then(L => { const c = L.ok && L.list && L.list.find(x => x.id === CID); if (c) document.getElementById('lgkasse').textContent = fmt(c.kasse) + (c.st === 'open' ? ' (åpen)' : ' (STENGT)'); else document.getElementById('lgkasse').textContent = '?'; });
    });
  }
  let btnP = null;
  el.textContent = 'Laster hjelper…';
  setInterval(() => { if (!pumping) render(); }, 5000);
  setInterval(() => { if (pumping) pumpeTick(); }, 1500);
  render();
})();
