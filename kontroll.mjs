// Løpegutten-kontroll: lokal styrbryter for headless-jobbene på Onkel-Akan-kortet.
// http://127.0.0.1:7788/status · /start-imperie · /stop-imperie · /start-kupp · /stop-kupp · /start-plan · /stop-plan
import http from 'node:http';
import { execSync, spawn } from 'node:child_process';

const D = '/home/rune/.local/share/lopegutten-bot', B = '/home/rune/lopegutten-bot';
const PORT = 7788;

const isRunning = pat => execSync(`ps -eo cmd | grep -F ${JSON.stringify(pat)} | grep -v grep | wc -l`).toString().trim() !== '0';
const killBy = pat => execSync(`ps -eo pid,cmd | grep -F ${JSON.stringify(pat)} | grep -v grep | awk '{print $1}' | xargs -r kill -9 2>/dev/null; true`);
const killChrom = prof => execSync(`ps -eo pid,cmd | grep chromium | grep -F ${JSON.stringify(prof)} | grep -v grep | awk '{print $1}' | xargs -r kill -9 2>/dev/null; true`);

const startImp = () => { if (isRunning('imperiet-grind.mjs')) return 'kjører allerede'; rmSingleton(); spawn('setsid', ['nohup', 'env', `LG_PROFILE=${D}/card-onkel`, 'LG_CARD=X3XS5BBD2TFU', 'node', B + '/imperiet-grind.mjs', '600'], { detached: true, stdio: ['ignore', 'ignore', 'ignore'] }).unref(); return 'startet'; };
const stopImp = () => { killBy('imperiet-grind.mjs'); killChrom(D + '/card-onkel'); rmSingleton(); return 'stoppet'; };
const startKupp = () => { if (isRunning('ach-run.mjs')) return 'kjører allerede'; rmSingleton(); spawn('setsid', ['nohup', 'env', `LG_PROFILE=${D}/card-onkel`, 'LG_NICK=Kuppkongen', 'node', D + '/onkel/ach-run.mjs', '480'], { detached: true, stdio: ['ignore', 'ignore', 'ignore'] }).unref(); return 'startet'; };
const stopKupp = () => { killBy('ach-run.mjs'); killChrom(D + '/card-onkel'); rmSingleton(); return 'stoppet'; };
const startPlan = () => { try { execSync(`rm -f ${D}/kasse/STOP-tveita`) } catch (_) {}; if (isRunning('plan-tveita.sh')) return 'kjører allerede'; spawn('setsid', ['nohup', 'bash', D + '/kasse/plan-tveita.sh'], { detached: true, stdio: ['ignore', 'ignore', 'ignore'] }).unref(); return 'startet'; };
const stopPlan = () => { try { execSync(`touch ${D}/kasse/STOP-tveita`) } catch (_) {}; killBy('plan-tveita.sh'); return 'stoppet (STOP-fil fjernes ved start)'; };
const rmSingleton = () => { try { execSync(`rm -f ${D}/card-onkel/Singleton*`) } catch (_) {} };

const status = () => JSON.stringify({
  imperie: isRunning('imperiet-grind.mjs'),
  kuppkongen: isRunning('ach-run.mjs'),
  plan: isRunning('plan-tveita.sh'),
  spion: isRunning('scout-u50'),
}, null, 1);

let autoChain = false;
const routes = {
  '/status': () => status(),
  '/start-imperie': () => { if (isRunning('ach-run.mjs')) { autoChain = true; return 'KUPPKONGEN kjører — Imperiet-grinden starter automatisk når den er ferdig' } return startImp() },
  '/stop-imperie': stopImp,
  '/start-kupp': () => { if (isRunning('imperiet-grind.mjs')) return 'IMPERIE-GRINDEN kjører — stann den først (konflikt på kortet)'; return startKupp() },
  '/stop-kupp': stopKupp,
  '/start-plan': startPlan, '/stop-plan': stopPlan,
};
// vakt: auto-kjede Kuppkongen -> Imperie-grind
setInterval(() => { try { if (autoChain && !isRunning('ach-run.mjs') && !isRunning('imperiet-grind.mjs')) { autoChain = false; startImp() } } catch (_) {} }, 60000);

http.createServer((req, res) => {
  const p = (req.url || '/').split('?')[0];
  res.setHeader('access-control-allow-origin', '*');
  res.setHeader('content-type', 'application/json; charset=utf-8');
  const fn = routes[p];
  if (!fn) { res.end(JSON.stringify({ ok: false, err: 'ukjent sti', sti: p })); return }
  let out; try { out = fn() } catch (e) { out = 'feil: ' + String(e).slice(0, 80) }
  res.end(JSON.stringify({ ok: true, msg: typeof out === 'string' ? out : out, status: routes['/status']() }));
}).listen(PORT, '127.0.0.1', () => console.log('kontroll på 127.0.0.1:' + PORT));
