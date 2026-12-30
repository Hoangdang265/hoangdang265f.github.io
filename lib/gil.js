// Điều phối GIL: lịch làm mới, API cho giao diện.
const M = require('./macro'), C = require('./causal'), A = require('./alerts'), FR = require('./fragility'), D = require('./detective'), S = require('./store'), agent = require('./agent'), NT = require('./notice');
let busy = false;
async function cycle(force) {
  if (busy) return; busy = true;
  try { await M.refresh(force); C.results(true); NT.scan(agent.news()); await A.scan(agent.news()) } catch (e) { S.logErr('gil', e.message || e) } finally { busy = false }
}
function start() { setTimeout(cycle, 4000); setInterval(cycle, 15 * 60000); require('./plan').start() }
const brief = () => { const s = M.snapshot(); return { chiSo: s.items.filter(i => i.value != null).map(i => [i.n, +(i.value * i.k).toFixed(3) + ' ' + i.u, i.date, i.state, i.chg == null ? null : +i.chg.toFixed(4)]), thieu: s.items.filter(i => i.value == null || i.state === 'stale').map(i => i.n), chuoi: C.SHOCKS.map(x => { const c = C.chain(x.id, 1); return { cuSoc: x.n, dangBat: c.active, kichBanNguoc: x.rev, matXich: c.edges.map(e => [C.N[e.a][0], e.sign > 0 ? 'cùng chiều' : 'ngược chiều', C.N[e.b][0], e.verdict, e.r == null ? null : +e.r.toFixed(2)]) } }), canhBao: S.listAlerts(14).slice(0, 25).map(a => [a.kind, a.sev, a.title, a.src]) } };
async function api(act, j) {
  switch (act) {
    case 'snapshot': return { ok: true, ...M.snapshot(), alerts: S.listAlerts(30), kinds: A.KINDS, shocks: C.list(), busy };
    case 'refresh': A.resetSymbols(); cycle(true); return { ok: true };
    case 'notices': return { ok: true, at: M.state.at, ...NT.list() };
    case 'notice-read': NT.setRead(String(j.key || '')); return { ok: true };
    case 'notice-done': return { ok: NT.setDone(String(j.key || ''), String(j.id || ''), !!j.on) };
    case 'plan': return require('./plan').view();
    case 'plan-run': return require('./plan').request();
    case 'plan-done': return { ok: require('./plan').setDone(j.id, j.t, !!j.on) };
    case 'manual': return M.setManual(j);
    case 'chain': return { ok: true, ...C.chain(j.id, +j.dir < 0 ? -1 : 1), nTest: C.results().nTest };
    case 'fragility': return FR.analyze(j);
    case 'detect': { const r = await D.investigate(j.symbol, !!j.force); return r }
    case 'commit': return D.addCommit(j);
    case 'uncommit': return { ok: S.delCommit(+j.id, String(j.symbol)) > 0 };
    case 'backtest': return j.run ? require('./backtest').run() : require('./backtest').last();
    case 'advice': return j.run ? require('./advice').run() : require('./advice').last();
    case 'ai-gil': { const r = await agent.askClaude('gil', { gil: brief() }); return r.text ? { ok: true, text: r.text } : { ok: false, err: r.err, detail: r.detail } }
    case 'ai-detect': { const r = await D.investigate(j.symbol); if (!r.ok) return r; const x = await agent.askClaude('detective', { report: D.digest(r) }); return x.text ? { ok: true, text: x.text } : { ok: false, err: x.err, detail: x.detail } }
    default: return { ok: false, err: 'Không có lệnh này.' };
  }
}
module.exports = { start, api, cycle };
