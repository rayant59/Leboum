// Usage : SPEED=0.02 npm run dev:server, puis node server/echecs/sim.js 2 3 8 32 (nombre de joueurs)
// Joue des parties entières au hasard, avec des départs et des arrivées, et vérifie chaque état reçu.
const WS = require('ws'); const URL = process.env.URL_ECHECS || 'ws://localhost:1999/echecs', LVL = process.env.LVL || 'normal', LIT = { facile: 2, normal: 4, difficile: 99 }[LVL];
const cl = name => new Promise(res => { const w = new WS(URL), o = { w, name, s: null, errs: [] }; w.on('open', () => res(o)); w.on('message', d => { d = JSON.parse(d); if (d.t === 'joined') { o.id = d.id; o.code = d.code; } if (d.t === 'state') { o.s = d; if (o.on) o.on(d); } if (d.t === 'err') o.errs.push(d.m); }); o.send = x => w.readyState === 1 && w.send(JSON.stringify(x)); });
const wait = (f, ms) => new Promise((r, j) => { const t0 = Date.now(), i = setInterval(() => { if (f()) { clearInterval(i); r(); } else if (Date.now() - t0 > ms) { clearInterval(i); j(new Error('délai dépassé')); } }, 10); });
async function game(n) {
  const bad = new Set(), lit = {}, P = []; let leak = 0, played = 0;
  const watch = c => { c.on = s => {
    if (JSON.stringify(s.turn || {}).includes('best')) leak++; if (s.phase !== 'play') return;
    for (const t of ['w', 'b']) { const team = s.players.filter(p => p.team === t), pcs = s.board.filter(b => b[1] === t); if (!team.length) bad.add('camp vide'); for (const p of team) if (!pcs.some(b => b[3].includes(p.id))) bad.add('joueur sans pièce'); for (const b of pcs) if (!b[3].length || b[3].some(o => !team.some(p => p.id === o))) bad.add('propriétaire inconnu'); }
    if (s.players.some(p => p.bot)) bad.add('bot présent'); const t = s.turn; if (!t) return;
    if (t.pid !== c.id) { if (t.cand) leak++; return; } if (!t.cand || !t.cand.length) return bad.add('rien à jouer');
    if (t.cand.length > LIT) bad.add('trop de pièces allumées'); for (const k of t.cand) { const b = s.board.find(x => x[0] === k.sq); if (!b || b[3][b[4]] !== c.id) bad.add('pièce allumée pas à moi'); if (!k.dest.length) bad.add('pièce bloquée allumée'); }
    const key = (s.last ? s.last.n : 0) + t.cand.map(k => k.sq).join(); if (c.key === key) return; c.key = key; lit[t.cand.length] = (lit[t.cand.length] || 0) + 1; played++;
    const k = t.cand[Math.floor(Math.random() * t.cand.length)], d = k.dest[Math.floor(Math.random() * k.dest.length)]; c.send({ t: 'play', from: k.sq, to: d.to, promo: 'q' }); }; return c; };
  const h = watch(await cl('Hôte')); P.push(h); h.send({ t: 'host', name: 'Hôte', opts: { lvl: LVL } }); await wait(() => h.s, 9000);
  for (let i = 1; i < n; i++) { const c = watch(await cl('J' + i)); c.send({ t: 'join', code: h.code, name: 'J' + i }); await wait(() => c.s, 9000); P.push(c); }
  h.send({ t: 'start' }); await wait(() => h.s.phase === 'play', 9000); let moves = 0;
  if (n > 3) { await wait(() => h.s.phase === 'end' || (h.s.last || {}).n > 6, 60000); P[1].send({ t: 'leave' }); await wait(() => h.s.phase === 'end' || (h.s.last || {}).n > 12, 60000); const c = watch(await cl('Retard')); c.send({ t: 'join', code: h.code, name: 'Retard' }); P.push(c); await wait(() => h.s.phase === 'end' || (h.s.last || {}).n > 18, 60000); P[2].w.terminate(); moves = 1; }
  await wait(() => h.s.phase === 'end', 280000); const s = h.s, r = s.report;
  console.log(n + ' joueurs', s.result.why, r.moves.length + ' demi-coups', 'allumées', JSON.stringify(lit), 'incohérences', [...bad], 'fuite', leak, moves ? '(départ, arrivée, coupure)' : '', 'piégé', (r.players.find(p => p.id === r.trap) || {}).name, JSON.stringify(r.players[0]));
  P.forEach(c => c.w.close());
}
(async () => { await Promise.all(process.argv.slice(2).map(a => game(+a).catch(e => console.log(a, 'ÉCHEC', e.message)))); process.exit(); })();
