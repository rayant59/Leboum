// Vérifie que les bots ont vraiment des caractères différents : même position, même pièce, 40 choix chacun.
// Usage : SPEED=0 node server/echecs/caracteres.js
const { Chess } = require('chess.js'); const { Room } = require('./room'); const E = require('./engine');
const POS = [['Dame blanche d1, pion d5 défendu', 'rnbqkb1r/ppp1pppp/5n2/3p4/8/2N5/PPP1PPPP/R1BQKBNR w KQkq - 0 1', 'd1'], ['Cavalier attaqué en e5', 'r1bqkb1r/pppp1ppp/2n2n2/4N3/2B5/8/PPPP1PPP/RNBQK2R w KQkq - 0 1', 'e5']];
(async () => {
  for (const [nom, fen, sq] of POS) { const T = {};
    for (const st of ['cerveau', 'debutant', 'fonceur', 'froussard', 'gourmand', 'reveur', 'presse']) { const n = {};
      for (let i = 0; i < 40; i++) { const r = new Room('TEST', {}, false, () => {}); r.c = new Chess(fen); const d = {}; for (const m of r.c.moves({ square: sq, verbose: true })) d[m.to] = { to: m.to };
        r.solo = true; r.turn = { sq, cand: [{ sq, dest: Object.values(d) }] }; const p = { st, bot: true }; const to = await new Promise(ok => { r.apply = (_, a) => ok(a); r.botSoon(p); }); const m = new Chess(fen).move({ from: sq, to }); n[m.san] = (n[m.san] || 0) + 1; }
      T[st] = Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([s, k]) => `${s} ${Math.round(k * 2.5)}%`).join('  '); }
    console.log(nom); console.table(T); }
  E.stop(); process.exit();
})();
