// ---------------------------------------------------------------------------
// Boum Échecs — jeu à part de LeBoum (leboum.fr/echecs), 1v1 à 16v16.
// Stockfish choisit la pièce qui doit bouger, le joueur qui la contrôle choisit
// la case. Tout est ici : salons, recherche de partie, règles, bots. Il partage
// seulement la porte WebSocket du serveur (chemin /echecs).
// ---------------------------------------------------------------------------
const crypto = require('crypto');
const E = require('./engine');
const { Room } = require('./room');
const rooms = new Map(), clients = new Set();
const ABC = 'ABCDEFGHJKLMNPRSTUVWXYZ'; const code = () => { let c; do c = Array.from({ length: 4 }, () => ABC[crypto.randomInt(ABC.length)]).join(''); while (rooms.has(c)); return c; };
const open = (opts, auto) => { if (rooms.size >= 300) return null; const r = new Room(code(), opts, auto, x => { rooms.delete(x.code); }); rooms.set(r.code, r); return r; };
const err = (ws, m) => ws.send(JSON.stringify({ t: 'err', m }));
const EMO = ['👏', '😂', '😱', '🔥', '🤔', '😭', '🙏', '💀'];
function list() { return [...rooms.values()].filter(r => (r.auto || r.opts.listed) && r.live().length && r.room4()).slice(0, 30).map(r => ({ code: r.code, size: r.opts.size, secs: r.opts.secs, phase: r.phase, h: r.live().length, max: r.opts.size * 2 })); }
function quick(size) { const ok = [...rooms.values()].filter(r => r.auto && r.live().length && r.room4() && (!size || r.opts.size === size));
  const lob = ok.filter(r => r.phase === 'lobby').sort((a, b) => b.players.length - a.players.length)[0]; if (lob) return lob;
  const run = ok.filter(r => r.phase === 'play' && r.moves.length < 40).sort((a, b) => b.live().length - a.live().length)[0]; return run || open({ size: size || 3 }, true); }
function connect(ws) {
  clients.add(ws);
  ws.alive = true; ws.tok = 20; ws.on('pong', () => ws.alive = true); ws.on('error', () => {});
  const enter = (r, d) => { if (!r) return err(ws, 'Trop de salons sont ouverts, réessaie dans un instant.'); if (ws.room && ws.room !== r) { const o = ws.room.players.find(p => p.id === ws.pid); if (o) ws.room.leave(o); } if (!r.join(ws, d.name, d.token)) err(ws, r.phase === 'end' ? 'Cette partie est terminée.' : 'Ce salon est complet.'); };
  ws.on('message', raw => {
    if (raw.length > 4096) return;
    if (--ws.tok < 0) return; let d; try { d = JSON.parse(raw); } catch (e) { return; } if (!d || typeof d !== 'object') return;
    const r = ws.room, p = r && r.players.find(x => x.id === ws.pid);
    try { switch (d.t) {
      case 'etat': return ws.send(JSON.stringify({ t: 'etat', ...E.etat(), salons: rooms.size, joueurs: clients.size }));
      case 'list': return ws.send(JSON.stringify({ t: 'list', rooms: list(), on: clients.size }));
      case 'quick': return enter(quick(Number.isInteger(d.size) && d.size >= 1 && d.size <= 16 ? d.size : 0), d);
      case 'host': { const x = open({}, false); enter(x, d); if (x && ws.room === x) x.setOpts(x.players[0], d.opts || {}); return; }
      case 'solo': { if (!E.available()) return err(ws, 'Le serveur est plein à craquer, réessaie dans une minute.'); const x = open({ ctrl: ['me', 'team', 'all', 'none'].includes(d.ctrl) ? d.ctrl : 'me', fast: !!d.fast }, false); enter(x, d); if (x && ws.room === x) { x.setOpts(x.players[0], { size: d.size, bots: d.bots, secs: d.secs }); x.solo = true; x.start(); } return; }
      case 'join': { const x = rooms.get(String(d.code || '').toUpperCase()); if (!x) return ws.send(JSON.stringify({ t: 'nope', m: 'Aucun salon avec ce code.' })); return enter(x, d); }
    }
    if (!p) return;
    switch (d.t) {
      case 'leave': return r.leave(p); case 'team': return r.setTeam(p, d.team); case 'opts': return r.setOpts(p, d.opts || {}); case 'ready': return r.ready(p); case 'mix': return r.mix(p); case 'again': return r.again(p); case 'resign': return r.resign(p); case 'ctrl': return r.setCtrl(p, d);
      case 'start': if (!r.auto && p.id === r.host) { if (!E.available()) return err(ws, 'Le serveur est plein à craquer, réessaie dans une minute.'); r.start(); } return;
      case 'kick': { const k = r.players.find(x => x.id === d.id); if (p.id === r.host && k && k !== p && !k.bot && r.phase === 'lobby') { r.send(k, { t: 'kicked' }); r.leave(k); } return; }
      case 'play': return r.play(p, String(d.to), d.promo);
      case 'emo': if (EMO.includes(d.e) && Date.now() - (p.le || 0) > 700) { p.le = Date.now(); r.all({ t: 'emo', id: p.id, e: d.e }); } return;
      case 'chat': { if (!r.opts.chat || r.auto) return; const m = String(d.m || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 140); if (m) r.all({ t: 'chat', id: p.id, name: p.name, team: p.team, m }, r.phase === 'play' ? p.team : null); return; }
    } } catch (e) { console.error('message', d.t, e); }
  });
  ws.on('close', () => { clients.delete(ws); if (ws.room) ws.room.off(ws); });
}
setInterval(() => { for (const ws of clients) ws.tok = Math.min(20, ws.tok + 8); }, 1000).unref();
setInterval(() => { for (const ws of clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); } }, 20000).unref();
module.exports = { connect, stop: () => E.stop(), count: () => rooms.size };
