// Usage : SPEED=0.02 npm run dev:server, puis node server/echecs/sim.js 3:4 16:20 (format:humains)
// Simulation : joueurs humains + bots, vérifie la cohérence à chaque état
const WS = require('ws'), { Chess } = require('chess.js'); const URL = process.env.URL_ECHECS || 'ws://localhost:1999/echecs';
const cl = name => new Promise(res => { const w = new WS(URL), o = { w, name, s: null, errs: [] }; w.on('open', () => res(o)); w.on('message', d => { d = JSON.parse(d); if (d.t === 'joined') { o.id = d.id; o.token = d.token; o.code = d.code; } if (d.t === 'state') { o.s = d; o.on && o.on(d); } if (d.t === 'err') o.errs.push(d.m); }); o.send = x => w.send(JSON.stringify(x)); });
const wait = (f, ms = 1e6) => new Promise((r, j) => { const t0 = Date.now(), i = setInterval(() => { if (f()) { clearInterval(i); r(); } else if (Date.now() - t0 > ms) { clearInterval(i); j(new Error('délai dépassé')); } }, 10); });
async function game(size, humans) {
  const h = await cl('Hôte'); h.send({ t: 'host', name: 'Hôte', opts: { size, bots: 'moyen' } }); await wait(() => h.s); const P = [h];
  for (let i = 1; i < humans; i++) { const c = await cl('J' + i); c.send({ t: 'join', code: h.code, name: 'J' + i }); await wait(() => c.s); P.push(c); }
  let bad = [], shares = 0, leak = 0;
  for (const c of P) c.on = s => { if (JSON.stringify(s.turn || {}).includes('best')) leak++; if (s.phase !== 'play' || !s.turn) return; if (s.turn.pid === c.id && c.last !== s.last?.n + ':' + s.turn.sq) { c.last = s.last?.n + ':' + s.turn.sq; const d = s.turn.dest[Math.floor(Math.random() * s.turn.dest.length)]; c.send({ t: 'play', to: d.to, promo: 'q' }); }
    if (c === h) { for (const t of ['w', 'b']) { const team = s.players.filter(p => p.team === t), pcs = s.board.filter(b => b[1] === t); if (team.length !== size) bad.push('taille'); for (const p of team) if (!pcs.some(b => b[3].includes(p.id))) bad.push(p.name + ' sans pièce, coup ' + s.last?.n); for (const b of pcs) { if (!b[3].length || b[3].some(o => !team.some(p => p.id === o))) bad.push('propriétaire inconnu'); if (b[3].length > 1) shares++; } }
      const q = s.board.find(b => b[0] === s.turn.sq); if (!q || q[3][q[4]] !== s.turn.pid) bad.push('mauvais tour'); } };
  h.send({ t: 'start' }); await wait(() => h.s.phase === 'end', 280000); const s = h.s;
  console.log(size + 'v' + size, humans + ' humains', s.result.winner, s.result.why, s.report.moves.length + ' demi-coups', 'partages vus', shares, 'incohérences', [...new Set(bad)].slice(0, 3), 'fuite', leak, 'mvp', s.report.players.find(p => p.id === s.report.mvp)); P.forEach(c => c.w.close());
}
(async () => { const jobs = process.argv.slice(2).map(x => x.split(':').map(Number)); await Promise.all(jobs.map(([a, b]) => game(a, b).catch(e => console.log(a, 'ÉCHEC', e.message)))); process.exit(); })();
