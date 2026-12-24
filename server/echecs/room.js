const { Chess } = require('chess.js'); const E = require('./engine'); const crypto = require('crypto');
const FR = { k: 'R', q: 'D', r: 'T', b: 'F', n: 'C' };
const frSan = s => s.replace(/[KQRBN]/g, c => FR[c.toLowerCase()]);
const win = cp => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Math.max(-1500, Math.min(1500, cp)))) - 1);
const accOf = l => Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * l) - 3.1669));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[crypto.randomInt(a.length)];
const other = t => t === 'w' ? 'b' : 'w';
const BOTS = ['Zéphyr', 'Moka', 'Pixel', 'Brume', 'Tango', 'Olive', 'Cobalt', 'Nougat', 'Ficelle', 'Orage', 'Biscotte', 'Quartz', 'Pépin', 'Mistral', 'Radis', 'Comète', 'Tilleul', 'Basile', 'Praline', 'Corail', 'Silex', 'Noisette', 'Griotte', 'Boréal', 'Papaye', 'Ardoise', 'Cannelle', 'Lupin', 'Vanille', 'Turbo', 'Sésame', 'Domino'];
/* Pièces allumées à ton tour : une bonne, les autres sont des pièges. */
const AIDE = { facile: 2, normal: 4, difficile: 99 };
const MAX = 16, REVIENS = 60000; // joueurs par camp ; délai pour se reconnecter
const NIVEAU = { facile: 1.7, moyen: 1, fort: .4 };
/* Caractère des bots. T : part de hasard (en centipions) ; ms : temps de réflexion ; bias : ce qui
   l'attire ou lui fait peur, ajouté à l'avis de Stockfish ; oubli : chance de jouer n'importe quoi. */
const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const avance = m => m.piece === 'k' ? 0 : (m.to[1] - m.from[1]) * (m.color === 'w' ? 1 : -1);
/* Balade du roi : le sortir sans échec ni roque alors qu'il reste assez de pièces pour l'attaquer.
   Même un débutant évite, donc aucun caractère ne le fait sauf si c'est le coup de Stockfish. */
const balade = (m, c) => m.piece === 'k' && !/[kq]/.test(m.flags) && !c.isCheck() && c.board().flat().filter(x => x && x.color !== m.color && x.type !== 'p' && x.type !== 'k').reduce((n, x) => n + VAL[x.type], 0) > 12;
/* Un bot peut se tromper selon son caractère, jamais jeter la partie : perte maximale par coup, en centipions. */
const LIMITE = 180;
const STYLES = {
  cerveau: { T: 20, ms: [1500, 3500] },
  debutant: { T: 650, ms: [1200, 3200], oubli: .15 },
  fonceur: { T: 80, ms: [700, 1600], bias: m => (m.captured ? 220 : 0) + (/[+#]/.test(m.san) ? 300 : 0) + 70 * avance(m) },
  froussard: { T: 80, ms: [1800, 4000], bias: (m, c) => (c.isAttacked(m.to, m.color === 'w' ? 'b' : 'w') ? -320 : 0) - 70 * avance(m) },
  gourmand: { T: 80, ms: [900, 2000], bias: m => m.captured ? 260 + 60 * VAL[m.captured] : 0 },
  reveur: { T: 60, ms: [4000, 8000], oubli: .25 },
  presse: { T: 330, ms: [300, 700] },
};
const SPEED = +(process.env.SPEED || 1); // accélère les attentes pendant les tests
let NID = 1;

class Room {
  constructor(code, opts, auto, onEmpty) {
    Object.assign(this, { code, auto, onEmpty, phase: 'lobby', players: [], names: {}, meta: {}, host: null, gen: 0, born: Date.now() });
    this.opts = { size: 3, secs: 40, lvl: 'normal', chat: false, bots: 'moyen', listed: false, ...opts };
  }
  humans(t) { return this.players.filter(p => !p.bot && (!t || p.team === t)); }
  live() { return this.humans().filter(p => p.on); }
  team(t) { return this.players.filter(p => p.team === t); }
  room4() { return !this.solo && this.humans().length < MAX * 2 && (this.phase === 'lobby' || this.phase === 'play'); }
  by(id) { return this.players.find(p => p.id === id); }

  /* ---------- entrées et sorties ---------- */
  join(ws, name, token) {
    let p = token && this.players.find(x => x.token === token);
    if (p) { if (p.ws && p.ws !== ws) try { p.ws.send('{"t":"kicked"}'); p.ws.room = null; p.ws.close(); } catch (e) {} p.ws = ws; p.on = true; p.away = false; p.miss = 0; clearTimeout(p.gone); if (name) this.names[p.id] = p.name = this.uniq(name, p); }
    else {
      if (this.phase === 'end' || (this.solo && this.players.length)) return null;
      const ts = ['w', 'b'].filter(t => this.team(t).length < MAX); if (!ts.length) return null;
      ts.sort((a, b) => this.team(a).length - this.team(b).length || Math.random() - .5);
      p = { id: NID++, token: crypto.randomBytes(12).toString('hex'), team: ts[0], ws, on: true, bot: false, miss: 0, ready: false }; p.name = this.uniq(name, p);
      this.players.push(p); this.names[p.id] = p.name;
      if (this.phase === 'play') { this.welcome(p); this.say(`${p.name} arrive chez les ${p.team === 'w' ? 'Bleus' : 'Oranges'}`); }
    }
    if (!this.auto && (!this.host || !this.players.some(x => x.id === this.host && x.on))) this.host = p.id;
    ws.room = this; ws.pid = p.id; clearTimeout(this.kill);
    this.send(p, { t: 'joined', code: this.code, token: p.token, id: p.id });
    if (this.auto && this.phase === 'lobby' && this.live().length > 1) this.countdown(this.players.length >= MAX * 2 ? 3 : 25);
    if (this.turn && this.turn.pid === p.id && this.left() < 8000 * SPEED) this.arm(8000 * SPEED);
    this.push(); return p;
  }
  uniq(name, me) { let n = String(name || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 14) || 'Joueur', b = n, i = 2; while (this.players.some(x => x !== me && x.name.toLowerCase() === n.toLowerCase())) n = b.slice(0, 12) + ' ' + i++; return n; }
  /* un joueur arrive en cours de partie : il prend sa part à ceux qui ont le plus de pièces */
  welcome(p) {
    const busy = new Set(this.turn ? this.turn.cand.map(x => x.sq) : []), mine = [...this.pieces].filter(([, x]) => x.color === p.team), want = Math.max(1, Math.floor(mine.length / this.team(p.team).length));
    for (let i = 0; i < want; i++) {
      const cnt = {}; mine.forEach(([, x]) => x.owners.forEach(o => cnt[o] = (cnt[o] || 0) + 1));
      const free = mine.filter(([sq, x]) => !busy.has(sq) && x.owners.length === 1 && x.owners[0] !== p.id && cnt[x.owners[0]] > Math.max(1, i)); if (!free.length) break;
      const top = Math.max(...free.map(([, x]) => cnt[x.owners[0]])), x = pick(free.filter(([, y]) => cnt[y.owners[0]] === top))[1]; x.owners = [p.id]; x.k = 0;
    }
    this.regive(p.id);
  }
  /* un joueur part : ses pièces vont à ceux de son camp qui en ont le moins */
  scatter(p) {
    const mates = this.team(p.team); if (!mates.length) return;
    const cnt = {}; mates.forEach(m => cnt[m.id] = 0); for (const x of this.pieces.values()) x.owners.forEach(o => { if (o in cnt) cnt[o]++; });
    for (const x of shuffle([...this.pieces.values()].filter(y => y.owners.includes(p.id)))) {
      const cur = x.owners[x.k % x.owners.length]; x.owners = x.owners.filter(o => o !== p.id);
      if (!x.owners.length) { const l = shuffle([...mates]).sort((a, b) => (a.on ? 0 : 1) - (b.on ? 0 : 1) || cnt[a.id] - cnt[b.id])[0]; x.owners = [l.id]; cnt[l.id]++; }
      x.k = Math.max(0, x.owners.indexOf(cur));
    }
  }
  /* le caractère le moins présent dans l'équipe, pour que les bots soient tous différents */
  style(t) { const n = {}; for (const p of this.team(t)) if (p.st) n[p.st] = (n[p.st] || 0) + 1; const k = shuffle(Object.keys(STYLES)); return k.sort((a, b) => (n[a] || 0) - (n[b] || 0))[0]; }
  /* ce joueur est-il joué par l'ordinateur ? En solo, l'hôte choisit qui il contrôle. */
  auto1(p) { const h = this.solo && this.by(this.host); if (!h) return !!p.bot; const v = this.opts.ctrl; return v === 'none' || (v === 'all' ? false : v === 'team' ? p.team !== h.team : p.bot); }
  setCtrl(p, d) { if (!this.solo || p.id !== this.host) return; if (['me', 'team', 'all', 'none'].includes(d.v)) this.opts.ctrl = d.v; if (typeof d.fast === 'boolean') this.opts.fast = d.fast;
    if (this.turn) { clearTimeout(this.botT); const q = this.players.find(x => x.id === this.turn.pid); this.arm(Math.max(this.left(), 10000 * SPEED)); if (this.auto1(q)) this.botSoon(q); } this.push(); }
  newBot(t) { const used = new Set(this.players.map(p => p.name)), n = pick(BOTS.filter(x => !used.has(x)).concat(used.size >= 32 ? ['Bot'] : [])); const p = { id: NID++, name: n, team: t, bot: true, on: true, miss: 0, st: this.style(t) }; this.names[p.id] = n; this.meta[p.id] = { bot: true, st: p.st }; return p; }
  off(ws) { const p = this.players.find(x => x.id === ws.pid && x.ws === ws); if (!p) return; p.on = false; p.ws = null;
    if (!this.solo && (this.phase === 'lobby' || this.phase === 'play')) { const d = this.phase === 'lobby' ? 20000 : REVIENS; if (this.phase === 'play') this.say(this.team(p.team).length > 1 ? `${p.name} est déconnecté` : `${p.name} a 60 secondes pour revenir`); p.gone = setTimeout(() => this.leave(p), d * SPEED); }
    this.fixHost(); this.idle(); this.push(); }
  leave(p) { clearTimeout(p.gone); const i = this.players.indexOf(p); if (i < 0) return; if (p.ws) p.ws.room = null; p.on = false;
    if (this.solo) return this.destroy();
    this.players.splice(i, 1);
    if (this.phase === 'play') {
      if (!this.team(p.team).length) return this.finish(other(p.team), `${p.name} est parti`);
      this.scatter(p); this.say(`${p.name} est parti, ses pièces sont partagées`);
      if (this.turn && this.turn.pid === p.id) { this.gen++; clearTimeout(this.timer); this.think(); }
    } else if (this.auto && this.live().length < 2) { clearTimeout(this.cd); this.cdAt = 0; }
    this.fixHost(); this.idle(); this.push(); }
  fixHost() { if (this.auto) return; const h = this.players.find(p => p.id === this.host); if (h && h.on) return; const n = this.live()[0]; if (n) this.host = n.id; else if (!h) this.host = null; }
  idle() { if (this.live().length) return; clearTimeout(this.kill); this.kill = setTimeout(() => { if (!this.live().length) this.destroy(); }, 60000 * SPEED); }
  destroy() { this.gen++; this.phase = 'dead'; [this.timer, this.botT, this.cd, this.kill].forEach(clearTimeout); this.players.forEach(p => clearTimeout(p.gone)); this.onEmpty(this); }

  /* ---------- salon ---------- */
  countdown(s) { const at = Date.now() + s * 1000 * SPEED; if (this.cdAt && this.cdAt <= at) return; clearTimeout(this.cd); this.cdAt = at; this.cd = setTimeout(() => { this.cdAt = 0; if (this.phase !== 'lobby' || this.live().length < 2) return; if (E.available()) this.start(); else { this.all({ t: 'err', m: 'Le serveur est plein à craquer, on réessaie dans 15 secondes.' }); this.countdown(15); this.push(); } }, s * 1000 * SPEED); }
  setTeam(p, t) { if (this.phase !== 'lobby' || !['w', 'b'].includes(t) || p.team === t) return; if (this.team(t).length >= MAX) return this.send(p, { t: 'err', m: 'Cette équipe est complète.' }); p.team = t; this.push(); }
  setOpts(p, o) { if (this.phase !== 'lobby' || this.auto || p.id !== this.host) return; const c = this.opts;
    if (Number.isInteger(o.size) && o.size >= 1 && o.size <= MAX) c.size = o.size; // nombre de places en solo
    if ([20, 30, 40, 60, 90].includes(o.secs)) c.secs = o.secs; if (typeof o.chat === 'boolean') c.chat = o.chat; if (typeof o.listed === 'boolean') c.listed = o.listed; if (AIDE[o.lvl]) c.lvl = o.lvl; if (NIVEAU[o.bots]) c.bots = o.bots; this.push(); }
  ready(p) { if (!this.auto || this.phase !== 'lobby') return; p.ready = !p.ready; if (this.live().length > 1 && this.live().every(x => x.ready) && E.available()) this.start(); else this.push(); }
  mix(p) { if (this.phase !== 'lobby' || p.id !== this.host) return; const a = shuffle([...this.players]); a.forEach((x, i) => x.team = i % 2 ? 'b' : 'w'); this.push(); }
  again(p) { if (this.phase !== 'end' || (!this.auto && p.id !== this.host)) return; this.phase = 'lobby'; this.players = this.players.filter(x => !x.bot && x.on); this.players.forEach(x => x.ready = false); this.cdAt = 0; this.fixHost(); if (this.solo) return this.start(); if (this.auto && this.live().length > 1) this.countdown(20); this.push(); }

  /* ---------- partie ---------- */
  start() {
    if (this.phase !== 'lobby') return; clearTimeout(this.cd); this.cdAt = 0; this.gen++;
    this.players.forEach(p => { clearTimeout(p.gone); p.miss = 0; p.away = false; p.resign = false; });
    if (this.solo) { for (const t of ['w', 'b']) while (this.team(t).length < this.opts.size) this.players.push(this.newBot(t)); }
    else { this.players = this.players.filter(p => p.on); for (const [a, b] of [['w', 'b'], ['b', 'w']]) while (this.auto ? this.team(a).length - this.team(b).length > 1 : !this.team(b).length && this.team(a).length > 1) this.team(a).pop().team = b; }
    if (!this.team('w').length || !this.team('b').length) { this.all({ t: 'err', m: 'Il faut au moins un joueur dans chaque camp.' }); return this.push(); }
    this.c = new Chess(); this.pieces = new Map(); this.moves = []; this.last = null; this.news = []; this.result = null; this.report = null; this.turn = null;
    for (const t of ['w', 'b']) { const sq = this.c.board().flat().filter(x => x && x.color === t), own = shuffle([...this.team(t)]); shuffle(sq).forEach((x, i) => this.pieces.set(x.square, { type: x.type, color: t, owners: [own[i % own.length].id], k: 0 })); }
    this.phase = 'play'; this.push(); this.think();
  }
  say(m) { (this.news = this.news || []).push({ n: (this.nn = (this.nn || 0) + 1), m }); if (this.news.length > 6) this.news.shift(); }
  async think() {
    const g = this.gen; this.turn = null; this.thinking = true; this.push();
    const c = this.c, over = c.isGameOver(), t0 = Date.now(), r = over ? null : await E.analyse(c.fen()); if (g !== this.gen) return;
    const last = this.moves[this.moves.length - 1], me = c.turn(), w = over ? (c.isCheckmate() ? 0 : 50) : r ? win(r.cp) : 50;
    if (last) { last.after = 100 - w; last.loss = last.uci === last.best ? 0 : Math.max(0, last.before - last.after); }
    if (over) return this.finish(c.isCheckmate() ? other(me) : null, c.isCheckmate() ? 'Échec et mat' : c.isStalemate() ? 'Pat' : c.isThreefoldRepetition() ? 'Triple répétition' : c.isInsufficientMaterial() ? 'Matériel insuffisant' : 'Règle des 50 coups');
    await new Promise(x => setTimeout(x, Math.max(0, 700 * SPEED - (Date.now() - t0)))); if (g !== this.gen) return;
    const best = r ? r.best : (m => m.from + m.to + (m.promotion || ''))(c.moves({ verbose: true })[0]), sq = best.slice(0, 2), pc = this.pieces.get(sq), pid = pc.owners[pc.k % pc.owners.length], p = this.players.find(x => x.id === pid);
    const cand = await this.traps(pid, sq); if (g !== this.gen) return;
    this.turn = { pid, color: me, cand, best, sq, before: w }; this.thinking = false;
    this.arm(this.opts.secs * 1000 * (p.away ? .3 : 1)); if (this.auto1(p)) this.botSoon(p);
    this.push();
  }
  /* La bonne pièce, plus des pièges crédibles : des pièces du même joueur dont le meilleur coup a
     l'air correct, mais vaut moins que celui de Stockfish. L'ordre est celui de l'échiquier. */
  async traps(pid, good) {
    const c = this.c, by = {}; for (const m of c.moves({ verbose: true })) { const x = this.pieces.get(m.from); if (x.owners[x.k % x.owners.length] === pid) (by[m.from] = by[m.from] || []).push(m); }
    let keep = Object.keys(by).filter(s => s !== good); const n = AIDE[this.opts.lvl] - 1;
    if (keep.length > n) {
      const only = keep.flatMap(s => by[s].map(m => m.from + m.to + (m.promotion || ''))), r = await E.analyse(c.fen(), { only: by[good].map(m => m.from + m.to + (m.promotion || '')).concat(only), multi: 24, depth: 8, ms: 180 }), top = {};
      if (r) for (const l of r.lines) { const s = l.uci.slice(0, 2); if (!(s in top)) top[s] = l.cp; }
      const ref = top[good] ?? (r && r.lines[0] ? r.lines[0].cp : 0), rank = s => { if (!(s in top)) return 5000 + Math.random(); const d = ref - top[s] + (by[s].every(m => balade(m, c)) ? 600 : 0); return d < 35 ? 900 - d : d; }; // presque aussi bon : injuste, donc en dernier recours
      keep = keep.map(s => [rank(s), s]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
    }
    return [good, ...keep].sort().map(s => { const d = {}; for (const m of by[s]) d[m.to] = { to: m.to, cap: !!m.captured, promo: !!m.promotion || !!(d[m.to] || {}).promo }; return { sq: s, type: this.pieces.get(s).type, dest: Object.values(d) }; });
  }
  left() { return this.turn ? Math.max(0, this.turn.endsAt - Date.now()) : 0; }
  arm(ms) { clearTimeout(this.timer); const g = this.gen, t = this.turn; t.total = Math.max(t.total || 0, ms); t.endsAt = Date.now() + ms;
    this.timer = setTimeout(() => { if (g !== this.gen || this.turn !== t) return; const p = this.players.find(x => x.id === t.pid); if (p && !p.bot) { p.miss++; if (p.miss >= 2) p.away = true; } const d = pick(t.cand.find(x => x.sq === t.sq).dest); if (p) this.say(`Temps écoulé, ${p.name} joue au hasard`); this.apply(t.sq, d.to, d.promo ? 'q' : undefined, true); }, ms); }
  botSoon(p, ms) {
    clearTimeout(this.botT); const g = this.gen, t = this.turn, s = STYLES[p.st] || STYLES.cerveau, f = NIVEAU[this.opts.bots], ok = () => g === this.gen && this.turn === t && this.auto1(p);
    const wait = ms || Math.min((s.ms[0] + Math.random() * (s.ms[1] - s.ms[0])) * (this.opts.fast ? .3 : 1), this.opts.secs * 500);
    this.botT = setTimeout(async () => {
      if (!ok()) return; let m = null;
      const squares = t.cand.map(x => x.sq), many = t.cand.length > 1 || t.cand[0].dest.length > 1;
      if (many) { const reve = Math.random() < (s.oubli || 0) * f;
        const c = this.c, L = c.moves({ verbose: true }).filter(x => squares.includes(x.from)), by = {}; L.forEach(x => by[x.from + x.to + (x.promotion || '')] = x); const only = Object.keys(by);
        const r = await E.analyse(c.fen(), { only, multi: Math.min(24, only.length), depth: 10, ms: 150 }); if (!ok()) return;
        if (r && r.lines.length) { const max = Math.max(...r.lines.map(l => l.cp)); r.lines = r.lines.filter(l => l.cp >= max - LIMITE * Math.max(1, f)); }
        if (r && r.lines.length) { const v = r.lines.map((l, i) => { const x = by[l.uci]; return l.cp + (x && s.bias ? s.bias(x, c) * f : 0) - (x && l.cp < r.lines[0].cp && balade(x, c) ? 1500 : 0) + (x && /[kq]/.test(x.flags) ? 80 * f : 0); }), top = Math.max(...v), ws = v.map(x => reve ? (x > top - 1000 ? 1 : 0) : Math.exp(Math.max(-30, (x - top) / (s.T * f)))); let x = Math.random() * ws.reduce((a, b) => a + b, 0); m = (r.lines.find((l, i) => (x -= ws[i]) <= 0) || r.lines[0]).uci; }
      }
      if (!m) { const c = this.c, L = c.moves({ verbose: true }).filter(x => squares.includes(x.from)), sage = L.filter(x => !balade(x, c)), x = pick(sage.length ? sage : L); m = x.from + x.to + (x.promotion ? 'q' : ''); } this.apply(m.slice(0, 2), m.slice(2, 4), m[4]); }, wait * SPEED); }
  /* petites réactions des bots, comme de vrais joueurs */
  react(id, l, chance) { const p = this.players.find(x => x.id === id); if (!p || !p.bot || Math.random() > chance || (this.opts.ctrl === 'all')) return; const g = this.gen; setTimeout(() => { if (g === this.gen) this.all({ t: 'emo', id, e: pick(l) }); }, (400 + Math.random() * 900) * SPEED); }
  /* p joue-t-il le tour en cours ? */
  holds(p) { const t = this.turn; return !!t && (this.solo ? p.id === this.host && !this.auto1(this.by(t.pid)) : t.pid === p.id); }
  play(p, from, to, promo) { const t = this.turn; if (this.phase !== 'play' || !this.holds(p)) return; const k = t.cand.find(x => x.sq === from), d = k && k.dest.find(x => x.to === to); if (!d) return; p.miss = 0; p.away = false; this.apply(from, to, d.promo ? (['q', 'r', 'b', 'n'].includes(promo) ? promo : 'q') : undefined); }
  apply(from, to, promo, late) {
    const t = this.turn, c = this.c; clearTimeout(this.timer); clearTimeout(this.botT);
    const bc = new Chess(c.fen()), bm = bc.move({ from: t.best.slice(0, 2), to: t.best.slice(2, 4), promotion: t.best[4] }), m = c.move({ from, to, promotion: promo });
    const csq = m.isEnPassant() ? m.to[0] + m.from[1] : m.to, dead = m.captured ? this.pieces.get(csq) : null; if (dead) this.pieces.delete(csq);
    const pc = this.pieces.get(m.from); this.pieces.delete(m.from); this.pieces.set(m.to, pc); if (m.promotion) pc.type = m.promotion;
    if (m.isKingsideCastle() || m.isQueensideCastle()) { const r = m.from[1], a = (m.isKingsideCastle() ? 'h' : 'a') + r, b = (m.isKingsideCastle() ? 'f' : 'd') + r; this.pieces.set(b, this.pieces.get(a)); this.pieces.delete(a); }
    pc.k = (pc.k + 1) % pc.owners.length;
    this.moves.push({ san: frSan(m.san), best: t.best, bestSan: frSan(bm.san), uci: m.lan, pid: t.pid, color: t.color, before: t.before, late: !!late, lit: t.cand.length, good: from === t.sq });
    this.last = { from: m.from, to: m.to, san: frSan(m.san), cap: !!m.captured, castle: m.isKingsideCastle() || m.isQueensideCastle(), n: this.moves.length, pid: t.pid, late: !!late, check: c.isCheck() };
    if (dead) { const v = VAL[dead.type]; this.react(t.pid, ['😂', '🔥', '👏'], v > 1 ? .45 : .1); this.react(dead.owners[0], ['😭', '😱', '💀'], v > 1 ? .55 : .12); }
    if (dead) for (const o of dead.owners) this.regive(o);
    this.think();
  }
  /* un joueur sans pièce en reçoit une ; s'il n'y en a pas de libre, il en partage une à tour de rôle */
  regive(id) { const p = this.players.find(x => x.id === id); if (!p) return; const mine = [...this.pieces.values()].filter(x => x.color === p.team); if (mine.some(x => x.owners.includes(id))) return;
    const cnt = {}; mine.forEach(x => x.owners.forEach(o => cnt[o] = (cnt[o] || 0) + 1)); const max = Math.max(...Object.values(cnt)); const N = { p: 'un pion', n: 'un cavalier', b: 'un fou', r: 'une tour', q: 'une dame', k: 'le roi' };
    const free = max >= 2 ? mine.filter(x => x.owners.length === 1 && cnt[x.owners[0]] === max) : [];
    if (free.length) { const x = pick(free), d = this.names[x.owners[0]]; x.owners = [id]; x.k = 0; this.say(`${p.name} reçoit ${N[x.type]} de ${d}`); }
    else { const lo = Math.min(...mine.map(x => x.owners.length)), x = pick(mine.filter(y => y.owners.length === lo)), d = this.names[x.owners[0]]; x.owners.push(id); this.say(`${p.name} partage ${N[x.type]} avec ${d}`); } }
  resign(p) { if (this.phase !== 'play') return; p.resign = !p.resign; const h = this.humans(p.team).filter(x => x.on), n = h.filter(x => x.resign).length; if (n > h.length / 2) { this.finish(other(p.team), 'Abandon'); } else { this.say(`${p.name} ${p.resign ? 'veut' : 'ne veut plus'} abandonner (${n}/${Math.floor(h.length / 2) + 1})`); this.push(); } }
  finish(winner, why) {
    this.gen++; [this.timer, this.botT].forEach(clearTimeout); this.turn = null; this.thinking = false; this.phase = 'end'; this.result = { winner, why };
    const st = {}; for (const m of this.moves) { if (m.loss == null) continue; const s = st[m.pid] = st[m.pid] || { id: m.pid, name: this.names[m.pid], team: m.color, bot: false, ...this.meta[m.pid], n: 0, hit: 0, pn: 0, ph: 0, sum: 0 }; s.n++; if (m.lit > 1 && !m.late) { s.pn++; if (m.good) s.ph++; } if (!m.late) { s.sum += accOf(m.loss); if (m.uci === m.best) s.hit++; } /* coup au hasard : 0 point */ }
    const ps = Object.values(st).map(s => ({ ...s, acc: Math.round(s.sum / s.n) })).sort((a, b) => b.acc - a.acc || b.n - a.n), need = Math.min(4, Math.max(1, ...ps.map(p => p.n))), el = ps.filter(p => p.n >= need);
    this.report = { players: ps.map(({ sum, ...p }) => p), mvp: el[0] ? el[0].id : null, trap: (ps.map(p => [p.pn - p.ph, p.id]).filter(x => x[0] > 1 && !(el[0] && el[0].id === x[1])).sort((a, b) => b[0] - a[0])[0] || [0, null])[1], curve: this.moves.map(m => m.after == null ? null : Math.round(m.color === 'w' ? m.after : 100 - m.after)),
      moves: this.moves.map(m => ({ san: m.san, best: m.bestSan, ok: m.uci === m.best && !m.late, who: this.names[m.pid], late: m.late, trap: m.lit > 1 && !m.good && !m.late, cls: m.loss == null ? '' : m.uci === m.best && !m.late ? 'top' : m.loss < 3 ? 'bon' : m.loss < 10 ? 'inac' : m.loss < 20 ? 'err' : 'gaffe' })) };
    this.push();
  }

  /* ---------- envois ---------- */
  send(p, o) { if (p.ws && p.ws.readyState === 1) p.ws.send(JSON.stringify(o)); }
  all(o, team) { const s = JSON.stringify(o); for (const p of this.players) if (p.ws && p.ws.readyState === 1 && (!team || p.team === team)) p.ws.send(s); }
  push() {
    if (this.phase === 'dead') return; const t = this.turn;
    const st = { t: 'state', code: this.code, auto: this.auto, solo: !!this.solo, phase: this.phase, opts: this.opts, host: this.host, cd: this.cdAt ? Math.max(0, this.cdAt - Date.now()) : 0,
      players: this.players.map(p => ({ id: p.id, name: p.name, team: p.team, bot: p.bot, st: p.st, on: p.on, away: !!p.away, ready: !!p.ready })),
      ...(this.phase === 'play' || this.phase === 'end' ? { board: [...this.pieces].map(([sq, x]) => [sq, x.color, x.type, x.owners, x.k]), last: this.last, news: this.news, thinking: !!this.thinking, side: this.c.turn(), check: this.c.isCheck(),
        turn: t ? { pid: t.pid, color: t.color, left: this.left(), total: t.total } : null } : {}),
      ...(this.phase === 'end' ? { result: this.result, report: this.report } : {}) };
    /* les pièces allumées ne partent qu'à celui qui joue, les autres n'ont aucun indice */
    for (const p of this.players) if (p.ws) this.send(p, t && this.holds(p) ? { ...st, turn: { ...st.turn, cand: t.cand } } : st);
  }
}
module.exports = { Room };
