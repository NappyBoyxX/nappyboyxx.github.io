// Écran, tracé au doigt et sons. Les règles sont dans moteur.js.
{
const M = globalThis.Moteur, $ = (i) => document.getElementById(i), C = $('toile'), X = C.getContext('2d'), calme = matchMedia('(prefers-reduced-motion:reduce)').matches, POLICE = "'Lilita One','Arial Rounded MT Bold',system-ui,sans-serif", TYPES = Object.keys(M.TROUPES), V = '?v=1';
let memo = { niveau: 1, ouvert: 1, son: true, parties: 0 }; try { Object.assign(memo, JSON.parse(localStorage.getItem('trace') ?? '{}')); } catch { /* fermé */ }
const garder = () => { try { localStorage.setItem('trace', JSON.stringify(memo)); } catch { /* tant pis */ } };
const ASTUCES = ['Un coup dans le dos fait deux fois plus mal.', 'Pose le doigt sur une troupe déjà partie pour lui tracer un nouveau chemin.', 'Fais passer tes troupes sur les pièces : elles donnent de l’énergie.', 'Les poules foncent sans s’arrêter. Fais-les finir derrière un canon.', 'Un costaud devant, un canon derrière lui.', 'Une troupe arrêtée monte la garde : c’est un bon piège.'];

// --- Images : le bleu est recoloré en rouge pour l'ennemi, une seule fois au chargement.
const I = {}, charger = (n) => new Promise((k) => { const i = new Image(); i.onload = () => k((I[n] = i)); i.onerror = () => k(null); i.src = `img/${n}.webp${V}`; }), CAMPS = [...TYPES, 'base'], TOUT = [...CAMPS, 'terrain', 'rocher', 'arbre', 'piece'];
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function camper(n) {
  const i = I[n]; if (!i) return; const w = i.naturalWidth, h = i.naturalHeight, r = toile(w, h), x = r.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, w, h), p = d.data;
  for (let k = 0; k < p.length; k += 4) { const R = p[k], G = p[k + 1], B = p[k + 2]; if (B > R * 1.25 && B > G * 1.12 && B - Math.min(R, G) > 26) { p[k] = B; p[k + 1] = Math.round(R * 0.75); p[k + 2] = Math.round(R * 0.85 + (G - R) * 0.15); } } x.putImageData(d, 0, 0); I[n + '_r'] = r;
  for (const m of [n, n + '_r']) { const c = toile(w, h), y = c.getContext('2d'); y.drawImage(I[m], 0, 0); y.globalCompositeOperation = 'source-atop'; y.fillStyle = 'rgba(255,255,255,.75)'; y.fillRect(0, 0, w, h); I[m + '_b'] = c; }
}

let j, W = 0, H = 0, TH = 66, E = 1, OX = 0, OY = 0, dpr = 1, tourne = false, t = 0, marche = false, type = 'tank', trait = null, bouts = [], textes = [], corps = [], secousse = 0, lecon = 0, dit = {}, fond = null;
function taille() {
  let w = innerWidth, h = innerHeight; const z = $('jeu'); tourne = h > w; if (tourne) [w, h] = [h, w];
  z.style.width = w + 'px'; z.style.height = h + 'px'; z.style.transform = tourne ? `translateX(${innerWidth}px) rotate(90deg)` : 'none'; z.style.setProperty('--g', tourne ? 'max(env(safe-area-inset-top,0px),env(safe-area-inset-bottom,0px))' : 'max(env(safe-area-inset-left,0px),env(safe-area-inset-right,0px))');
  W = w; H = h; TH = Math.round(Math.max(54, Math.min(92, H * 0.17))); z.style.setProperty('--th', TH + 'px'); dpr = Math.min(2, devicePixelRatio || 1); C.width = Math.round(W * dpr); C.height = Math.round(H * dpr);
  E = Math.min(W / M.LX, (H - TH - 4) / (M.LY + 44)); OX = (W - M.LX * E) / 2; OY = H - TH - 4 - M.LY * E - Math.max(0, (H - TH - 4 - (M.LY + 44) * E) / 2); peindre();
}
// Le terrain ne change jamais : peint une fois par taille d'écran.
function peindre() { fond = toile(C.width, C.height); const x = fond.getContext('2d'), f = I.terrain; x.scale(dpr, dpr); if (f) { const h = H - TH, e = Math.max(W / f.naturalWidth, h / f.naturalHeight); x.drawImage(f, (W - f.naturalWidth * e) / 2, (h - f.naturalHeight * e) / 2, f.naturalWidth * e, f.naturalHeight * e); } else { x.fillStyle = '#9ecb5a'; x.fillRect(0, 0, W, H); } }
const px = (x) => OX + x * E, py = (y) => OY + y * E;
const ici = (e) => { const x = tourne ? e.clientY : e.clientX, y = tourne ? innerWidth - e.clientX : e.clientY; return { x: (x - OX) / E, y: (y - OY) / E }; };

// --- Le geste : depuis une troupe on change son chemin, sinon on envoie la troupe choisie.
C.addEventListener('pointerdown', (e) => {
  e.preventDefault(); pret(); if (!marche || trait) return; const p = ici(e); try { C.setPointerCapture(e.pointerId); } catch { /* sans capture */ }
  let u = null, d = Math.max(34, 30 / E); if (M.dist(p, M.porte(0)) > 60) for (const v of j.u) if (!v.camp) { const q = Math.min(M.dist(p, v), Math.hypot(p.x - v.x, p.y - v.y + M.TROUPES[v.type].h * 0.45)); if (q < d) { d = q; u = v; } }
  trait = { id: e.pointerId, g: u?.g ?? 0, type: u?.type ?? type, pts: [p] }; note(u ? 520 : 400, 0.06, 0.07, 'triangle', 600);
});
addEventListener('pointermove', (e) => { if (trait?.id !== e.pointerId) return; const l = trait.pts; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const p = ici(q); if (M.dist(p, l.at(-1)) > 5) { l.push(p); if (espace('trait', 70)) note(300 + ((l.length * 9) % 300), 0.03, 0.025, 'sine'); } } });
addEventListener('pointercancel', (e) => { if (trait?.id === e.pointerId) trait = null; });
addEventListener('pointerup', (e) => {
  if (trait?.id !== e.pointerId) return; const q = trait; trait = null; if (!marche) return; q.pts.push(ici(e)); let L = 0; for (let i = 1; i < q.pts.length; i++) L += M.dist(q.pts[i], q.pts[i - 1]);
  if (L < 40) { mot(q.g ? 'Garde le doigt posé et trace son nouveau chemin' : 'Garde le doigt posé et trace un chemin', 1800); return; }
  if (q.g) { if (M.devier(j, 0, q.g, q.pts)) { note(620, 0.12, 0.1, 'triangle', 880); vibre(12); memo.devie = true; } return; }
  const r = M.envoyer(j, 0, q.type, q.pts); if (r === 'part') depart(); else if (r) { note(330, 0.1, 0.07, 'square', 300); mot('En attente d’énergie : elle partira toute seule', 1800); } if (lecon === 1) { lecon = 2; j.ia.t = 5; $('mot').classList.remove('vu'); }
  panneau();
});
const depart = () => { note(300, 0.14, 0.12, 'square', 700); vibre(15); eclats(M.porte(0).x, M.porte(0).y, '#e0b27a', 9); };

// --- Dessin.
function image(n, x, y, h, flip, rot = 0) { const i = I[n]; if (!i) return; const w = ((i.naturalWidth ?? i.width) / (i.naturalHeight ?? i.height)) * h; X.save(); X.translate(x, y); if (flip) X.scale(-1, 1); if (rot) X.rotate(rot); X.drawImage(i, -w / 2, -h, w, h); X.restore(); }
const ombre = (x, y, l) => { X.fillStyle = 'rgba(30,40,10,.3)'; X.beginPath(); X.ellipse(x, y, l, l * 0.38, 0, 0, 7); X.fill(); };
function ligne(l, col, ep, tirets, fleche) { if (l.length < 2) return; X.lineJoin = X.lineCap = 'round'; X.beginPath(); l.forEach((p, i) => (i ? X.lineTo(px(p.x), py(p.y)) : X.moveTo(px(p.x), py(p.y)))); X.setLineDash(tirets ? [ep * 2.4, ep * 2.4] : []); X.lineDashOffset = -t * 40; X.lineWidth = ep; X.strokeStyle = col; X.stroke(); X.setLineDash([]); if (fleche) { const a = l.at(-1), b = l[Math.max(0, l.length - 4)], r = Math.atan2(a.y - b.y, a.x - b.x), s = ep * 2.6; X.save(); X.translate(px(a.x), py(a.y)); X.rotate(r); X.fillStyle = col; X.beginPath(); X.moveTo(s * 1.3, 0); X.lineTo(-s * 0.7, s); X.lineTo(-s * 0.7, -s); X.fill(); X.restore(); } }
function traits() {
  const vus = new Set(); for (const v of j.u) { if (vus.has(v.g) || v.k >= v.l.length - 1) continue; vus.add(v.g); X.globalAlpha = v.camp ? 0.5 : 0.55; ligne([v, ...v.l.slice(v.k)], v.camp ? '#e0322c' : '#1f55ff', 4, true, true); } X.globalAlpha = 1;
  const a = j.camps[0].attend; if (a) { X.globalAlpha = 0.45 + Math.sin(t * 6) * 0.15; ligne([M.porte(0), ...a.l], '#fff', 5, true, true); X.globalAlpha = 1; }
  if (trait) { const u = trait.g ? j.u.find((v) => v.g === trait.g) : null; if (trait.g && !u) { trait = null; return; } const d = u ?? M.porte(0), l = [d, ...M.chemin(d, trait.pts)]; ligne(l, '#2a2030', 11, false, false); ligne(l, trait.g ? '#ffd23f' : '#fff', 6, false, true); const f = l.at(-1); X.globalAlpha = 0.6; image(trait.type, px(f.x), py(f.y) - 26, M.TROUPES[trait.type].h * E, false); X.globalAlpha = 1; }
}
function unite(v) {
  const T = M.TROUPES[v.type], h = T.h * Math.max(E, 0.62), x0 = px(v.x), y0 = py(v.y), pas = Math.sin(v.marche * 0.25 + v.id), bouge = v.etat === 'marche' || v.etat === 'approche', c = v.coup, el = c > 0.55 ? (1 - c) / 0.45 : c / 0.55, s = T.zone ? -0.1 : 0.3, x = x0 + Math.cos(v.dir) * el * h * s, y = y0 + Math.sin(v.dir) * el * h * s * 0.7 - (bouge ? Math.abs(pas) * h * 0.09 : 0), g = Math.cos(v.dir) < -0.05 || (Math.abs(Math.cos(v.dir)) <= 0.05 && v.camp === 1);
  if (trait && trait.g === v.g) { X.strokeStyle = '#ffd23f'; X.lineWidth = 4; X.beginPath(); X.ellipse(x0, y0, h * 0.5, h * 0.2, 0, 0, 7); X.stroke(); } else { X.fillStyle = v.camp ? 'rgba(224,50,44,.45)' : 'rgba(31,85,255,.45)'; X.beginPath(); X.ellipse(x0, y0, h * 0.38, h * 0.15, 0, 0, 7); X.fill(); }
  image(v.type + (v.camp ? '_r' : '') + (v.touche > 0 ? '_b' : ''), x, y + 3, h, g, el * (T.zone ? -0.1 : 0.25) + (bouge ? pas * 0.05 : 0));
  if (v.vie < v.max) { const l = h * 0.6, q = y0 - h - 6; X.fillStyle = '#2a1626'; X.fillRect(x0 - l / 2 - 1, q - 1, l + 2, 6); X.fillStyle = v.camp ? '#ff5a4d' : '#5fd35a'; X.fillRect(x0 - l / 2, q, l * Math.max(0, v.vie / v.max), 4); }
}
function base(n) {
  const c = j.camps[n], b = M.BASES[n], h = 142 * E, sec = calme ? 0 : Math.sin(t * 60) * (c.tremble ?? 0) * 4, x = px(b.x) + sec, y = py(b.y + 34); ombre(px(b.x), y - 4, 60 * E); image('base' + (n ? '_r' : ''), x, y, h, n === 1);
  const l = 104 * E, q = py(b.y + 42), r = c.vie / c.max, z = Math.max(13, 17 * E); X.fillStyle = '#2a2030e6'; X.beginPath(); X.roundRect(px(b.x) - l / 2 - 2, q - 2, l + 4, z + 4, 6); X.fill(); X.fillStyle = r < 0.3 && Math.sin(t * 10) > 0 ? '#fff' : n ? '#ff5a4d' : '#4c8bff'; if (r > 0) { X.beginPath(); X.roundRect(px(b.x) - l / 2, q, Math.max(6, l * r), z, 4); X.fill(); } texte(Math.ceil(c.vie), px(b.x), q + z - 3, z - 2, '#fff');
}
const eclats = (x, y, col, n, v = 130, r = 4) => { for (let i = 0; i < n && bouts.length < 220; i++) { const a = Math.random() * 6.28, s = v * (0.3 + Math.random()); bouts.push({ x: px(x), y: py(y), vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.7 - 50, vie: 0.35 + Math.random() * 0.35, col, r: r * (0.5 + Math.random()) }); } };
function texte(s, x, y, p, col) { X.font = `${p}px ${POLICE}`; X.textAlign = 'center'; X.lineJoin = 'round'; X.lineWidth = p * 0.24; X.strokeStyle = '#2a2030'; X.strokeText(s, x, y); X.fillStyle = col; X.fillText(s, x, y); }
function dessiner(dt) {
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; if (fond) X.drawImage(fond, 0, 0); X.setTransform(dpr, 0, 0, dpr, 0, 0); secousse = Math.max(0, secousse - dt * 3); if (!calme && secousse) X.translate(Math.sin(t * 71) * secousse * 4, Math.cos(t * 83) * secousse * 4);
  traits(); const l = [...M.ROCS.map((r) => ({ y: r.y + r.r * 0.7, f: () => { ombre(px(r.x), py(r.y + r.r * 0.55), r.r * E * 1.05); image(r.d, px(r.x), py(r.y + r.r * 0.95), r.r * 2.15 * E, r.x > 500); } })), { y: M.BASES[0].y + 10, f: () => base(0) }, { y: M.BASES[1].y + 10, f: () => base(1) }, ...j.u.map((v) => ({ y: v.y, f: () => unite(v) })), ...j.pieces.map((p) => ({ y: p.y, f: () => { ombre(px(p.x), py(p.y), 13 * E); image('piece', px(p.x), py(p.y) - 4 - Math.abs(Math.sin(t * 3 + p.id)) * 7, 34 * E, false); } }))];
  for (const c of corps) { c.vie -= dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 700 * dt; X.globalAlpha = Math.max(0, Math.min(1, c.vie * 2.5)); image(c.n, c.x, c.y, c.h, c.flip, c.rot += c.vr * dt); } X.globalAlpha = 1; corps = corps.filter((c) => c.vie > 0);
  l.sort((a, b) => a.y - b.y); for (const o of l) o.f();
  for (const q of j.tirs) { const k = Math.min(1, q.t / q.dur), x = px(q.x + (q.cx - q.x) * k), y = py(q.y + (q.cy - 14 - q.y) * k) - (q.zone ? Math.sin(k * 3.14) * 34 : 0), r = (q.zone ? 8 : 4.5) * Math.max(E, 0.7); X.fillStyle = q.zone ? '#2a2430' : '#fff3a6'; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); if (!q.zone) { X.strokeStyle = '#8a4a10'; X.lineWidth = 2; X.stroke(); } }
  for (const p of bouts) { p.vie -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; X.globalAlpha = Math.max(0, Math.min(1, p.vie * 3)); X.fillStyle = p.col; X.beginPath(); X.arc(p.x, p.y, p.r, 0, 7); X.fill(); } bouts = bouts.filter((p) => p.vie > 0);
  for (const p of textes) { p.vie -= dt; p.y -= 30 * dt; X.globalAlpha = Math.max(0, Math.min(1, p.vie * 2)); texte(p.s, p.x, p.y, p.p, p.col); } X.globalAlpha = 1; textes = textes.filter((p) => p.vie > 0);
  if (lecon === 1 && marche && !trait) doigt();
}
const MAIN = new Path2D('M14 46C6 36 3 30 5 27s6-1 8 3V7c0-5 7-5 7 0v14c1-3 6-3 7 1 1-3 6-2 6 2 2-2 5-1 5 3 0 8-1 13-5 19Z');
// Leçon : un doigt montre le geste, en passant par le haut.
function doigt() { const p = M.porte(0), l = M.chemin(p, Array.from({ length: 30 }, (_, i) => ({ x: p.x + ((i + 1) / 30) * 640, y: p.y - Math.sin(((i + 1) / 30) * 3.14) * 175 }))), k = Math.min(1, (t % 2.4) / 1.7), n = Math.max(2, Math.ceil(l.length * k)), q = l[Math.min(l.length, n) - 1]; X.globalAlpha = 0.85; ligne(l.slice(0, n), '#fff', 6, true, true); X.globalAlpha = 1; const x = px(q.x), y = py(q.y); X.save(); X.translate(x - 14, y - 2); X.fillStyle = '#fff'; X.strokeStyle = '#2a2030'; X.lineWidth = 3; X.lineJoin = 'round'; X.fill(MAIN); X.stroke(MAIN); X.restore(); }

// --- Sons, sans fichier.
let A, B; const pret = () => { if (!memo.son) return; try { if (!A) { A = new AudioContext(); if (navigator.audioSession) navigator.audioSession.type = 'playback'; B = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = B.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (A.state !== 'running') A.resume(); } catch { A = null; } };
const note = (f, d, v = 0.1, type = 'triangle', vers = f, dans = 0) => { if (!A || !memo.son) return; const o = A.createOscillator(), g = A.createGain(), a = A.currentTime + dans; o.type = type; o.frequency.setValueAtTime(f, a); o.frequency.exponentialRampToValueAtTime(vers, a + d); g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(0.001, a + d); o.connect(g).connect(A.destination); o.start(a); o.stop(a + d); };
const souffle = (d, v, fr) => { if (!A || !memo.son) return; const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(), a = A.currentTime; s.buffer = B; f.type = 'lowpass'; f.frequency.value = fr; g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(0.001, a + d); s.connect(f).connect(g).connect(A.destination); s.start(a, Math.random() * 0.4, d); };
const vibre = (x) => { try { navigator.vibrate?.(x); } catch { /* absent */ } }, quand = {}, espace = (k, ms) => { const n = performance.now(); if (n - (quand[k] ?? -1e9) < ms) return false; quand[k] = n; return true; };
let motFin; const mot = (s, ms = 2600) => { $('mot').textContent = s; $('mot').classList.add('vu'); clearTimeout(motFin); motFin = setTimeout(() => $('mot').classList.remove('vu'), ms); };
const appuyer = (z, f) => { z.addEventListener('pointerdown', (e) => { e.preventDefault(); pret(); f(); }); z.addEventListener('click', (e) => { if (!e.detail) { pret(); f(); } }); };
for (const k of TYPES) { const b = document.createElement('button'); b.className = 'carte'; b.id = 'c-' + k; b.innerHTML = `<img alt="" src="img/${k}.webp${V}"><span>${M.TROUPES[k].nom}<em>${M.TROUPES[k].prix}</em></span>`; $('bas').insertBefore(b, $('en')); appuyer(b, () => { type = k; note(480, 0.05, 0.08, 'triangle', 620); panneau(); }); }
const sonner = () => { $('son').textContent = memo.son ? 'Son' : 'Muet'; }; appuyer($('son'), () => { memo.son = !memo.son; garder(); sonner(); pret(); }); sonner();
const mettre = (e, s) => { if (e.textContent !== s) e.textContent = s; };
function panneau() { const c = j.camps[0]; for (const k of TYPES) { const b = $('c-' + k); b.classList.toggle('ici', k === type); b.setAttribute('aria-pressed', k === type); b.classList.toggle('non', c.en < M.TROUPES[k].prix); } $('en').children[0].style.width = (c.en / M.PLEIN) * 100 + '%'; mettre($('en').children[2], 'Énergie ' + Math.floor(c.en)); mettre($('niv'), 'Niveau ' + j.niveau); const s = Math.max(0, Math.ceil(M.DUREE - j.t)); mettre($('temps'), s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : 'Fin !'); $('temps').classList.toggle('fin', s <= 20); }
function evenements(l) {
  for (const e of l) {
    if (e.e === 'mort') { const h = M.TROUPES[e.type].h * E, g = Math.cos(e.dir) < 0; corps.push({ n: e.type + (e.camp ? '_r' : ''), x: px(e.x), y: py(e.y), vx: g ? 110 : -110, vy: -220, vr: g ? 6 : -6, rot: 0, h, flip: g, vie: 0.6 }); eclats(e.x, e.y - 20, e.camp ? '#ff5a4d' : '#4c8bff', 9); if (espace('mort', 50)) note(e.type === 'poule' ? 900 : 520, 0.14, 0.08, 'square', 310); }
    else if (e.e === 'touche') { if (e.dos && espace('dos' + e.camp, 500)) { textes.push({ s: 'Dans le dos !', x: px(e.x), y: py(e.y) - 60 * E, vie: 0.8, p: 16, col: e.camp ? '#ffd23f' : '#ff9a90' }); if (e.camp) note(880, 0.09, 0.08, 'triangle', 1200); } }
    else if (e.e === 'coup') { if (espace('coup', 60)) souffle(0.08, 0.14, 1800); }
    else if (e.e === 'tir') { if (espace('tir', 60)) souffle(0.15, 0.24, 1100); }
    else if (e.e === 'boum') { eclats(e.x, e.y - 8, '#ff8a2b', 10, 170, 5); secousse = Math.max(secousse, 0.4); }
    else if (e.e === 'pris') { eclats(e.x, e.y - 14, '#ffd23f', 12, 160, 4); if (!e.camp) { textes.push({ s: '+1,5', x: px(e.x), y: py(e.y) - 30, vie: 1, p: 19, col: '#ffd23f' }); note(990, 0.08, 0.1, 'square'); note(1320, 0.2, 0.1, 'square', undefined, 0.08); } }
    else if (e.e === 'part') { if (!e.camp) depart(); }
    else if (e.e === 'base') { j.camps[e.camp].tremble = 1; if (espace('base', 90)) souffle(0.12, 0.2, 700); if (!e.camp && espace('alerte', 7000)) { mot('Ta base est attaquée !', 1500); vibre(40); } }
    else if (e.e === 'prolonge') mot('Égalité ! Le prochain qui touche une base gagne', 4000);
    else if (e.e === 'gagne' || e.e === 'perdu') finir(e.e === 'gagne');
  }
}
function conseils() { if (memo.parties || lecon < 2) return; const dire = (k, si, s) => { if (dit[k] || !si || !espace('conseil', 5500)) return; dit[k] = 1; mot(s, 4600); }; dire('dos', j.u.some((v) => v.camp && v.k > 3), 'Contourne-le : un coup dans le dos fait double'); dire('piece', j.pieces.length, 'Passe sur les pièces pour gagner de l’énergie'); dire('devie', !memo.devie && j.u.some((v) => !v.camp && M.dist(v, M.porte(0)) > 150), 'Pose le doigt sur une troupe pour changer son chemin'); }
function finir(ok) {
  marche = false; trait = null; secousse = 1; const b = M.BASES[ok ? 1 : 0]; for (let i = 0; i < 5; i++) setTimeout(() => { eclats(b.x + (Math.random() - 0.5) * 70, b.y - Math.random() * 90, ['#ffd23f', '#ff8a2b', '#8d7a66'][i % 3], 24, 260, 7); souffle(0.35, 0.3, 800); secousse = 0.8; }, i * 170);
  memo.parties++; if (ok) { memo.ouvert = Math.max(memo.ouvert, Math.min(M.NIVEAUX, j.niveau + 1)); memo.niveau = Math.min(M.NIVEAUX, j.niveau + 1); } garder(); (ok ? [520, 660, 780, 1040] : [620, 520, 415]).forEach((f, i) => note(f, 0.28, 0.14, 'triangle', f, 0.3 + i * 0.14));
  const c = j.camps[0]; setTimeout(() => accueil(ok ? 'Victoire !' : 'Défaite', ok ? `Ennemis battus : ${c.tues}. Coups dans le dos : ${c.dos}.` : ASTUCES[memo.parties % ASTUCES.length], ok ? (j.niveau < M.NIVEAUX ? 'Niveau suivant' : 'Rejouer') : 'Revanche'), 1200);
}
function accueil(titre, s, b) { mettre($('titre'), titre); mettre($('texte'), s); $('jouer').textContent = b; $('voile').hidden = false; $('niveaux').innerHTML = Array.from({ length: M.NIVEAUX }, (_, i) => `<button data-n="${i + 1}" class="${i + 1 === memo.niveau ? 'ici' : i + 1 > memo.ouvert ? 'clos' : ''}" aria-label="Niveau ${i + 1}">${i + 1}</button>`).join(''); }
const niveau = (e) => { const n = +e.target.dataset?.n; if (!n || n > memo.ouvert) return; memo.niveau = n; garder(); for (const b of $('niveaux').children) b.classList.toggle('ici', +b.dataset.n === n); }; $('niveaux').addEventListener('pointerdown', niveau); $('niveaux').addEventListener('click', niveau);
let charge = false; appuyer($('jouer'), () => { if (!charge) return; neuve(); $('voile').hidden = true; marche = true; if (!memo.parties) { lecon = 1; j.ia.t = 1e9; mot('Trace le chemin de ta troupe avec le doigt', 60000); } });
function neuve() { j = M.neuf(memo.niveau); bouts = []; textes = []; corps = []; trait = null; lecon = 0; dit = {}; type = 'tank'; panneau(); }

let avant = performance.now(), dette = 0; const DT = 1 / 60;
function boucle(m) {
  const dt = Math.min(0.05, (m - avant) / 1000); avant = m; t += dt;
  // Le temps ralentit pendant qu'on trace : on peut réfléchir sans stress. Il s'arrête pendant la leçon.
  if (marche) { dette += lecon === 1 ? 0 : dt * (trait ? 0.45 : 1); const l = []; while (dette >= DT && !j.fin) { dette -= DT; l.push(...M.avancer(j, DT)); } evenements(l); if (espace('panneau', 100)) panneau(); conseils(); }
  for (const c of j.camps) c.tremble = Math.max(0, (c.tremble ?? 0) - dt * 4); dessiner(dt); requestAnimationFrame(boucle);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) A?.suspend(); else if (memo.son) A?.resume(); });
addEventListener('resize', taille); addEventListener('contextmenu', (e) => e.preventDefault()); neuve(); taille(); accueil('Trace ta guerre', 'Trace au doigt le chemin de tes troupes, contourne l’ennemi et détruis sa base.', 'Chargement…'); requestAnimationFrame(boucle);
Promise.all(TOUT.map(charger)).then(() => { for (const n of CAMPS) camper(n); peindre(); charge = true; $('jouer').textContent = memo.parties ? 'Jouer' : 'À l’attaque !'; });
globalThis.__essai = { get j() { return j; }, get charge() { return charge; }, get type() { return type; }, memo, get marche() { return marche; }, manque: () => TOUT.filter((n) => !I[n]), ecran: (p) => { const x = px(p.x), y = py(p.y); return tourne ? { x: innerWidth - y, y: x } : { x, y }; } };
}
