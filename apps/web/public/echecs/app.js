'use strict';
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const K = k => k === 'name' ? 'sp:playerName' : 'echecs:' + k; // le pseudo est celui de LeBoum
const LS = { g: k => { try { return localStorage.getItem(K(k)); } catch (e) { return null; } }, s: (k, v) => { try { v == null ? localStorage.removeItem(K(k)) : localStorage.setItem(K(k), v); } catch (e) {} } };
const NM = { p: 'Pion', n: 'Cavalier', b: 'Fou', r: 'Tour', q: 'Dame', k: 'Roi' }, POS = { p: 'ton pion', n: 'ton cavalier', b: 'ton fou', r: 'ta tour', q: 'ta dame', k: 'ton roi' };
const img = (c, t) => '/echecs/p/' + c + t.toUpperCase() + '.svg', T = { w: 'Blancs', b: 'Noirs' }, EMO = ['👏', '😂', '😱', '🔥', '🤔', '😭', '🙏', '💀'];
let ws, S = null, me = { id: 0 }, retry = 0, want = null, qsize = +(LS.g('size') || 0), endAt = 0, drop = null, arrows = [], lastN = -1, callKey = '', promoTo = null, snd = LS.g('snd') !== '0', lastNews = 0, drawn = '', sent = '';
const col = id => { const i = S ? S.players.filter(p => p.team === (S.players.find(x => x.id === id) || {}).team).findIndex(p => p.id === id) : 0; return `hsl(${(i * 137.5 + 45) % 360} 78% ${74 - (i % 3) * 6}%)`; };
/* caractère des bots (server/echecs/room.js) : nom affiché, puis ce que ça change */
const ST = { cerveau: ['cerveau', 'trouve presque toujours'], debutant: ['débutant', 'fait ce qu\'il peut'], fonceur: ['tête brûlée', 'attaque sans réfléchir'], froussard: ['froussard', 'recule dès que ça chauffe'], gourmand: ['gourmand', 'mange tout ce qui passe'], reveur: ['tête en l\'air', 'lent, et parfois ailleurs'], presse: ['pile électrique', 'joue trop vite'] };
const bot = p => p.st && ST[p.st] ? ` <small title="${ST[p.st][1]}">${ST[p.st][0]}</small>` : ' <small>bot</small>';
/* qui je contrôle : ma place, ou plus en solo */
const ctl = id => { if (!S.solo) return id === me.id; const v = S.opts.ctrl; return v === 'all' || (v === 'me' ? id === me.id : v === 'team' && P(id).team === P(me.id).team); };
const P = id => S.players.find(p => p.id === id) || { name: '?', id };

/* ---------- sons ---------- */
let AC; const ac = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) {} };
addEventListener('pointerdown', ac, { passive: true });
function tone(f, at, d, type = 'triangle', v = .1) { if (!snd || !AC || AC.state !== 'running') return; const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d); }
const SN = { move: () => { tone(190, 0, .07, 'sine', .35); tone(900, 0, .025, 'square', .03); }, cap: () => { tone(150, 0, .1, 'sine', .4); tone(1300, 0, .04, 'square', .05); }, check: () => { tone(880, 0, .16); tone(1175, .1, .2); }, me: () => { [523, 659, 988].forEach((f, i) => tone(f, i * .09, .28, 'triangle', .16)); }, tick: () => tone(1000, 0, .05, 'square', .05), win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .11, .45, 'triangle', .14)), lose: () => [392, 330, 262].forEach((f, i) => tone(f, i * .16, .45, 'triangle', .12)) };

/* ---------- réseau ---------- */
let wait = null; // clic fait avant la connexion : envoyé dès qu'elle est prête
function send(o) { if (ws && ws.readyState === 1) return ws.send(JSON.stringify(o)); if (/^(quick|host|join|solo)$/.test(o.t)) wait = o; toast('Connexion… on gonfle les ballons.', 8000); }
function connect() {
  ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + (window.WS_HOST || location.hostname + ':1999') + '/echecs');
  ws.onopen = () => { if (retry > 1) toast(''); retry = 0; if (wait) { const o = wait; wait = null; toast(''); send(o); } else if (want) enter(want); else send({ t: 'list' }); };
  ws.onclose = () => { if (retry === 1) toast('Connexion perdue… on regonfle les ballons.', 1e6); setTimeout(connect, Math.min(8000, 400 * 2 ** retry++)); };
  ws.onmessage = e => { const d = JSON.parse(e.data);
    if (d.t === 'state') { S = d; if (d.turn) endAt = performance.now() + d.turn.left; if (d.cd) S.cdAt = performance.now() + d.cd; render(); }
    else if (d.t === 'joined') { toast(''); me.id = d.id; want = { code: d.code, token: d.token }; LS.s('tok', JSON.stringify(want)); history.replaceState(0, '', '/echecs/' + d.code); drawn = ''; lastN = -1; callKey = ''; arrows = []; $('clog').innerHTML = ''; }
    else if (d.t === 'list') rooms(d); else if (d.t === 'err') toast(d.m); else if (d.t === 'nope') { goHome(); toast(d.m); } else if (d.t === 'kicked') { goHome(); toast('Tu n\'es plus dans ce salon.'); }
    else if (d.t === 'emo') emo(d); else if (d.t === 'chat') { const l = $('clog'); l.insertAdjacentHTML('beforeend', `<div><b>${esc(d.name)}</b> ${esc(d.m)}</div>`); while (l.children.length > 60) l.firstChild.remove(); l.scrollTop = 1e6; const lc = $('lchat'); if (lc) { lc.innerHTML = l.innerHTML; lc.scrollTop = 1e6; } } };
}
const nameOk = () => { const n = $('name').value.trim(); if (!n) { $('name').focus(); toast('Choisis un pseudo pour continuer.'); return null; } LS.s('name', n); return n; };
function enter(w) { send({ t: 'join', code: w.code, token: w.token, name: LS.g('name') || '' }); }
function goHome() { S = null; want = null; me.id = 0; LS.s('tok', null); history.replaceState(0, '', '/echecs'); document.title = 'Boum Échecs : les échecs entre potes'; show('home'); if (ws && ws.readyState === 1) send({ t: 'list' }); }
function show(v) { for (const x of ['home', 'lobby', 'game', 'end']) $(x).hidden = x !== v; }
let tt; function toast(m, ms = 3200) { clearTimeout(tt); $('toast').classList.toggle('on', !!m); if (m) { $('toast').textContent = m; tt = setTimeout(() => $('toast').classList.remove('on'), ms); } }

/* ---------- accueil ---------- */
const SZ = [0, 1, 2, 3, 4, 5, 6, 8, 16];
function seg() { $('qsize').innerHTML = SZ.map(n => `<button data-q="${n}" aria-pressed="${n === qsize}">${n ? n + 'v' + n : 'Peu importe'}</button>`).join(''); }
$('qsize').onclick = e => { const b = e.target.closest('[data-q]'); if (b) { qsize = +b.dataset.q; LS.s('size', qsize); seg(); } };
$('quick').onclick = () => { const n = nameOk(); if (n) send({ t: 'quick', size: qsize, name: n }); };
$('solo').onclick = () => { const n = nameOk(); if (n) send({ t: 'solo', name: n, size: qsize || 3, ctrl: LS.g('ctrl') || 'me', fast: LS.g('fast') === '1' }); };
$('host').onclick = () => { const n = nameOk(); if (n) send({ t: 'host', name: n, opts: { size: qsize || 3 } }); };
$('jf').onsubmit = e => { e.preventDefault(); const n = nameOk(), c = $('code').value.trim().toUpperCase(); if (!n) return; if (c.length !== 4) return toast('Un code fait 4 lettres.'); send({ t: 'join', code: c, name: n }); };
function rooms(d) { $('online').textContent = d.on > 1 ? d.on + ' en ligne' : ''; $('rooms').innerHTML = d.rooms.length ? d.rooms.map(r => `<div class="rm"><div><b>${r.size}v${r.size}</b> <span>${r.h} joueur${r.h > 1 ? 's' : ''} sur ${r.max} · ${r.phase === 'lobby' ? 'en attente' : 'en cours'}</span></div><button data-r="${r.code}">Rejoindre</button></div>`).join('') : '<p class="hint">Personne pour l\'instant. Lance une partie, les autres vont rappliquer.</p>'; }
$('rooms').onclick = e => { const b = e.target.closest('[data-r]'), n = b && nameOk(); if (n) send({ t: 'join', code: b.dataset.r, name: n }); };
setInterval(() => { if (!$('home').hidden && ws && ws.readyState === 1 && !document.hidden) send({ t: 'list' }); }, 4000);
$('row16').innerHTML = 'rnbqkbnrpppppppp'.split('').map(t => `<div class="c16"><img src="${img('w', t)}" alt=""></div>`).join('');
{ const c = [...$('row16').children]; let k = 6; const f = () => { c.forEach((x, i) => x.classList.toggle('on', i === k)); k = Math.floor(Math.random() * 16); }; f(); setInterval(() => { if (!$('home').hidden) f(); }, 1700); }

/* ---------- salon ---------- */
function lobby() {
  show('lobby'); const o = S.opts, H = S.host === me.id, my = P(me.id), dis = H ? '' : ' disabled';
  $('lcode').textContent = '';
  const tm = t => { const L = S.players.filter(p => p.team === t), n = o.size - L.length; return `<section class="tm ${t}"><h3>${T[t]} <small>${L.length}/${o.size}</small></h3><ul>${L.map(p => `<li><span class="dot" style="--c:${col(p.id)}"></span><span>${esc(p.name)}</span>${p.id === me.id ? '<span class="tag">toi</span>' : ''}${p.id === S.host ? '<small>hôte</small>' : ''}${p.ready ? '<small>prêt</small>' : ''}${p.on ? '' : '<small>déconnecté</small>'}${H && p.id !== me.id ? `<button data-kick="${p.id}">Retirer</button>` : ''}</li>`).join('')}${n ? `<li class="bot">${n === 1 ? '1 place, un bot sinon' : n + ' places, des bots sinon'}</li>` : ''}</ul>${my.team !== t && n ? `<button class="j" data-team="${t}">Passer chez les ${T[t]}</button>` : ''}</section>`; };
  const per = 16 / o.size, pt = o.size === 16 ? 'une pièce chacun' : Number.isInteger(per) ? per + ' pièces chacun' : Math.floor(per) + ' ou ' + Math.ceil(per) + ' pièces chacun';
  const sel = (k, v, l) => `<label>${l}<select data-o="${k}"${dis}>${v.map(([a, b]) => `<option value="${a}"${String(o[k]) === String(a) ? ' selected' : ''}>${b}</option>`).join('')}</select></label>`;
  const old = $('cin2') && [$('cin2').value, document.activeElement === $('cin2')];
  $('lmain').innerHTML = S.auto
    ? `<div class="lh"><div><h2>${o.size}v${o.size}</h2><span>${pt}</span></div><div><div class="hint" style="margin:0">Départ dans</div><div class="kode" id="cd">…</div></div></div><div class="teams">${tm('w')}${tm('b')}</div><div class="go" style="margin-top:18px"><button class="big" data-ready>${my.ready ? 'Attendre encore' : 'Je suis prêt'}</button></div><p class="hint">La partie démarre dès que tout le monde est prêt, ou à la fin du compte à rebours. Les bots prennent les places vides.</p>`
    : `<div class="lh"><div><h2>${o.size}v${o.size}</h2><span>${pt}</span></div><div><div class="hint" style="margin:0">Code du salon</div><div class="kode">${S.code}</div></div><button data-share>Copier le lien d'invitation</button></div><div class="teams">${tm('w')}${tm('b')}</div>
      <div class="sets">${sel('size', Array.from({ length: 16 }, (_, i) => [i + 1, `${i + 1}v${i + 1}`]), 'Format')}${sel('secs', [[10, '10 secondes'], [20, '20 secondes'], [30, '30 secondes'], [60, '1 minute']], 'Temps par coup')}${sel('bots', [['facile', 'Facile'], ['moyen', 'Moyen'], ['fort', 'Fort']], 'Niveau des bots')}
      <div style="display:grid;gap:12px;align-content:center"><label class="ck"><input type="checkbox" data-o="chat"${o.chat ? ' checked' : ''}${dis}> Discussion entre coéquipiers</label><label class="ck"><input type="checkbox" data-o="listed"${o.listed ? ' checked' : ''}${dis}> Visible dans les salons ouverts</label></div></div>
      ${o.chat ? '<div id="lchat" style="max-height:120px;overflow:auto"></div><form id="cf2" class="line" style="margin-bottom:16px"><input id="cin2" maxlength="140" placeholder="Message au salon" aria-label="Message au salon"><button>Envoyer</button></form>' : ''}
      <div class="go">${H ? '<button class="big" data-start>Lancer la partie</button><button data-mix>Mélanger les équipes</button>' : `<p class="hint">${esc(P(S.host).name)} lance la partie quand tout le monde est là.</p>`}</div>`;
  if ($('lchat')) { $('lchat').innerHTML = $('clog').innerHTML; $('lchat').scrollTop = 1e6; $('cf2').onsubmit = e => { e.preventDefault(); if ($('cin2').value.trim()) send({ t: 'chat', m: $('cin2').value }); $('cin2').value = ''; }; if (old) { $('cin2').value = old[0]; if (old[1]) $('cin2').focus(); } }
}
$('lobby').addEventListener('change', e => { const k = e.target.dataset.o; if (!k) return; send({ t: 'opts', opts: { [k]: e.target.type === 'checkbox' ? e.target.checked : /size|secs/.test(k) ? +e.target.value : e.target.value } }); });
document.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if ('leave' in d) { if (S && S.phase === 'play' && !confirm(S.solo ? 'Quitter la partie ?' : 'Quitter la partie ? Un bot prendra ta place.')) return; send({ t: 'leave' }); goHome(); }
  else if (d.team) send({ t: 'team', team: d.team }); else if (d.kick) send({ t: 'kick', id: +d.kick }); else if ('ready' in d) send({ t: 'ready' }); else if ('start' in d) send({ t: 'start' }); else if ('mix' in d) send({ t: 'mix' }); else if ('again' in d) send({ t: 'again' });
  else if ('share' in d) { const u = location.origin + '/echecs/' + S.code; try { if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ title: 'Boum Échecs', text: 'Rejoins ma partie d\'échecs en équipe', url: u }); else { await navigator.clipboard.writeText(u); toast('Lien copié, envoie-le à tes amis.'); } } catch (x) { if (x.name !== 'AbortError') toast('Lien : ' + u, 9000); } }
  else if (d.ctrl) { LS.s('ctrl', d.ctrl); send({ t: 'ctrl', v: d.ctrl }); } else if ('fast' in d) { LS.s('fast', S.opts.fast ? null : '1'); send({ t: 'ctrl', fast: !S.opts.fast }); }
  else if (d.e) send({ t: 'emo', e: d.e }); else if ('snd' in d) { snd = !snd; LS.s('snd', snd ? '1' : '0'); bar(); } else if ('resign' in d) { if (confirm(S.solo ? 'Abandonner la partie ?' : 'Voter pour abandonner ? Il faut plus de la moitié de ton équipe.')) send({ t: 'resign' }); }
  else if (d.pr) { const to = promoTo; $('promo').hidden = true; if (to) go(to, d.pr); } });
$('promo').onclick = e => { if (e.target === $('promo')) $('promo').hidden = true; };
$('cf').onsubmit = e => { e.preventDefault(); if ($('cin').value.trim()) send({ t: 'chat', m: $('cin').value }); $('cin').value = ''; };

/* ---------- partie ---------- */
const mine = () => S && S.phase === 'play' && S.turn && ctl(S.turn.pid) && sent !== S.turn.sq + (S.last ? S.last.n : 0);
const flip = () => P(me.id).team === 'b';
function sqAt(x, y) { const e = document.elementFromPoint(x, y), s = e && e.closest('#board .sq'); return s ? s.dataset.s : null; }
function game() {
  show('game'); const t = S.turn, my = P(me.id), n = S.last ? S.last.n : 0, isNew = lastN >= 0 && n === lastN + 1, m = mine();
  const key = n + '|' + (t ? t.sq + t.pid : '') + '|' + m + '|' + flip() + '|' + S.board.map(b => b[0] + b[3].join('.') + b[4]).join();
  if (key !== drawn) { drawn = key; board(isNew); }
  if (isNew) { SN[S.last.check ? 'check' : S.last.cap ? 'cap' : 'move'](); arrows = []; arrow(); $('promo').hidden = true; } lastN = n;
  /* annonce */
  const k = t ? n + t.sq + t.pid + ctl(t.pid) : 'think' + n; const c = $('call'), own = t && ctl(t.pid); c.className = own ? 'me' : '';
  const p = t && P(t.pid), sh = t && S.board.find(b => b[0] === t.sq);
  c.innerHTML = t ? `<img class="${dark(t.sq) ? 'bk' : ''}" src="${img(t.color, t.type)}" alt=""><div><div class="big1">${own ? t.pid === me.id ? `À toi ! Joue ${POS[t.type]} ${t.sq}` : `${NM[t.type]} ${t.sq} : joue pour ${esc(p.name)}` : `${NM[t.type]} ${t.sq}, à ${esc(p.name)} de jouer`}</div><div class="sub">${own ? (t.dest.length === 1 ? 'Une seule case possible. Même toi, tu peux trouver.' : 'Stockfish a une case en tête. Il ne dira rien.') : t.color === my.team ? (p.st && ST[p.st] ? cap(ST[p.st][1]) + '.' : 'Ton équipe joue') + (sh[3].length > 1 ? ', pièce partagée à tour de rôle' : '') : (p.st && ST[p.st] ? cap(ST[p.st][1]) + '.' : 'L\'équipe adverse joue')}</div></div><div class="sec" id="sec"></div><div id="tbar"></div>` : `<div><div class="big1">Stockfish regarde l'échiquier…</div><div class="sub">Au tour des ${T[S.side]}</div></div>`;
  if (k !== callKey) { callKey = k; if (own) { if (!S.solo || S.opts.ctrl === 'me') SN.me(); if (navigator.vibrate) navigator.vibrate(120); } }
  document.title = own ? '● À toi de jouer !' : `Boum Échecs : ${S.opts.size}v${S.opts.size}`;
  roster($('tA'), my.team, 'Ton équipe'); roster($('tB'), my.team === 'w' ? 'b' : 'w', 'Adversaires'); if (!$('bar').children.length) bar(); solo();
  const nw = (S.news || []).filter(x => x.n > lastNews - 1).slice(-1)[0]; if (nw) { lastNews = nw.n; $('news').textContent = nw.m; } else if (!(S.news || []).length) { lastNews = 0; $('news').textContent = ''; }
  $('chat').hidden = !S.opts.chat || S.auto; tick();
}
function solo() { const el = $('solob'), o = S.opts; el.hidden = !S.solo; if (!S.solo) return; const k = o.ctrl + o.fast; if (el.dataset.k === k) return; el.dataset.k = k;
  el.innerHTML = '<span>Je joue</span>' + [['me', 'Ma place'], ['team', 'Mon équipe'], ['all', 'Les deux camps'], ['none', 'Je regarde']].map(([v, l]) => `<button data-ctrl="${v}" aria-pressed="${v === o.ctrl}">${l}</button>`).join('') + `<button data-fast aria-pressed="${!!o.fast}">Bots rapides</button>`; }
function bar() { $('bar').innerHTML = EMO.map(e => `<button data-e="${e}" aria-label="Réaction ${e}">${e}</button>`).join('') + `<button class="txt" data-snd>${snd ? 'Couper le son' : 'Remettre le son'}</button><button class="txt" data-resign>Abandonner</button><button class="txt" data-leave>Quitter</button>`; }
const cap = s => s[0].toUpperCase() + s.slice(1);
const dark = s => (s.charCodeAt(0) + +s[1]) % 2 === 0;
function board(anim) {
  const el = $('board'), F = flip(), m = mine(), t = S.turn, at = {}; S.board.forEach(b => at[b[0]] = b); let h = '';
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const s = 'abcdefgh'[F ? 7 - f : f] + (F ? r + 1 : 8 - r), b = at[s], d = m && t.dest.find(x => x.to === s), c = ['sq'];
    if (dark(s)) c.push('d'); if (S.last && (S.last.from === s || S.last.to === s)) c.push('l'); if (S.check && b && b[2] === 'k' && b[1] === S.side) c.push('ck'); if (t && t.sq === s) c.push('call'); if (d) c.push('to', d.cap ? 'cap' : 'q'); if (m && t.sq === s) c.push('mv');
    let o = ''; if (b) { const w = b[3][b[4]], my = b[3].includes(me.id), sh = b[3].length > 1 ? ' +' + (b[3].length - 1) : '', nm = my ? 'Toi' : P(w).name; o = `<div class="p" style="background-image:url(${img(b[1], b[2])})"></div><div class="own${my ? ' me' : ''}" style="--c:${col(w)}" title="${esc(b[3].map(x => P(x).name).join(', '))}"><span class="lg">${esc(nm)}${sh}</span><span class="sh">${esc(my ? 'Toi' : nm.slice(0, 3))}</span></div>`; }
    h += `<div class="${c.join(' ')}" data-s="${s}">${f === 0 ? `<i class="r">${s[1]}</i>` : ''}${r === 7 ? `<i class="f">${s[0]}</i>` : ''}${o}</div>`;
  }
  el.innerHTML = h + '<svg id="arr" viewBox="0 0 8 8"></svg>'; arrow();
  if (anim && S.last) { const L = S.last, D = drop && drop.to === L.to && drop.from === L.from ? drop : null; drop = null; slide(L.to, L.from, D);
    if (L.castle) { const k = L.to[0] === 'g', r = L.to[1]; slide((k ? 'f' : 'd') + r, (k ? 'h' : 'a') + r); } }
}
const cell = s => $('board').querySelector(`[data-s="${s}"]`);
function slide(to, from, D, ms = 200) { const p = cell(to) && cell(to).querySelector('.p'), q = cell(from); if (!p || !q || matchMedia('(prefers-reduced-motion:reduce)').matches) return; const a = p.getBoundingClientRect(), b = q.getBoundingClientRect();
  const x = D ? D.x - a.left - a.width / 2 : b.left - p.parentNode.getBoundingClientRect().left, y = D ? D.y - a.top - a.height / 2 : b.top - p.parentNode.getBoundingClientRect().top;
  p.style.zIndex = 9; p.animate([{ transform: `translate(${x}px,${y}px)` + (D ? ' scale(1.15)' : '') }, { transform: 'none' }], { duration: D ? 90 : ms, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => p.style.zIndex = ''; }
function go(to, promo) { if (!mine()) return; const t = S.turn, d = t.dest.find(x => x.to === to); if (!d) return; if (d.promo && !promo) { promoTo = to; $('promo').innerHTML = '<div>' + ['q', 'r', 'b', 'n'].map(x => `<button data-pr="${x}" aria-label="${NM[x]}"><img src="${img(t.color, x)}" alt=""></button>`).join('') + '</div>'; $('promo').hidden = false; return; }
  send({ t: 'play', to, promo }); if (!ws || ws.readyState !== 1) return; sent = t.sq + (S.last ? S.last.n : 0);
  /* affichage immédiat, le serveur confirme ensuite */
  const a = cell(t.sq), b = cell(to); if (a && b) { b.querySelectorAll('.p,.own').forEach(x => x.remove()); a.querySelectorAll('.p,.own').forEach(x => b.append(x)); slide(to, t.sq, drop); drop = { from: t.sq, to, x: b.getBoundingClientRect().left + b.offsetWidth / 2, y: b.getBoundingClientRect().top + b.offsetHeight / 2 }; $('board').querySelectorAll('.to,.mv').forEach(x => x.classList.remove('to', 'mv')); } }
$('board').addEventListener('pointerdown', e => {
  const s = e.target.closest('.sq'); if (!s) return; const q = s.dataset.s;
  if (e.button === 2) { const up = v => { removeEventListener('pointerup', up); const z = sqAt(v.clientX, v.clientY); if (!z) return; const i = arrows.findIndex(a => a[0] === q && a[1] === z); i >= 0 ? arrows.splice(i, 1) : arrows.push([q, z]); arrow(); }; addEventListener('pointerup', up); return; }
  if (e.button) return; if (arrows.length) { arrows = []; arrow(); }
  if (!mine()) return; if (s.classList.contains('to')) { drop = null; go(q); return; } if (q !== S.turn.sq) return; e.preventDefault(); try { e.target.releasePointerCapture(e.pointerId); } catch (x) {}
  const pc = s.querySelector('.p'), r = pc.getBoundingClientRect(), g = document.createElement('div'); g.className = 'drag'; g.style.cssText = `width:${r.width * 1.15}px;height:${r.height * 1.15}px;background-image:${pc.style.backgroundImage}`; let on = false;
  const mv = v => { if (!on && Math.hypot(v.clientX - e.clientX, v.clientY - e.clientY) < 5) return; if (!on) { on = true; document.body.append(g); pc.style.opacity = .25; } g.style.left = v.clientX - r.width * .575 + 'px'; g.style.top = v.clientY - r.height * .575 + 'px'; };
  const up = v => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); g.remove(); pc.style.opacity = ''; if (!on) return; const z = v.type === 'pointerup' ? sqAt(v.clientX, v.clientY) : null;
    drop = { from: q, to: z, x: v.clientX, y: v.clientY }; if (z && mine() && S.turn.dest.some(d => d.to === z)) go(z); else { if (cell(q)) slide(q, q, drop); drop = null; } };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
});
$('board').addEventListener('contextmenu', e => e.preventDefault());
function arrow() { const v = $('arr'); if (!v) return; const F = flip(), xy = s => { const f = s.charCodeAt(0) - 97, r = +s[1] - 1; return [F ? 7.5 - f : f + .5, F ? r + .5 : 7.5 - r]; };
  v.innerHTML = arrows.map(([a, b]) => { const [x, y] = xy(a), [X, Y] = xy(b); if (a === b) return `<circle cx="${x}" cy="${y}" r=".44" fill="none" stroke="#FF4D8D" stroke-width=".08"/>`; const d = Math.hypot(X - x, Y - y), u = (X - x) / d, w = (Y - y) / d, ex = X - u * .3, ey = Y - w * .3; return `<g fill="#FF4D8D" stroke="#FF4D8D" opacity=".85"><line x1="${x + u * .3}" y1="${y + w * .3}" x2="${ex}" y2="${ey}" stroke-width=".16"/><path stroke="none" d="M${X} ${Y}L${ex - w * .22} ${ey + u * .22}L${ex + w * .22} ${ey - u * .22}z"/></g>`; }).join(''); }
function roster(el, t, title) { const L = S.players.filter(p => p.team === t), o = {}; S.board.forEach(b => b[3].forEach(i => (o[i] = o[i] || []).push(b))); const st = el.scrollTop, em = [...el.querySelectorAll('.emo')].map(e => [e.closest('.pl').dataset.p, e]);
  el.innerHTML = `<h3>${title}, ${T[t]}</h3>` + L.map(p => `<div class="pl${S.turn && S.turn.pid === p.id ? ' t' : ''}${p.on ? '' : ' off'}${p.id === me.id ? ' me' : ''}" data-p="${p.id}"><span class="dot" style="--c:${col(p.id)}"></span><span class="nm">${esc(p.name)}${p.bot ? bot(p) : !p.on ? ' <small>déconnecté</small>' : p.away ? ' <small>absent</small>' : ''}</span><span class="ps">${(o[p.id] || []).sort((a, b) => 'kqrbnp'.indexOf(a[2]) - 'kqrbnp'.indexOf(b[2])).map(b => `<img src="${img(b[1], b[2])}" alt="${NM[b[2]]}" title="${NM[b[2]]} ${b[0]}">`).join('')}</span></div>`).join('');
  em.forEach(([i, e]) => { const x = el.querySelector(`[data-p="${i}"]`); if (x) x.append(e); }); el.scrollTop = st; }
function emo(d) { const r = document.querySelector(`.pl[data-p="${d.id}"]`), add = (x, c) => { if (!x) return; const e = document.createElement('span'); e.className = 'emo'; e.textContent = d.e; x.append(e); setTimeout(() => e.remove(), 2000); }; add(r); }
let lastSec = 0; function tick() { if (S && S.cdAt && $('cd')) $('cd').textContent = Math.max(0, Math.ceil((S.cdAt - performance.now()) / 1000)) + ' s'; if (!S || S.phase !== 'play' || !S.turn || !$('sec')) return; const l = Math.max(0, endAt - performance.now()), s = Math.ceil(l / 1000); $('sec').textContent = s; $('tbar').style.transform = `scaleX(${Math.min(1, l / S.turn.total)})`; const hot = s <= 5 && mine(); $('call').classList.toggle('hot', hot); if (hot && s !== lastSec && s > 0) SN.tick(); lastSec = s; }
setInterval(tick, 100);

/* ---------- fin de partie ---------- */
let endKey = '';
function end() {
  const k = S.code + S.report.moves.length + S.result.why; show('end'); document.title = 'Boum Échecs : fini !'; const my = P(me.id), w = S.result.winner, R = S.report, c = R.curve.map((v, i) => v == null ? 50 : v), n = Math.max(1, c.length - 1);
  if (endKey !== k) { endKey = k; w && w !== my.team ? SN.lose() : SN.win(); scrollTo(0, 0); }
  const mvp = R.players.find(p => p.id === R.mvp), d = c.map((v, i) => `${(i / n * 100).toFixed(2)} ${(100 - v).toFixed(1)}`).join(' L'), y = $('end').querySelector('.ml'), st = y ? y.scrollTop : 0;
  $('end').innerHTML = `<h1>${!w ? 'Partie nulle' : w === my.team ? 'Boum ! Gagné' : 'Perdu…'}</h1><p class="res">${esc(S.result.why)}${w ? `, les ${T[w]} gagnent` : ''} en ${Math.ceil(R.moves.length / 2)} coups.</p>
  <div class="go">${S.auto || S.host === me.id ? '<button class="big" data-again>Revanche !</button>' : `<p class="hint">${esc(P(S.host).name)} peut relancer une partie.</p>`}<button data-leave>Retour</button><a class="btn" href="/">Tous les jeux</a></div>
  ${mvp ? `<div class="mvp" style="margin-top:20px"><span>Cerveau de la partie</span><b>${esc(mvp.name)}</b><span>${mvp.acc} % de précision, ${mvp.hit} coup${mvp.hit > 1 ? 's' : ''} de Stockfish trouvé${mvp.hit > 1 ? 's' : ''} sur ${mvp.n}</span></div>` : ''}
  <div class="eg"><section class="card"><h2>Joueurs</h2><table><tr><th>Nom</th><th>Précision</th><th>Trouvés</th></tr>${R.players.map(p => `<tr><td><span class="dot" style="--c:${p.team === 'w' ? '#F3EEFF' : '#0E0B1A'}"></span>${esc(p.name)}${p.bot ? bot(p) : ''}${p.id === me.id ? ' <span class="tag">toi</span>' : ''}</td><td>${p.acc} %</td><td>${p.hit}/${p.n}</td></tr>`).join('')}</table></section>
  <section class="card"><h2>Ce que voulait Stockfish</h2><svg id="curve" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Avantage au fil de la partie">${d ? `<path fill="#F3EEFF" d="M0 100 L${d} L100 100z"/>` : ''}<path d="M0 50H100" stroke="#FF4D8D" stroke-width="1" vector-effect="non-scaling-stroke"/></svg><div class="ml">${R.moves.map((m, i) => `<div class="mr ${m.cls}"><span class="n">${i % 2 ? '' : i / 2 + 1 + '.'}</span><b>${esc(m.san)}</b><span>${esc(m.who)} <small>${m.ok ? 'le coup de Stockfish' : (m.late ? 'au hasard, temps écoulé. ' : '') + 'Stockfish voulait ' + esc(m.best)}</small></span></div>`).join('')}</div></section></div>`;
  const z = $('end').querySelector('.ml'); if (z) z.scrollTop = st;
}
function render() { if (S.phase === 'lobby') { lobby(); lastN = -1; lastNews = 0; sent = ''; drawn = ''; } else if (S.phase === 'play') game(); else end(); }

/* ---------- démarrage ---------- */
$('name').value = LS.g('name') || ''; seg(); { const u = location.pathname.match(/^\/echecs\/([A-Za-z]{4})$/); if (u) { const c = u[1].toUpperCase(); let k = null; try { k = JSON.parse(LS.g('tok')); } catch (e) {} if (k && k.code === c) want = k; else if (LS.g('name')) want = { code: c }; else { $('code').value = c; history.replaceState(0, '', '/echecs'); toast('Choisis un pseudo, puis appuie sur Rejoindre.', 6000); $('name').focus(); } } }
connect();
