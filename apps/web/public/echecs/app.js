'use strict';
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const K = k => k === 'name' ? 'sp:playerName' : 'echecs:' + k; // le pseudo est celui de LeBoum
const LS = { g: k => { try { return localStorage.getItem(K(k)); } catch (e) { return null; } }, s: (k, v) => { try { v == null ? localStorage.removeItem(K(k)) : localStorage.setItem(K(k), v); } catch (e) {} } };
const NM = { p: 'Pion', n: 'Cavalier', b: 'Fou', r: 'Tour', q: 'Dame', k: 'Roi' };
/* styles de pièces : chacun choisit le sien, gardé dans son navigateur */
const PSET = { kosal: 'Kosal', classique: 'Classique' }; let pset = 'kosal';
const img = (c, t) => '/echecs/p/' + pset + '/' + c + t.toUpperCase() + '.svg', T = { w: 'Bleus', b: 'Oranges' }, EMO = ['👏', '😂', '😱', '🔥', '🤔', '😭', '🙏', '💀'];
let ws, S = null, me = { id: 0 }, retry = 0, want = null, qsize = +(LS.g('size') || 3), endAt = 0, drop = null, arrows = [], lastN = -1, callKey = '', promo = null, sel = null, look = null, qlvl = LS.g('lvl') || 'normal', snd = LS.g('snd') !== '0', lastNews = 0, drawn = '', sent = '';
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
    else if (d.t === 'joined') { toast(''); me.id = d.id; want = { code: d.code, token: d.token }; LS.s('tok', JSON.stringify(want)); history.replaceState(0, '', '/echecs/' + d.code); drawn = ''; lastN = -1; callKey = ''; sel = look = null; arrows = []; $('clog').innerHTML = ''; }
    else if (d.t === 'list') rooms(d); else if (d.t === 'err') toast(d.m); else if (d.t === 'nope') { goHome(); toast(d.m); } else if (d.t === 'kicked') { goHome(); toast('Tu n\'es plus dans ce salon.'); }
    else if (d.t === 'emo') emo(d); else if (d.t === 'chat') { const l = $('clog'); l.insertAdjacentHTML('beforeend', `<div><b>${esc(d.name)}</b> ${esc(d.m)}</div>`); while (l.children.length > 60) l.firstChild.remove(); l.scrollTop = 1e6; const lc = $('lchat'); if (lc) { lc.innerHTML = l.innerHTML; lc.scrollTop = 1e6; } } };
}
const nameOk = () => { const n = $('name').value.trim(); if (!n) { $('name').focus(); toast('Choisis un pseudo pour continuer.'); return null; } LS.s('name', n); return n; };
function enter(w) { send({ t: 'join', code: w.code, token: w.token, name: LS.g('name') || '' }); }
function goHome() { S = null; want = null; me.id = 0; LS.s('tok', null); history.replaceState(0, '', '/echecs'); document.title = 'Boum Échecs : les échecs entre potes'; show('home'); if (ws && ws.readyState === 1) send({ t: 'list' }); }
function show(v) { const nv = $(v).hidden; for (const x of ['home', 'lobby', 'game', 'end']) $(x).hidden = x !== v; if (nv) scrollTo(0, 0); }
let tt; function toast(m, ms = 3200) { clearTimeout(tt); $('toast').classList.toggle('on', !!m); if (m) { $('toast').textContent = m; tt = setTimeout(() => $('toast').classList.remove('on'), ms); } }

/* ---------- accueil ---------- */
function pieces(v) { pset = PSET[v] ? v : 'kosal'; const f = s => s.replace(/\/p\/\w+\//, `/p/${pset}/`); document.querySelectorAll('.p, .drag').forEach(e => e.style.backgroundImage = f(e.style.backgroundImage)); document.querySelectorAll('img[src*="/echecs/p/"]:not(#pset img)').forEach(e => e.src = f(e.src));
  $('pset').innerHTML = Object.entries(PSET).map(([k, n]) => `<button data-set="${k}" aria-pressed="${k === pset}"><span>${['wN', 'bQ', 'wK'].map(x => `<img src="/echecs/p/${k}/${x}.svg" alt="">`).join('')}</span>${n}</button>`).join(''); }
$('pset').onclick = e => { const b = e.target.closest('[data-set]'); if (b) { LS.s('pieces', b.dataset.set); pieces(b.dataset.set); } };
const SZ = [1, 2, 3, 4, 5, 6, 8, 16], LV = { facile: ['Facile', '1 bonne pièce sur 2'], normal: ['Normal', '1 bonne pièce sur 4'], difficile: ['Difficile', 'aucune pièce allumée'] };
function seg() { $('qsize').innerHTML = SZ.map(n => `<button data-q="${n}" aria-pressed="${n === qsize}">${n}v${n}</button>`).join(''); $('qlvl').innerHTML = Object.entries(LV).map(([k, v]) => `<button data-l="${k}" aria-pressed="${k === qlvl}">${v[0]}</button>`).join(''); $('lvlh').textContent = cap(LV[qlvl][1]) + '.'; }
$('qsize').onclick = e => { const b = e.target.closest('[data-q]'); if (b) { qsize = +b.dataset.q; LS.s('size', qsize); seg(); } };
$('qlvl').onclick = e => { const b = e.target.closest('[data-l]'); if (b) { qlvl = b.dataset.l; LS.s('lvl', qlvl); seg(); } };
$('quick').onclick = () => { const n = nameOk(); if (n) send({ t: 'quick', name: n }); };
$('solo').onclick = () => { const n = nameOk(); if (n) send({ t: 'solo', name: n, size: qsize, lvl: qlvl, ctrl: LS.g('ctrl') || 'me', fast: LS.g('fast') === '1' }); };
$('host').onclick = () => { const n = nameOk(); if (n) send({ t: 'host', name: n, opts: { lvl: qlvl } }); };
$('jf').onsubmit = e => { e.preventDefault(); const n = nameOk(), c = $('code').value.trim().toUpperCase(); if (!n) return; if (c.length !== 4) return toast('Un code fait 4 lettres.'); send({ t: 'join', code: c, name: n }); };
function rooms(d) { $('online').textContent = d.on > 1 ? d.on + ' en ligne' : ''; $('rooms').innerHTML = d.rooms.length ? d.rooms.map(r => `<div class="rm"><div><b>${r.h} joueur${r.h > 1 ? 's' : ''}</b> <span>${LV[r.lvl][0].toLowerCase()}, ${r.phase === 'lobby' ? 'en attente' : 'en cours'}</span></div><button data-r="${r.code}">Rejoindre</button></div>`).join('') : '<p class="hint">Personne pour l\'instant. Lance une partie, les autres vont rappliquer.</p>'; }
$('rooms').onclick = e => { const b = e.target.closest('[data-r]'), n = b && nameOk(); if (n) send({ t: 'join', code: b.dataset.r, name: n }); };
setInterval(() => { if (!$('home').hidden && ws && ws.readyState === 1 && !document.hidden) send({ t: 'list' }); }, 4000);

/* ---------- salon ---------- */
function lobby() {
  show('lobby'); const o = S.opts, H = S.host === me.id, my = P(me.id), dis = H ? '' : ' disabled';
  $('lcode').textContent = '';
  const tm = t => { const L = S.players.filter(p => p.team === t), n = L.length, per = n && 16 / n; return `<section class="tm ${t}"><h3>${T[t]} <small>${n ? n === 16 ? '1 pièce chacun' : Number.isInteger(per) ? per + ' pièces' + (n > 1 ? ' chacun' : '') : Math.floor(per) + ' ou ' + Math.ceil(per) + ' pièces chacun' : 'personne'}</small></h3><ul>${L.map(p => `<li${p.id === me.id ? ' class="me"' : ''}><span>${esc(p.name)}</span>${p.id === S.host ? '<small>hôte</small>' : ''}${p.ready ? '<small>prêt</small>' : ''}${p.on ? '' : '<small>déconnecté</small>'}${H && p.id !== me.id ? `<button data-kick="${p.id}">Retirer</button>` : ''}</li>`).join('')}</ul>${my.team !== t && n < 16 ? `<button class="j" data-team="${t}">Passer chez les ${T[t]}</button>` : ''}</section>`; };
  const nb = t => S.players.filter(p => p.team === t).length, vs = `${nb('w')}v${nb('b')}`, alone = S.players.length < 2, share = `<button data-share>Copier le lien d'invitation</button>`;
  const pickr = (k, v, l) => `<label>${l}<select data-o="${k}"${dis}>${v.map(([a, b]) => `<option value="${a}"${String(o[k]) === String(a) ? ' selected' : ''}>${b}</option>`).join('')}</select></label>`;
  const old = $('cin2') && [$('cin2').value, document.activeElement === $('cin2')];
  $('lmain').innerHTML = S.auto
    ? `<div class="lh"><h2>${alone ? 'On cherche un adversaire' : vs}</h2>${alone ? share : '<div><div class="hint">Départ dans</div><div class="kode" id="cd">…</div></div>'}</div><div class="teams">${tm('w')}${tm('b')}</div>${alone ? '<p class="hint">La partie se lance dès qu\'un deuxième joueur arrive. Envoie le lien à un pote pour aller plus vite.</p>' : `<div class="go"><button class="big" data-ready>${my.ready ? 'Attendre encore' : 'Je suis prêt'}</button></div><p class="hint">Ça démarre quand tout le monde est prêt, ou à la fin du compte à rebours. Les équipes sont équilibrées au départ.</p>`}`
    : `<div class="lh"><h2>${vs}</h2><div><div class="hint">Code du salon</div><div class="kode">${S.code}</div></div>${share}</div><div class="teams">${tm('w')}${tm('b')}</div>
      <div class="sets">${pickr('lvl', Object.entries(LV).map(([k, v]) => [k, v[0] + ' : ' + v[1]]), 'Niveau')}${pickr('secs', [[20, '20 secondes'], [30, '30 secondes'], [40, '40 secondes'], [60, '1 minute'], [90, '1 minute 30']], 'Temps par coup')}
      <div class="cks"><label class="ck"><input type="checkbox" data-o="chat"${o.chat ? ' checked' : ''}${dis}> Discussion entre coéquipiers</label><label class="ck"><input type="checkbox" data-o="listed"${o.listed ? ' checked' : ''}${dis}> Visible dans les salons ouverts</label></div></div>
      ${o.chat ? '<div id="lchat"></div><form id="cf2" class="line"><input id="cin2" maxlength="140" placeholder="Message au salon" aria-label="Message au salon"><button>Envoyer</button></form>' : ''}
      <div class="go">${H ? `<button class="big" data-start${alone ? ' disabled' : ''}>${alone ? 'Il manque au moins un joueur' : 'Lancer la partie'}</button>${alone ? '' : '<button data-mix>Mélanger les équipes</button>'}` : `<p class="hint">${esc(P(S.host).name)} lance la partie quand tout le monde est là.</p>`}</div>`;
  if ($('lchat')) { $('lchat').innerHTML = $('clog').innerHTML; $('lchat').scrollTop = 1e6; $('cf2').onsubmit = e => { e.preventDefault(); if ($('cin2').value.trim()) send({ t: 'chat', m: $('cin2').value }); $('cin2').value = ''; }; if (old) { $('cin2').value = old[0]; if (old[1]) $('cin2').focus(); } }
}
$('lobby').addEventListener('change', e => { const k = e.target.dataset.o; if (!k) return; send({ t: 'opts', opts: { [k]: e.target.type === 'checkbox' ? e.target.checked : k === 'secs' ? +e.target.value : e.target.value } }); });
document.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if ('leave' in d) { if (S && S.phase === 'play' && !confirm(S.solo ? 'Quitter la partie ?' : S.players.filter(p => p.team === P(me.id).team).length > 1 ? 'Quitter la partie ? Tes pièces iront à ton équipe.' : 'Quitter la partie ? Tu es seul dans ton camp, l\'autre gagne.')) return; send({ t: 'leave' }); goHome(); }
  else if (d.team) send({ t: 'team', team: d.team }); else if (d.kick) send({ t: 'kick', id: +d.kick }); else if ('ready' in d) send({ t: 'ready' }); else if ('start' in d) send({ t: 'start' }); else if ('mix' in d) send({ t: 'mix' }); else if ('again' in d) send({ t: 'again' });
  else if ('share' in d) { const u = location.origin + '/echecs/' + S.code; try { if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ title: 'Boum Échecs', text: 'Rejoins ma partie d\'échecs en équipe', url: u }); else { await navigator.clipboard.writeText(u); toast('Lien copié, envoie-le à tes amis.'); } } catch (x) { if (x.name !== 'AbortError') toast('Lien : ' + u, 9000); } }
  else if ('pcs' in d) { const k = Object.keys(PSET), v = k[(k.indexOf(pset) + 1) % k.length]; LS.s('pieces', v); pieces(v); toast('Pièces : ' + PSET[v], 1600); }
  else if (d.ctrl) { LS.s('ctrl', d.ctrl); send({ t: 'ctrl', v: d.ctrl }); } else if ('fast' in d) { LS.s('fast', S.opts.fast ? null : '1'); send({ t: 'ctrl', fast: !S.opts.fast }); }
  else if (d.e) send({ t: 'emo', e: d.e }); else if ('snd' in d) { snd = !snd; LS.s('snd', snd ? '1' : '0'); bar(); } else if ('resign' in d) { if (confirm(S.solo ? 'Abandonner la partie ?' : 'Voter pour abandonner ? Il faut plus de la moitié de ton équipe.')) send({ t: 'resign' }); }
  else if (d.pr) { const x = promo; $('promo').hidden = true; if (x) go(x[0], x[1], d.pr); } });
$('promo').onclick = e => { if (e.target === $('promo')) $('promo').hidden = true; };
$('cf').onsubmit = e => { e.preventDefault(); if ($('cin').value.trim()) send({ t: 'chat', m: $('cin').value }); $('cin').value = ''; };

/* ---------- partie ---------- */
const mine = () => S && S.phase === 'play' && S.turn && ctl(S.turn.pid) && S.turn.cand && sent !== turnKey();
const turnKey = () => S.turn.pid + '/' + (S.last ? S.last.n : 0);
const lit = s => mine() && S.turn.cand.find(x => x.sq === s);
const flip = () => P(me.id).team === 'b';
function sqAt(x, y) { const e = document.elementFromPoint(x, y), s = e && e.closest('#board .sq'); return s ? s.dataset.s : null; }
function game() {
  show('game'); const t = S.turn, my = P(me.id), n = S.last ? S.last.n : 0, isNew = lastN >= 0 && n === lastN + 1, m = mine();
  if (sel && !lit(sel)) sel = null; if (m && !sel && t.cand.length === 1) sel = t.cand[0].sq; if (look && !S.players.some(p => p.id === look)) look = null;
  const key = n + '|' + (t ? t.pid : '') + '|' + sel + '|' + m + '|' + flip() + '|' + S.board.map(b => b[0] + b[3].join('.') + b[4]).join();
  if (key !== drawn) { drawn = key; board(isNew); }
  if (isNew) { SN[S.last.check ? 'check' : S.last.cap ? 'cap' : 'move'](); arrows = []; arrow(); $('promo').hidden = true; } lastN = n;
  /* annonce */
  const own = m || (t && ctl(t.pid)), k = t ? turnKey() + own : 'think' + n, p = t && P(t.pid), c = $('call'), nc = own && t.cand ? t.cand.length : 0; c.className = own ? 'me' : '';
  const T1 = s => p.id === me.id ? s : s[0].toLowerCase() + s.slice(1);
  const big = !t ? 'Stockfish regarde l\'échiquier' : own ? (p.id === me.id ? 'À toi ! ' : `Pour ${esc(p.name)} : `) + (nc < 2 ? T1('Trouve la case') : S.opts.lvl === 'difficile' ? T1('Trouve la bonne pièce') : `1 bonne pièce sur ${nc}`) : `${esc(p.name)} joue`;
  const sub = !t ? '' : own ? (!m ? 'C\'est joué.' : nc < 2 ? 'Une seule pièce possible. Où va-t-elle ?' : sel ? 'Maintenant, trouve la case.' : S.opts.lvl === 'difficile' ? 'Aucune aide. Une seule de tes pièces est la bonne.' : 'Touche une pièce allumée. Les autres sont des pièges.') : p.st && ST[p.st] ? cap(ST[p.st][1]) + '.' : t.color === my.team ? 'Dans ton équipe.' : 'En face.';
  $('msg').innerHTML = `<b>${big}</b><span>${sub}</span>`;
  if (k !== callKey) { callKey = k; if (own) { if (!S.solo || S.opts.ctrl === 'me') SN.me(); if (navigator.vibrate) navigator.vibrate(120); } }
  document.title = own ? '● À toi de jouer !' : 'Boum Échecs';
  const ot = my.team === 'w' ? 'b' : 'w'; $('game').classList.toggle('flip', my.team === 'b'); roster($('tA'), my.team); roster($('tB'), ot); hp($('hpA'), my.team); hp($('hpB'), ot); if (!$('bar').children.length) bar(); solo(); lookAt();
  const nw = (S.news || []).filter(x => x.n > lastNews - 1).slice(-1)[0]; if (nw) { lastNews = nw.n; $('news').textContent = nw.m; } else if (!(S.news || []).length) { lastNews = 0; $('news').textContent = ''; }
  $('chat').hidden = !S.opts.chat || S.auto; tick();
}
function solo() { const el = $('solob'), o = S.opts; el.hidden = !S.solo; if (!S.solo) return; const k = o.ctrl + o.fast; if (el.dataset.k === k) return; el.dataset.k = k;
  el.innerHTML = '<span>Je joue</span>' + [['me', 'Ma place'], ['team', 'Mon équipe'], ['all', 'Les deux camps'], ['none', 'Je regarde']].map(([v, l]) => `<button data-ctrl="${v}" aria-pressed="${v === o.ctrl}">${l}</button>`).join('') + `<button data-fast aria-pressed="${!!o.fast}">Bots rapides</button>`; }
function bar() { $('ems').innerHTML = EMO.map(e => `<button data-e="${e}" aria-label="Réaction ${e}">${e}</button>`).join(''); $('bar').innerHTML = `<button data-snd>${snd ? 'Couper le son' : 'Remettre le son'}</button><button data-pcs>Changer les pièces</button><button data-resign>Abandonner</button><button data-leave>Quitter</button>`; }
function hp(el, t) { const n = S.board.filter(b => b[1] === t).length; el.querySelector('i').style.width = n / 16 * 100 + '%'; el.querySelector('span').textContent = `${T[t]}, ${n} pièce${n > 1 ? 's' : ''}`; }
/* pièces d'un joueur : allumées quand on le survole ou qu'on le touche */
function lookAt(id) { if (id !== undefined) look = id; $('board').querySelectorAll('.sq').forEach(s => s.classList.toggle('hov', !!look && look !== me.id && (',' + (s.dataset.o || '') + ',').includes(',' + look + ','))); document.querySelectorAll('#game .pl').forEach(x => x.classList.toggle('hv', +x.dataset.p === look && look !== me.id)); }
const cap = s => s[0].toUpperCase() + s.slice(1);
const dark = s => (s.charCodeAt(0) + +s[1]) % 2 === 0;
function board(anim) {
  const el = $('board'), F = flip(), m = mine(), t = S.turn, at = {}; S.board.forEach(b => at[b[0]] = b); let h = '';
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const s = 'abcdefgh'[F ? 7 - f : f] + (F ? r + 1 : 8 - r), b = at[s], k = m && t.cand.find(x => x.sq === s), d = m && sel && lit(sel).dest.find(x => x.to === s), c = ['sq'];
    if (dark(s)) c.push('d'); if (S.last && (S.last.from === s || S.last.to === s)) c.push('l'); if (S.check && b && b[2] === 'k' && b[1] === S.side) c.push('ck'); if (d) c.push('to', d.cap ? 'cap' : 'q');
    if (b && b[3].includes(me.id)) c.push('own'); if (k) c.push('mv', S.opts.lvl === 'difficile' ? 'free' : 'lit'); if (sel === s && m) c.push('sel');
    const o = b ? `<div class="p" style="background-image:url(${img(b[1], b[2])})"></div>` : '', who = b ? b[3].map(x => x === me.id ? 'toi' : P(x).name).join(', ') : '';
    h += `<div class="${c.join(' ')}" data-s="${s}"${b ? ` data-o="${b[3].join()}" title="${esc(who)}"` : ''}>${f === 0 ? `<i class="r">${s[1]}</i>` : ''}${r === 7 ? `<i class="f">${s[0]}</i>` : ''}${o}</div>`;
  }
  el.innerHTML = h + '<svg id="arr" viewBox="0 0 8 8"></svg>'; arrow(); lookAt();
  if (anim && S.last) { const L = S.last, D = drop && drop.to === L.to && drop.from === L.from ? drop : null; drop = null; slide(L.to, L.from, D);
    if (L.castle) { const k = L.to[0] === 'g', r = L.to[1]; slide((k ? 'f' : 'd') + r, (k ? 'h' : 'a') + r); } }
}
const cell = s => $('board').querySelector(`[data-s="${s}"]`);
function slide(to, from, D, ms = 200) { const p = cell(to) && cell(to).querySelector('.p'), q = cell(from); if (!p || !q || matchMedia('(prefers-reduced-motion:reduce)').matches) return; const a = p.getBoundingClientRect(), b = q.getBoundingClientRect();
  const x = D ? D.x - a.left - a.width / 2 : b.left - p.parentNode.getBoundingClientRect().left, y = D ? D.y - a.top - a.height / 2 : b.top - p.parentNode.getBoundingClientRect().top;
  p.style.zIndex = 9; p.animate([{ transform: `translate(${x}px,${y}px)` + (D ? ' scale(1.15)' : '') }, { transform: 'none' }], { duration: D ? 90 : ms, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => p.style.zIndex = ''; }
function choose(s) { if (sel === s) return; sel = s; const pc = drop; drop = null; game(); drop = pc; }
function go(from, to, pr) { const k = lit(from), d = k && k.dest.find(x => x.to === to); if (!d) return; if (d.promo && !pr) { promo = [from, to]; $('promo').innerHTML = '<div>' + ['q', 'r', 'b', 'n'].map(x => `<button data-pr="${x}" aria-label="${NM[x]}"><img src="${img(S.turn.color, x)}" alt=""></button>`).join('') + '</div>'; $('promo').hidden = false; return; }
  send({ t: 'play', from, to, promo: pr }); if (!ws || ws.readyState !== 1) return; sent = turnKey(); sel = null;
  /* affichage immédiat, le serveur confirme ensuite */
  const a = cell(from), b = cell(to); if (a && b) { b.querySelectorAll('.p').forEach(x => x.remove()); a.querySelectorAll('.p').forEach(x => b.append(x)); slide(to, from, drop); drop = { from, to, x: b.getBoundingClientRect().left + b.offsetWidth / 2, y: b.getBoundingClientRect().top + b.offsetHeight / 2 }; $('board').querySelectorAll('.sq').forEach(x => x.classList.remove('to', 'mv', 'lit', 'free', 'sel')); } }
$('board').addEventListener('pointerdown', e => {
  let s = e.target.closest('.sq'); if (!s) return; const q = s.dataset.s;
  if (e.button === 2) { const up = v => { removeEventListener('pointerup', up); const z = sqAt(v.clientX, v.clientY); if (!z) return; const i = arrows.findIndex(a => a[0] === q && a[1] === z); i >= 0 ? arrows.splice(i, 1) : arrows.push([q, z]); arrow(); }; addEventListener('pointerup', up); return; }
  if (e.button) return; if (arrows.length) { arrows = []; arrow(); }
  if (sel && s.classList.contains('to')) { drop = null; go(sel, q); return; }
  if (!lit(q)) { const o = +(s.dataset.o || '').split(',')[0]; if (mine() && o === me.id) toast(S.opts.lvl === 'difficile' ? 'Cette pièce ne peut pas bouger.' : 'Pas celle-là : joue une pièce allumée.', 1800); lookAt(o && o !== look ? o : null); if (sel && S.turn && S.turn.cand && S.turn.cand.length > 1) { sel = null; game(); } return; }
  e.preventDefault(); try { e.target.releasePointerCapture(e.pointerId); } catch (x) {} const was = sel === q; lookAt(null); choose(q); s = cell(q);
  const pc = s.querySelector('.p'), r = pc.getBoundingClientRect(), g = document.createElement('div'); g.className = 'drag'; g.style.cssText = `width:${r.width * 1.15}px;height:${r.height * 1.15}px;background-image:${pc.style.backgroundImage}`; let on = false; const live = () => cell(q) && cell(q).querySelector('.p');
  const mv = v => { if (!on && Math.hypot(v.clientX - e.clientX, v.clientY - e.clientY) < 5) return; if (!on) { on = true; document.body.append(g); } const l = live(); if (l) l.style.opacity = .25; g.style.left = v.clientX - r.width * .575 + 'px'; g.style.top = v.clientY - r.height * .575 + 'px'; };
  const up = v => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); g.remove(); const l = live(); if (l) l.style.opacity = ''; if (!on) { if (was && mine() && S.turn.cand.length > 1) { sel = null; game(); } return; } const z = v.type === 'pointerup' ? sqAt(v.clientX, v.clientY) : null, k = lit(q);
    drop = { from: q, to: z, x: v.clientX, y: v.clientY }; if (z && k && k.dest.some(d => d.to === z)) go(q, z); else { if (cell(q)) slide(q, q, drop); drop = null; } };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
});
if (matchMedia('(hover:hover)').matches) { $('board').addEventListener('pointerover', e => { const s = e.target.closest('.sq'); if (s) lookAt(+(s.dataset.o || '').split(',')[0] || null); }); $('board').addEventListener('pointerleave', () => lookAt(null)); for (const x of ['tA', 'tB']) { $(x).addEventListener('pointerover', e => { const p = e.target.closest('.pl'); lookAt(p ? +p.dataset.p : null); }); $(x).addEventListener('pointerleave', () => lookAt(null)); } }
else for (const x of ['tA', 'tB']) $(x).addEventListener('click', e => { const p = e.target.closest('.pl'); if (p) lookAt(+p.dataset.p === look ? null : +p.dataset.p); });
$('board').addEventListener('contextmenu', e => e.preventDefault());
function arrow() { const v = $('arr'); if (!v) return; const F = flip(), xy = s => { const f = s.charCodeAt(0) - 97, r = +s[1] - 1; return [F ? 7.5 - f : f + .5, F ? r + .5 : 7.5 - r]; };
  v.innerHTML = arrows.map(([a, b]) => { const [x, y] = xy(a), [X, Y] = xy(b); if (a === b) return `<circle cx="${x}" cy="${y}" r=".44" fill="none" stroke="#E0114F" stroke-width=".08"/>`; const d = Math.hypot(X - x, Y - y), u = (X - x) / d, w = (Y - y) / d, ex = X - u * .3, ey = Y - w * .3; return `<g fill="#E0114F" stroke="#E0114F" opacity=".85"><line x1="${x + u * .3}" y1="${y + w * .3}" x2="${ex}" y2="${ey}" stroke-width=".16"/><path stroke="none" d="M${X} ${Y}L${ex - w * .22} ${ey + u * .22}L${ex + w * .22} ${ey - u * .22}z"/></g>`; }).join(''); }
function roster(el, t) { const L = S.players.filter(p => p.team === t), o = {}; S.board.forEach(b => b[3].forEach(i => (o[i] = o[i] || []).push(b))); const st = el.scrollTop, em = [...el.querySelectorAll('.emo')].map(e => [e.closest('.pl').dataset.p, e]);
  el.classList.toggle('many', L.length > 5); L.sort((a, b) => (b.id === me.id) - (a.id === me.id));
  el.innerHTML = L.map(p => `<div class="pl${S.turn && S.turn.pid === p.id ? ' t' : ''}${p.on ? '' : ' off'}${p.id === me.id ? ' me' : ''}" data-p="${p.id}"><b>${esc(p.name)}</b><small>${p.id === me.id ? 'toi' : p.bot && ST[p.st] ? ST[p.st][0] : !p.on ? 'déconnecté' : p.away ? 'absent' : ''}</small><span class="ps">${(o[p.id] || []).sort((a, b) => 'kqrbnp'.indexOf(a[2]) - 'kqrbnp'.indexOf(b[2])).map(b => `<img src="${img(b[1], b[2])}" alt="${NM[b[2]]}">`).join('')}</span></div>`).join('');
  em.forEach(([i, e]) => { const x = el.querySelector(`[data-p="${i}"]`); if (x) x.append(e); }); el.scrollTop = st; }
function emo(d) { const r = document.querySelector(`.pl[data-p="${d.id}"]`), add = (x, c) => { if (!x) return; const e = document.createElement('span'); e.className = 'emo'; e.textContent = d.e; x.append(e); setTimeout(() => e.remove(), 2000); }; add(r); }
let lastSec = 0; function tick() { if (S && S.cdAt && $('cd')) $('cd').textContent = Math.max(0, Math.ceil((S.cdAt - performance.now()) / 1000)) + ' s'; if (!S || S.phase !== 'play' || !S.turn ) { document.querySelectorAll('.sec').forEach(x => x.textContent = '…'); return; } const l = Math.max(0, endAt - performance.now()), s = Math.ceil(l / 1000); document.querySelectorAll('.sec').forEach(x => x.textContent = s); const hot = s <= 5 && mine(); $('game').classList.toggle('hot', hot); if (hot && s !== lastSec && s > 0) SN.tick(); lastSec = s; }
setInterval(tick, 100);

/* ---------- fin de partie ---------- */
let endKey = '';
function end() {
  const k = S.code + S.report.moves.length + S.result.why; show('end'); document.title = 'Boum Échecs : fini !'; const my = P(me.id), w = S.result.winner, R = S.report, c = R.curve.map((v, i) => v == null ? 50 : v), n = Math.max(1, c.length - 1);
  if (endKey !== k) { endKey = k; w && w !== my.team ? SN.lose() : SN.win(); scrollTo(0, 0); }
  const mvp = R.players.find(p => p.id === R.mvp), tr = R.players.find(p => p.id === R.trap), d = c.map((v, i) => `${(i / n * 100).toFixed(2)} ${(100 - v).toFixed(1)}`).join(' L'), y = $('end').querySelector('.ml'), st = y ? y.scrollTop : 0;
  $('end').innerHTML = `<h1>${!w ? 'Partie nulle' : w === my.team ? 'Boum ! Gagné' : 'Perdu…'}</h1><p class="res">${esc(S.result.why)}${w ? `, les ${T[w]} gagnent` : ''} en ${Math.ceil(R.moves.length / 2)} coups.</p>
  <div class="go">${S.auto || S.host === me.id ? '<button class="big" data-again>Revanche !</button>' : `<p class="hint">${esc(P(S.host).name)} peut relancer une partie.</p>`}<button data-leave>Retour</button><a class="btn" href="/">Tous les jeux</a></div>
  <div class="prix">${mvp ? `<div><span>Cerveau de la partie</span><b>${esc(mvp.name)}</b><span>${mvp.acc} % de précision</span></div>` : ''}${tr ? `<div class="tr"><span>Le plus piégé</span><b>${esc(tr.name)}</b><span>${tr.pn - tr.ph} pièges sur ${tr.pn}</span></div>` : ''}</div>
  <div class="eg"><section class="card"><h2>Joueurs</h2><table><tr><th>Nom</th><th>Bonnes pièces</th><th>Coups parfaits</th><th>Précision</th></tr>${R.players.map(p => `<tr${p.id === me.id ? ' class="me"' : ''}><td><i class="${p.team}"></i>${esc(p.name)}${p.bot ? bot(p) : ''}</td><td>${p.pn ? p.ph + '/' + p.pn : '–'}</td><td>${p.hit}/${p.n}</td><td>${p.acc} %</td></tr>`).join('')}</table></section>
  <section class="card"><h2>Ce que voulait Stockfish</h2><svg id="curve" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Avantage au fil de la partie">${d ? `<path fill="#1b4be0" d="M0 100 L${d} L100 100z"/>` : ''}<path d="M0 50H100" stroke="#0a1430" stroke-width="1" vector-effect="non-scaling-stroke"/></svg><div class="ml">${R.moves.map((m, i) => `<div class="mr ${m.cls}"><span class="n">${i % 2 ? '' : i / 2 + 1 + '.'}</span><b>${esc(m.san)}</b><span>${esc(m.who)} <small>${m.ok ? 'le coup de Stockfish' : (m.late ? 'au hasard, temps écoulé. ' : m.trap ? 'piégé ! ' : '') + 'Stockfish voulait ' + esc(m.best)}</small></span></div>`).join('')}</div></section></div>`;
  const z = $('end').querySelector('.ml'); if (z) z.scrollTop = st;
}
function render() { if (S.phase === 'lobby') { lobby(); lastN = -1; lastNews = 0; sent = ''; sel = look = null; drawn = ''; } else if (S.phase === 'play') game(); else end(); }

/* ---------- démarrage ---------- */
$('name').value = LS.g('name') || ''; pieces(LS.g('pieces')); seg(); { const u = location.pathname.match(/^\/echecs\/([A-Za-z]{4})$/); if (u) { const c = u[1].toUpperCase(); let k = null; try { k = JSON.parse(LS.g('tok')); } catch (e) {} if (k && k.code === c) want = k; else if (LS.g('name')) want = { code: c }; else { $('code').value = c; history.replaceState(0, '', '/echecs'); toast('Choisis un pseudo, puis appuie sur Rejoindre.', 6000); $('name').focus(); } } }
connect();
