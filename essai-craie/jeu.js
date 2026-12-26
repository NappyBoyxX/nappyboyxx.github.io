// Écran, doigt et sons. Les règles sont dans moteur.js.
{
const M = globalThis.Moteur, $ = (i) => document.getElementById(i), C = $('toile'), X = C.getContext('2d'), calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const BLANC = '#f7f3e6', JAUNE = '#ffd84d', ROSE = '#ff8fa3', BLEU = '#8fdcff', ORANGE = '#ff9a4d', VERT = '#a8e88a', TEINTE = { fleche: JAUNE, canon: ROSE, glace: BLEU }, BETE = { rond: VERT, vif: ORANGE, gros: '#c9a2ff' };
const NOMS = { fleche: ['Flèche', 'tire vite'], canon: ['Canon', 'touche en groupe'], glace: ['Glace', 'ralentit'] };
let memo = { record: 0, parties: 0, son: true }; try { Object.assign(memo, JSON.parse(localStorage.getItem('craie') ?? '{}')); } catch { /* stockage fermé */ }
const garder = () => { try { localStorage.setItem('craie', JSON.stringify(memo)); } catch { /* tant pis */ } };
let j, ech = 1, ox = 0, oy = 0, dpr = 1, sale = true, t = 0, secousse = 0, rapide = false, bulles = [], textes = [], bout = 0, touche = null, aide = 0;

// --- Dessin à la craie : traits qui tremblent un peu, puis grain qui les ronge.
const tremble = (n, g) => { const s = Math.sin(n * 91.7 + g * 47.3) * 43758.5; return (s - Math.floor(s) - 0.5) * 2; };
function trait(c, pts, ferme, g = 0, amp = 1) { c.beginPath(); pts.forEach(([x, y], i) => { const a = x + tremble(i, g) * amp, b = y + tremble(i + 50, g) * amp; i ? c.lineTo(a, b) : c.moveTo(a, b); }); if (ferme) c.closePath(); }
const rond = (x, y, r, n = 12, rx = 1) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * 6.283) * r * rx, y + Math.sin((i / n) * 6.283) * r]);
const grain = document.createElement('canvas'); grain.width = grain.height = 160; { const g = grain.getContext('2d'), d = g.createImageData(160, 160); for (let i = 3; i < d.data.length; i += 4) d.data[i] = Math.random() < 0.3 ? 60 + Math.random() * 150 : 0; g.putImageData(d, 0, 0); }
const fond = document.createElement('canvas'), couche = document.createElement('canvas'), F = fond.getContext('2d'), K = couche.getContext('2d');
function taille() {
  const b = $('aire').getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); for (const c of [C, fond, couche]) { c.width = Math.round(b.width * dpr); c.height = Math.round(b.height * dpr); }
  ech = Math.min(b.width / M.L, b.height / M.H); ox = (b.width - M.L * ech) / 2; oy = (b.height - M.H * ech) / 2;
  const w = C.width, h = C.height, g = F.createLinearGradient(0, 0, w * 0.4, h); g.addColorStop(0, '#2f6350'); g.addColorStop(1, '#234a3c'); F.fillStyle = g; F.fillRect(0, 0, w, h);
  F.lineCap = 'round'; for (let i = 0; i < 26; i++) { F.strokeStyle = `rgba(240,245,230,${0.012 + Math.random() * 0.025})`; F.lineWidth = (20 + Math.random() * 50) * dpr; const x = Math.random() * w, y = Math.random() * h; F.beginPath(); F.moveTo(x, y); F.quadraticCurveTo(x + w * 0.2, y - h * 0.08, x + w * (0.2 + Math.random() * 0.3), y + h * 0.05); F.stroke(); }
  sale = true;
}
const repere = (c) => c.setTransform(ech * dpr, 0, 0, ech * dpr, ox * dpr, oy * dpr);
function ligne(c, pts, a, b) { c.beginPath(); for (let i = a; i <= b; i++) i === a ? c.moveTo(pts[i].x, pts[i].y) : c.lineTo(pts[i].x, pts[i].y); c.stroke(); }

function dessinerTour(c, q, fantome) {
  const col = TEINTE[q.type]; c.save(); c.translate(q.x, q.y); c.globalAlpha = fantome ? 0.55 + 0.35 * Math.sin(t * 5) : 1; c.lineJoin = c.lineCap = 'round';
  c.fillStyle = '#1c3b30'; trait(c, rond(0, 2, 19), true, q.x); c.fill(); c.strokeStyle = col; c.lineWidth = 2.6; c.stroke();
  if (q.type === 'glace') { c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.save(); c.rotate(i * 1.047 + (fantome ? 0 : t * 0.4)); c.beginPath(); c.moveTo(-13, 0); c.lineTo(13, 0); c.moveTo(-9, -4); c.lineTo(-6, 0); c.lineTo(-9, 4); c.moveTo(9, -4); c.lineTo(6, 0); c.lineTo(9, 4); c.stroke(); c.restore(); } }
  else {
    c.rotate(q.angle || -1.57); c.translate(-(q.recul ?? 0) * 5, 0); c.fillStyle = col;
    if (q.type === 'canon') { trait(c, [[-4, -8], [20, -7], [22, 7], [-4, 8]], true, 3, 0.6); c.fill(); c.beginPath(); c.arc(-3, 0, 10, 0, 7); c.fill(); c.fillStyle = '#1c3b30'; c.beginPath(); c.arc(-3, 0, 4, 0, 7); c.fill(); }
    else { c.lineWidth = 3.4; c.beginPath(); c.moveTo(3, -15); c.quadraticCurveTo(15, 0, 3, 15); c.moveTo(-12, 0); c.lineTo(20, 0); c.moveTo(14, -5); c.lineTo(21, 0); c.lineTo(14, 5); c.stroke(); c.lineWidth = 1.2; c.beginPath(); c.moveTo(3, -15); c.lineTo(-6, 0); c.lineTo(3, 15); c.stroke(); }
  }
  c.restore(); c.globalAlpha = 1; c.fillStyle = BLANC; for (let i = 1; i < q.niveau; i++) { c.beginPath(); c.arc(q.x + (i - q.niveau / 2) * 9, q.y + 27, 3, 0, 7); c.fill(); }
}
// Tout ce qui ne bouge pas : route, portées, cailloux, château, trou.
function dessinerCouche() {
  sale = false; K.setTransform(1, 0, 0, 1, 0, 0); K.globalCompositeOperation = 'source-over'; K.clearRect(0, 0, couche.width, couche.height); repere(K); K.lineCap = K.lineJoin = 'round';
  for (const q of j.tours) { const r = M.portee(q); K.globalAlpha = 0.09; K.fillStyle = TEINTE[q.type]; K.beginPath(); K.arc(q.x, q.y, r, 0, 7); K.fill(); K.globalAlpha = 0.6; K.strokeStyle = TEINTE[q.type]; K.lineWidth = 1.6; K.setLineDash([7, 7]); K.stroke(); K.setLineDash([]); } K.globalAlpha = 1;
  const r = j.route, n = r.length;
  if (n > 1) {
    K.strokeStyle = BLANC; K.lineWidth = 23; ligne(K, r, 0, n - 1); K.strokeStyle = '#3f6c5b'; K.lineWidth = 18; ligne(K, r, 0, n - 1);
    const feu = r.map((p) => j.tours.filter((q) => M.d(p, q) < M.portee(q)).length);
    for (let a = 0; a < n - 1;) { let b = a; while (b < n - 1 && feu[b + 1] === feu[a]) b++; const e = Math.min(n - 1, b + 1); if (feu[a]) { K.strokeStyle = feu[a] > 1 ? '#ff7a35' : '#d9903f'; ligne(K, r, a, e); } a = b + 1; }
    K.strokeStyle = 'rgba(247,243,230,.75)'; K.lineWidth = 2; K.setLineDash([5, 9]); ligne(K, r, 0, n - 1); K.setLineDash([]);
  }
  for (const c of j.cailloux) { K.fillStyle = '#54766a'; trait(K, rond(c.x, c.y, c.r, 8), true, c.x, 3); K.fill(); K.strokeStyle = BLANC; K.lineWidth = 2.2; K.stroke(); K.beginPath(); K.moveTo(c.x - c.r * 0.4, c.y - 2); K.lineTo(c.x, c.y - c.r * 0.45); K.stroke(); }
  const D = M.DEPART; K.fillStyle = '#122a22'; trait(K, rond(D.x, D.y, 13, 14, 1.9), true, 2); K.fill(); K.strokeStyle = BLANC; K.lineWidth = 3; K.stroke();
  const f = M.FIN; K.fillStyle = '#1c3b30'; K.strokeStyle = BLANC; K.lineWidth = 3; trait(K, [[-34, 24], [-34, -12], [-26, -12], [-26, -5], [-19, -5], [-19, -12], [-12, -12], [-12, -2], [12, -2], [12, -12], [19, -12], [19, -5], [26, -5], [26, -12], [34, -12], [34, 24]].map(([x, y]) => [x + f.x, y + f.y]), true, 5, 0.7); K.fill(); K.stroke();
  K.fillStyle = JAUNE; trait(K, [[-8, 24], [-8, 10], [0, 4], [8, 10], [8, 24]].map(([x, y]) => [x + f.x, y + f.y]), true, 6, 0.5); K.fill();
  K.fillStyle = ROSE; for (const s of [-23, 23]) { K.beginPath(); K.moveTo(f.x + s, f.y - 13); K.lineTo(f.x + s, f.y - 30); K.lineTo(f.x + s + 14, f.y - 25); K.lineTo(f.x + s + 1, f.y - 20); K.fill(); K.lineWidth = 2; K.beginPath(); K.moveTo(f.x + s, f.y - 13); K.lineTo(f.x + s, f.y - 31); K.stroke(); }
  K.setTransform(1, 0, 0, 1, 0, 0); K.globalCompositeOperation = 'destination-out'; K.fillStyle = K.createPattern(grain, 'repeat'); K.fillRect(0, 0, couche.width, couche.height); K.globalCompositeOperation = 'source-over';
}
function dessinerBete(b) {
  const g = Math.floor(t * 7) + b.r, saute = Math.abs(Math.sin(b.s * 0.12)) * 4, y = b.y - saute, r = b.r; X.lineJoin = X.lineCap = 'round';
  X.fillStyle = 'rgba(0,0,0,.25)'; X.beginPath(); X.ellipse(b.x, b.y + r * 0.8, r * 0.9, r * 0.35, 0, 0, 7); X.fill();
  X.strokeStyle = BLANC; X.lineWidth = 2.4; const p = Math.sin(b.s * 0.24) * 3; X.beginPath(); X.moveTo(b.x - r * 0.4, y + r * 0.7); X.lineTo(b.x - r * 0.45 + p, y + r * 1.15); X.moveTo(b.x + r * 0.4, y + r * 0.7); X.lineTo(b.x + r * 0.45 - p, y + r * 1.15); X.stroke();
  X.beginPath(); if (b.type === 'vif') { X.moveTo(b.x - 3, y - r); X.lineTo(b.x - 8, y - r - 8); X.moveTo(b.x + 3, y - r); X.lineTo(b.x + 8, y - r - 8); } else if (b.type === 'gros') { X.moveTo(b.x - 9, y - r * 0.8); X.lineTo(b.x - 15, y - r - 6); X.lineTo(b.x - 4, y - r); X.moveTo(b.x + 9, y - r * 0.8); X.lineTo(b.x + 15, y - r - 6); X.lineTo(b.x + 4, y - r); } else { X.moveTo(b.x, y - r); X.quadraticCurveTo(b.x + 2, y - r - 7, b.x + 6, y - r - 7); } X.stroke();
  X.fillStyle = b.touche ? '#fff' : b.froid ? BLEU : BETE[b.type]; trait(X, rond(b.x, y, r, 11), true, g, 0.9); X.fill(); X.stroke();
  X.fillStyle = '#fff'; for (const s of [-1, 1]) { X.beginPath(); X.arc(b.x + s * r * 0.36, y - r * 0.12, r * 0.3, 0, 7); X.fill(); } X.fillStyle = '#17231e'; for (const s of [-1, 1]) { X.beginPath(); X.arc(b.x + s * r * 0.36, y - r * 0.02, r * 0.15, 0, 7); X.fill(); }
  X.strokeStyle = '#17231e'; X.lineWidth = 1.8; X.beginPath(); X.arc(b.x, y + r * 0.32, r * 0.28, 0.2, 2.9); X.stroke();
  if (b.vie < b.max) { X.fillStyle = 'rgba(10,25,20,.7)'; X.fillRect(b.x - 12, y - r - 14, 24, 4); X.fillStyle = b.vie / b.max > 0.4 ? VERT : ROSE; X.fillRect(b.x - 12, y - r - 14, 24 * Math.max(0, b.vie / b.max), 4); }
}
function ecrire(s, x, y, px, col = BLANC) { X.font = `${px}px 'Gochi Hand','Chalkboard SE','Segoe Print',casual,sans-serif`; X.textAlign = 'center'; const l = X.measureText(s).width / 2 + 6; x = Math.max(l, Math.min(M.L - l, x)); X.lineWidth = 5; X.strokeStyle = '#1c3b30'; X.lineJoin = 'round'; X.strokeText(s, x, y); X.fillStyle = col; X.fillText(s, x, y); }
const poussiere = (x, y, col, n, v = 90) => { for (let i = 0; i < n && bulles.length < 260; i++) { const a = Math.random() * 6.3, s = v * (0.3 + Math.random()); bulles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vie: 0.35 + Math.random() * 0.35, col, r: 1 + Math.random() * 2.6 }); } };

function dessiner(dt) {
  if (sale) dessinerCouche();
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.drawImage(fond, 0, 0); secousse = Math.max(0, secousse - dt * 3); const s = calme ? 0 : secousse * 7 * dpr, sx = Math.sin(t * 70) * s, sy = Math.cos(t * 83) * s;
  X.drawImage(couche, sx, sy); repere(X); X.translate(sx / ech / dpr, sy / ech / dpr);
  const pris = j.phase === 'dessin' ? M.prises(j) : [];
  if (j.phase === 'dessin' || j.phase === 'vague') for (const g of j.gouttes) { const ok = pris.includes(g) || j.phase === 'vague'; if (j.phase === 'vague' && !j.dedans?.includes(g)) continue; X.save(); X.translate(g.x, g.y + Math.sin(t * 3 + g.x) * 2); X.rotate(-0.6); X.fillStyle = ok ? JAUNE : BLANC; X.strokeStyle = '#1c3b30'; X.lineWidth = 2; X.beginPath(); X.roundRect(-11, -4.5, 22, 9, 3); X.fill(); X.stroke(); X.restore(); if (j.phase === 'dessin') ecrire(ok ? '+40' : '+40', g.x, g.y + 22, 15, ok ? JAUNE : BLANC); }
  for (const q of j.tours) dessinerTour(X, q);
  if (j.phase === 'choix') { X.fillStyle = 'rgba(15,35,28,.5)'; X.fillRect(-300, -300, 1000, 1200); for (const q of j.choix) { X.globalAlpha = 0.16; X.fillStyle = TEINTE[q.type]; X.beginPath(); X.arc(q.x, q.y, M.portee(q), 0, 7); X.fill(); X.globalAlpha = 1; dessinerTour(X, q, true); ecrire(q.sur === undefined ? NOMS[q.type][0] : 'Plus forte', q.x, q.y - 26, 22, TEINTE[q.type]); ecrire(q.sur === undefined ? NOMS[q.type][1] : NOMS[q.type][0], q.x, q.y + (q.sur === undefined ? 38 : 46), 16); } }
  for (const b of [...j.betes].sort((a, c) => a.y - c.y)) dessinerBete(b);
  for (const q of j.tirs) { X.strokeStyle = X.fillStyle = TEINTE[q.type]; if (q.type === 'canon') { X.beginPath(); X.arc(q.x, q.y, 5, 0, 7); X.fill(); } else { const a = Math.atan2(q.c.y - q.y, q.c.x - q.x); X.lineWidth = 3; X.beginPath(); X.moveTo(q.x, q.y); X.lineTo(q.x - Math.cos(a) * 12, q.y - Math.sin(a) * 12); X.stroke(); } }
  for (const p of bulles) { p.vie -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.94; p.vy *= 0.94; X.globalAlpha = Math.max(0, Math.min(1, p.vie * 3)); X.fillStyle = p.col; X.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); } X.globalAlpha = 1; bulles = bulles.filter((p) => p.vie > 0);
  for (const p of textes) { p.vie -= dt; p.y -= 22 * dt; X.globalAlpha = Math.max(0, Math.min(1, p.vie * 2)); ecrire(p.s, p.x, p.y, 24, p.col); } X.globalAlpha = 1; textes = textes.filter((p) => p.vie > 0);
  if (j.phase === 'dessin' && !M.finie(j)) { const b = j.route.at(-1), r = 9 + Math.sin(t * 6) * 2; bout = Math.max(0, bout - dt * 4); X.strokeStyle = X.fillStyle = bout ? ROSE : JAUNE; X.lineWidth = 3; X.beginPath(); X.arc(b.x, b.y, r + 5, 0, 7); X.stroke(); X.beginPath(); X.arc(b.x, b.y, 6, 0, 7); X.fill(); }
  if (j.phase === 'dessin' && !touche && aide < 1 && j.route.length < 3) { // main qui montre le geste
    const u = Math.min(1, ((t % 3.4) / 2.6)), pt = (v) => { const y = 30 + v * 480; return [180 + Math.sin(v * 6.283) * -118, y]; }; X.strokeStyle = 'rgba(255,216,77,.75)'; X.lineWidth = 6; X.setLineDash([3, 12]); X.lineCap = 'round'; X.beginPath(); for (let v = 0; v <= u; v += 0.02) { const [x, y] = pt(v); v ? X.lineTo(x, y) : X.moveTo(x, y); } X.stroke(); X.setLineDash([]);
    const [x, y] = pt(u); X.fillStyle = BLANC; X.strokeStyle = '#1c3b30'; X.lineWidth = 2; X.save(); X.translate(x, y); X.rotate(-0.35); X.beginPath(); X.roundRect(-6, -2, 12, 36, 6); X.roundRect(-8, 24, 30, 26, 9); X.fill(); X.restore();
  }
}

// --- Sons, sans fichier.
let A, bruit, frotte; const pret = () => { if (!memo.son) return; try { if (!A) { A = new AudioContext(); if (navigator.audioSession) navigator.audioSession.type = 'playback'; const b = A.createBuffer(1, A.sampleRate, A.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; bruit = b; const s = A.createBufferSource(), f = A.createBiquadFilter(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 1.2; frotte = A.createGain(); frotte.gain.value = 0; s.connect(f).connect(frotte).connect(A.destination); s.start(); } if (A.state !== 'running') A.resume(); } catch { A = null; } };
const note = (f, d, v = 0.12, type = 'triangle', vers = f, dans = 0) => { if (!A || !memo.son) return; const o = A.createOscillator(), g = A.createGain(), a = A.currentTime + dans; o.type = type; o.frequency.setValueAtTime(f, a); o.frequency.exponentialRampToValueAtTime(vers, a + d); g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(0.001, a + d); o.connect(g).connect(A.destination); o.start(a); o.stop(a + d); };
const souffle = (d, v, fr) => { if (!A || !memo.son) return; const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(), a = A.currentTime; s.buffer = bruit; f.type = 'lowpass'; f.frequency.value = fr; g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(0.001, a + d); s.connect(f).connect(g).connect(A.destination); s.start(a, Math.random() * 0.5, d); };
const vibre = (ms) => { try { navigator.vibrate?.(ms); } catch { /* absent */ } };
let dernier = {}; const espace = (k, ms) => { const n = performance.now(); if (n - (dernier[k] ?? -1e9) < ms) return false; dernier[k] = n; return true; };

// --- Affichage autour du tableau.
const mot = (s) => { if ($('mot').textContent !== s) $('mot').textContent = s; };
function panneau() {
  $('vague').textContent = `Vague ${j.vague}`; $('coeurs').textContent = `♥ ${j.coeurs}`; const r = Math.max(0, M.reste(j) / j.max); $('craie').style.width = `${r * 100}%`;
  const b = j.route.at(-1), dessin = j.phase === 'dessin', finie = M.finie(j), court = dessin && !finie && M.reste(j) < M.d(b, M.FIN) * 1.08; $('baton').classList.toggle('peu', court);
  $('go').classList.toggle('non-pret', dessin ? !finie : j.phase !== 'vague'); $('go').setAttribute('aria-disabled', dessin ? !finie : j.phase !== 'vague'); $('go').textContent = j.phase === 'vague' ? 'Vite' : 'Lancer'; $('effacer').style.visibility = dessin && j.route.length > 1 ? 'visible' : 'hidden';
  if (j.phase === 'choix') mot('Choisis un renfort : touche-le');
  else if (j.phase === 'vague') mot(aide < 3 ? 'Garde le doigt sur « Vite »' : `${j.betes.length + j.file.length} monstres`);
  else if (dessin) mot(court ? 'Pas assez de craie : reviens en arrière' : finie ? (j.vague === 1 && j.route.some((p) => j.tours.some((q) => M.d(p, q) < M.portee(q))) === false ? 'Trop loin des tours : elles ne tirent pas' : 'Prêt ? Lance, ou retouche la route') : j.route.length < 3 ? 'Trace leur route jusqu’au château' : aide < 2 ? 'Orange = les tours tirent. Fais durer !' : 'Tourne autour des tours');
}
function neuve() { j = M.neuf(memo.parties ? 2 + Math.floor(Math.random() * 1e6) : 1); aide = memo.parties ? 3 : 0; bulles = []; textes = []; touche = null; $('fin').classList.remove('vu'); sale = true; panneau(); }
function evenements(l) {
  for (const e of l) {
    if (e.e === 'tir') { if (espace(e.type, 45)) e.type === 'canon' ? (souffle(0.16, 0.25, 900), note(420, 0.12, 0.1, 'triangle', 300)) : note(1250, 0.05, 0.035, 'square', 800); }
    else if (e.e === 'boum') { poussiere(e.x, e.y, ROSE, 12, 130); secousse = Math.max(secousse, 0.18); }
    else if (e.e === 'mort') { poussiere(e.x, e.y, BETE[e.type], e.type === 'gros' ? 34 : 16, 130); poussiere(e.x, e.y, BLANC, 6); const h = 500 + Math.random() * 160; note(h, 0.12, 0.13, 'triangle', h * 1.9); souffle(0.08, 0.12, 4000); }
    else if (e.e === 'coeur') { secousse = 1; textes.push({ s: 'Aïe !', x: e.x, y: e.y - 34, vie: 1.1, col: ROSE }); note(520, 0.25, 0.2, 'sawtooth', 310); vibre(60); }
    else if (e.e === 'gagne') { rapide = false; [660, 830, 990].forEach((f, i) => note(f, 0.2, 0.13, 'triangle', f, i * 0.09)); textes.push({ s: `Craie +${25 + 40 * e.pris}`, x: 180, y: 480, vie: 1.8, col: JAUNE }); memo.record = Math.max(memo.record, j.vague); garder(); }
    else if (e.e === 'perdu') { rapide = false; const mieux = j.vague > memo.record; memo.record = Math.max(memo.record, j.vague); memo.parties++; garder(); [620, 520, 415].forEach((f, i) => note(f, 0.3, 0.15, 'triangle', f, i * 0.17)); $('score').textContent = j.vague; $('record').textContent = mieux ? 'Nouveau record !' : `Ton record : vague ${memo.record}`; setTimeout(() => $('fin').classList.add('vu'), 700); }
  }
}

// --- Le doigt.
// Au lever du doigt, pas au « click » : le navigateur avale le click qui suit un trait rapide. Le click ne sert qu'au clavier.
const presser = (i, f) => { const b = $(i); b.addEventListener('pointerup', (e) => { const z = b.getBoundingClientRect(); if (e.clientX >= z.left - 8 && e.clientX <= z.right + 8 && e.clientY >= z.top - 8 && e.clientY <= z.bottom + 8) f(); }); b.addEventListener('click', (e) => { if (!e.detail) f(); }); };
const ou = (e) => { const b = C.getBoundingClientRect(); return { x: (e.clientX - b.left - ox) / ech, y: (e.clientY - b.top - oy) / ech }; };
C.addEventListener('pointerdown', (e) => {
  e.preventDefault(); pret(); if (touche) return; const p = ou(e);
  if (j.phase === 'choix') { let m = -1, dm = 46; j.choix.forEach((q, i) => { const d = M.d(q, p); if (d < dm) { dm = d; m = i; } }); if (m >= 0) { const q = j.choix[m]; M.choisir(j, m); poussiere(q.x, q.y, TEINTE[q.type], 26, 150); note(700, 0.16, 0.14, 'triangle', 1050); vibre(15); sale = true; panneau(); } return; }
  if (j.phase !== 'dessin') return; const b = j.route.at(-1), pres = M.d(b, p) < 44 && !M.finie(j), sur = j.route.some((q) => M.d(q, p) < 26);
  if (!pres && !sur) { if (j.route.length > 2 || M.d(b, p) > 80) { bout = 1; if (espace('loin', 1500)) textes.push({ s: 'Pars d’ici', x: b.x, y: b.y + 34, vie: 1.3, col: JAUNE }); return; } }
  touche = { id: e.pointerId, p, coupe: !pres && sur, d: p }; try { C.setPointerCapture(e.pointerId); } catch { /* doigt simulé */ }
});
C.addEventListener('pointermove', (e) => {
  if (!touche || e.pointerId !== touche.id || j.phase !== 'dessin') return; const p = ou(e);
  if (touche.coupe) { if (M.d(p, touche.d) < 9) return; M.reprendre(j, touche.d); touche.coupe = false; touche.p = touche.d; } // un simple appui ne détruit rien
  const n = Math.max(1, Math.ceil(M.d(touche.p, p) / 5)), av = j.route.length, a = touche.p; let r = '';
  const pris = M.prises(j).length, finie = M.finie(j);
  for (let i = 1; i <= n; i++) r = M.tirer(j, { x: a.x + ((p.x - a.x) * i) / n, y: a.y + ((p.y - a.y) * i) / n });
  touche.p = p; const bge = Math.abs(j.route.length - av); if (bge) { sale = true; const b = j.route.at(-1); if (j.route.length > av) poussiere(b.x, b.y, BLANC, Math.min(4, bge), 35); if (frotte) { frotte.gain.setTargetAtTime(Math.min(0.12, 0.03 + bge * 0.012), A.currentTime, 0.02); frotte.gain.setTargetAtTime(0, A.currentTime + 0.05, 0.04); } }
  if (M.prises(j).length > pris) { note(880, 0.1, 0.12); note(1320, 0.16, 0.12, 'triangle', 1320, 0.08); vibre(12); }
  if (r === 'bloque') bout = 1; if (r === 'vide' && espace('vide', 600)) { bout = 1; $('baton').classList.remove('non'); void $('baton').offsetWidth; $('baton').classList.add('non'); note(340, 0.14, 0.12, 'square', 310); vibre(20); }
  if (r === 'fini' && !finie) { touche = null; note(660, 0.12, 0.14); note(990, 0.2, 0.14, 'triangle', 990, 0.1); vibre(25); poussiere(M.FIN.x, M.FIN.y, JAUNE, 24, 140); aide = Math.max(aide, 1); }
  panneau();
});
const lever = (e) => { if (touche?.id === e.pointerId) touche = null; }; C.addEventListener('pointerup', lever); C.addEventListener('pointercancel', lever);
$('go').addEventListener('pointerdown', () => { pret(); if (j.phase === 'vague') { rapide = true; aide = 3; } });
for (const n of ['pointerup', 'pointercancel', 'pointerleave', 'blur']) $('go').addEventListener(n, () => { rapide = false; });
presser('go', () => { if (j.phase !== 'dessin') return; if (!M.finie(j)) { const b = j.route.at(-1); bout = 1; if (espace('loin', 1300)) textes.push({ s: 'Va jusqu’au château', x: b.x, y: b.y + 34, vie: 1.3, col: JAUNE }); return; } j.dedans = M.prises(j); if (M.lancer(j)) { aide = Math.max(aide, 2); note(520, 0.12, 0.14, 'triangle', 780); panneau(); } });
$('go').addEventListener('contextmenu', (e) => e.preventDefault()); C.addEventListener('contextmenu', (e) => e.preventDefault());
presser('effacer', () => { if (j.phase !== 'dessin') return; for (let i = 0; i < j.route.length; i += 3) poussiere(j.route[i].x, j.route[i].y, BLANC, 1, 40); j.route.length = 1; souffle(0.25, 0.12, 2500); sale = true; panneau(); });
presser('rejouer', () => { pret(); neuve(); });
const son = () => { $('son').textContent = memo.son ? 'Son' : 'Muet'; }; presser('son', () => { memo.son = !memo.son; garder(); son(); if (memo.son) pret(); }); son();

let avant = performance.now(), dette = 0; const DT = 1 / 60;
function image(m) {
  const dt = Math.min(0.05, (m - avant) / 1000); avant = m; t += dt;
  if (j.phase === 'vague') { dette += dt * (rapide ? 3 : 1.15); const l = []; while (dette >= DT) { dette -= DT; l.push(...M.avancer(j, DT)); } evenements(l); if (l.length || espace('panneau', 200)) panneau(); }
  dessiner(dt); requestAnimationFrame(image);
}
addEventListener('resize', taille); new ResizeObserver(taille).observe($('aire')); neuve(); taille(); document.fonts?.ready.then(() => { sale = true; }); requestAnimationFrame(image);
globalThis.__essai = { get j() { return j; }, neuve, panneau, salir: () => { sale = true; }, ecran: (p) => { const b = C.getBoundingClientRect(); return { x: b.left + ox + p.x * ech, y: b.top + oy + p.y * ech }; } };
}
