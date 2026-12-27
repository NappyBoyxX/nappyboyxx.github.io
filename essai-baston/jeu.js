// Écran, boutons et sons. Les règles sont dans moteur.js.
{
const M = globalThis.Moteur, $ = (i) => document.getElementById(i), C = $('toile'), X = C.getContext('2d'), calme = matchMedia('(prefers-reduced-motion:reduce)').matches, POLICE = "'Lilita One','Arial Rounded MT Bold',system-ui,sans-serif";
let memo = { niveau: 1, ouvert: 1, son: true, parties: 0 }; try { Object.assign(memo, JSON.parse(localStorage.getItem('baston') ?? '{}')); } catch { /* fermé */ }
const garder = () => { try { localStorage.setItem('baston', JSON.stringify(memo)); } catch { /* tant pis */ } };
const ASTUCES = ['Les costauds devant, les tireurs derrière.', 'La mêlée bat les tireurs. Les tireurs battent les costauds. Les costauds battent la mêlée.', 'Chaque ennemi battu rapporte de l’or et de l’expérience.', 'Change d’âge dès que possible : tes troupes deviennent deux fois plus fortes.', 'Garde ton pouvoir pour un gros paquet d’ennemis.', 'Une tourelle te sauve quand ta base est attaquée.'];

// --- Images : le bleu est recoloré en rouge pour l'ennemi, une seule fois au chargement.
const I = {}, charger = (n) => new Promise((k) => { const i = new Image(); i.onload = () => k((I[n] = i)); i.onerror = () => k(null); i.src = `img/${n}.webp`; });
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function camper(n) {
  const i = I[n]; if (!i) return; const w = i.naturalWidth, h = i.naturalHeight, r = toile(w, h), x = r.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, w, h), p = d.data;
  for (let k = 0; k < p.length; k += 4) { const R = p[k], V = p[k + 1], B = p[k + 2]; if (B > R * 1.25 && B > V * 1.12 && B - Math.min(R, V) > 26) { p[k] = B; p[k + 1] = Math.round(R * 0.75); p[k + 2] = Math.round(R * 0.85 + (V - R) * 0.15); } } x.putImageData(d, 0, 0); I[n + '_r'] = r;
  for (const m of [n, n + '_r']) { const c = toile(w, h), y = c.getContext('2d'); y.drawImage(I[m], 0, 0); y.globalCompositeOperation = 'source-atop'; y.fillStyle = 'rgba(255,255,255,.75)'; y.fillRect(0, 0, w, h); I[m + '_b'] = c; }
}
const ROLES = ['melee', 'tir', 'gros'], TOUT = [...[1, 2, 3, 4].flatMap((a) => ['melee', 'tir', 'gros', 'tour', 'base'].map((r) => `a${a}_${r}`))];

let j, W = 0, H = 0, dpr = 1, t = 0, marche = false, bouts = [], textes = [], secousse = 0, eclair = 0, guide = 0, orVu = 60, corps = [];
function taille() {
  let w = innerWidth, h = innerHeight; const z = $('jeu'), tourne = h > w; if (tourne) [w, h] = [h, w];
  z.style.width = w + 'px'; z.style.height = h + 'px'; z.style.transform = tourne ? `translateX(${innerWidth}px) rotate(90deg)` : 'none'; z.style.setProperty('--g', tourne ? 'max(env(safe-area-inset-top,0px),env(safe-area-inset-bottom,0px))' : 'max(env(safe-area-inset-left,0px),env(safe-area-inset-right,0px))');
  W = w; H = h; dpr = Math.min(2, devicePixelRatio || 1); C.width = Math.round(W * dpr); C.height = Math.round(H * dpr);
}
const px = (x) => (x / M.LONG) * W, sol = () => H - 98, haut = () => Math.min(H * 0.27, W * 0.115);

function image(n, x, y, h, flip, rot = 0, sx = 1, sy = 1) { const i = I[n]; if (!i) return; const w = ((i.naturalWidth ?? i.width) / (i.naturalHeight ?? i.height)) * h; X.save(); X.translate(x, y); if (flip) X.scale(-1, 1); if (rot) X.rotate(rot); X.scale(sx, sy); X.drawImage(i, -w / 2, -h, w, h); X.restore(); }
const TH = { melee: 1, tir: 0.95, gros: 1.4 };
function ombre(x, l) { X.fillStyle = 'rgba(60,30,10,.28)'; X.beginPath(); X.ellipse(x, sol() + 2, l, l * 0.2, 0, 0, 7); X.fill(); }
function dessinerUnite(v) {
  const h = haut() * TH[v.role], s = M.sens(v.camp), pas = Math.sin(v.marche * 0.22), b = v.bouge ? Math.abs(pas) * h * 0.06 : Math.sin(t * 3 + v.id) * h * 0.01, c = v.coup, elan = c > 0.55 ? (1 - c) / 0.45 : c / 0.55, tireur = v.role === 'tir', x = px(v.x) + s * elan * h * (tireur ? -0.07 : 0.2), rot = tireur ? -elan * 0.12 : elan * 0.3 + (v.bouge ? pas * 0.06 : 0);
  ombre(px(v.x), h * 0.33); image(`a${v.age + 1}_${v.role}${v.camp ? '_r' : ''}${v.touche > 0 ? '_b' : ''}`, x, sol() - b, h, v.camp === 1, rot);
  if (v.vie < v.max) { const l = h * 0.5, y = sol() - h - 9; X.fillStyle = '#2a1626'; X.fillRect(px(v.x) - l / 2 - 1, y - 1, l + 2, 6); X.fillStyle = v.camp ? '#ff5a4d' : '#5fd35a'; X.fillRect(px(v.x) - l / 2, y, l * Math.max(0, v.vie / v.max), 4); }
}
const toit = (n) => ({ x: px(n ? M.LONG - 52 : 52), y: sol() - H * 0.335 });
function dessinerBase(n) {
  const c = j.camps[n], h = H * 0.44, x = px(n ? M.LONG - 42 : 42), tr = c.tremble ?? 0, sec = calme ? 0 : Math.sin(t * 60) * tr * 5; image(`a${c.age + 1}_base${n ? '_r' : ''}`, x + sec, sol() + 6, h, n === 1);
  if (c.tourelle) { const p = toit(n); image(`a${c.tourelle.age + 1}_tour${n ? '_r' : ''}`, p.x - M.sens(n) * c.tourelle.recul * 7, p.y + H * 0.03, H * 0.17, n === 1); }
  const l = Math.min(150, W * 0.17), bx = n ? W - l - 12 : 12, y = 54, r = c.vie / c.max; X.fillStyle = '#3a2233e6'; X.beginPath(); X.roundRect(bx - 3, y - 3, l + 6, 22, 8); X.fill(); X.fillStyle = r < 0.3 && Math.sin(t * 10) > 0 ? '#fff' : n ? '#ff5a4d' : '#4c8bff'; if (r > 0) { X.beginPath(); X.roundRect(bx, y, Math.max(6, l * r), 16, 5); X.fill(); } X.font = `14px ${POLICE}`; X.textAlign = 'center'; X.fillStyle = '#fff'; X.fillText(Math.ceil(c.vie), bx + l / 2, y + 13);
}
const COUL = ['#8d7a66', '#c08a4a', '#ffd23f', '#ff8a2b'];
function projectile(age, x, y, a, g = 1) {
  X.save(); X.translate(x, y); X.rotate(a);
  if (age === 0) { X.fillStyle = '#8d7a66'; X.strokeStyle = '#4a3527'; X.lineWidth = 2; X.beginPath(); X.arc(0, 0, 6 * g, 0, 7); X.fill(); X.stroke(); }
  else if (age === 1) { X.strokeStyle = '#5b3517'; X.lineWidth = 3 * g; X.beginPath(); X.moveTo(-13 * g, 0); X.lineTo(9 * g, 0); X.stroke(); X.fillStyle = '#d9dde2'; X.beginPath(); X.moveTo(15 * g, 0); X.lineTo(7 * g, -4 * g); X.lineTo(7 * g, 4 * g); X.fill(); X.fillStyle = '#fff'; X.fillRect(-15 * g, -3 * g, 6 * g, 6 * g); }
  else if (age === 2) { X.fillStyle = '#ffe27a'; X.fillRect(-14 * g, -2 * g, 22 * g, 4 * g); X.fillStyle = '#fff'; X.fillRect(2 * g, -2 * g, 8 * g, 4 * g); }
  else { X.fillStyle = '#ff8a2b'; X.fillRect(-22 * g, -3.5 * g, 40 * g, 7 * g); X.fillStyle = '#fff3d6'; X.fillRect(-18 * g, -1.3 * g, 34 * g, 2.6 * g); }
  X.restore();
}
const eclats = (x, y, col, n, v = 150, r = 4) => { for (let i = 0; i < n && bouts.length < 240; i++) { const a = -Math.random() * 3.14, s = v * (0.3 + Math.random()); bouts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vie: 0.4 + Math.random() * 0.4, col, r: r * (0.5 + Math.random()) }); } };
function texte(s, x, y, p, col) { X.font = `${p}px ${POLICE}`; X.textAlign = 'center'; X.lineJoin = 'round'; X.lineWidth = p * 0.22; X.strokeStyle = '#3a2233'; X.strokeText(s, x, y); X.fillStyle = col; X.fillText(s, x, y); }
function dessiner(dt) {
  X.setTransform(dpr, 0, 0, dpr, 0, 0); X.globalAlpha = 1; secousse = Math.max(0, secousse - dt * 2.5); if (!calme && secousse) X.translate(Math.sin(t * 71) * secousse * 6, Math.cos(t * 83) * secousse * 5);
  const f = I.fond; if (f) { const e = Math.max((W + 16) / f.naturalWidth, (H + 16) / f.naturalHeight), w = f.naturalWidth * e, h = f.naturalHeight * e, ligne = (globalThis.LIGNE_SOL ?? 0.78) * h; let y = sol() - ligne - 14; y = Math.min(-6, Math.max(H + 8 - h, y)); X.drawImage(f, (W - w) / 2, y, w, h); } else { X.fillStyle = '#8fd0f5'; X.fillRect(0, 0, W, H); X.fillStyle = '#b98348'; X.fillRect(0, sol() - 12, W, H); }
  dessinerBase(0); dessinerBase(1);
  for (const c of corps) { c.vie -= dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 900 * dt; X.globalAlpha = Math.max(0, Math.min(1, c.vie * 2)); image(c.n, c.x, c.y, c.h, c.flip, c.rot += c.vr * dt); } X.globalAlpha = 1; corps = corps.filter((c) => c.vie > 0);
  for (const v of [...j.u].sort((a, b) => (a.role === 'gros' ? -1 : 0) - (b.role === 'gros' ? -1 : 0))) dessinerUnite(v);
  for (const q of j.tirs) { const k = Math.min(1, q.t / q.dur), h = haut(), x0 = q.gros ? toit(q.camp).x : px(q.x), y0 = q.gros ? toit(q.camp).y - H * 0.05 : sol() - h * 0.5, x1 = q.c ? px(q.c.x) : px(M.entree(q.base)), y1 = sol() - h * 0.45, arc = q.age < 2 ? Math.min(60, Math.abs(x1 - x0) * 0.22) : 0; projectile(q.age, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - Math.sin(k * 3.14) * arc, Math.atan2(y1 - y0 - Math.cos(k * 3.14) * arc * 3, x1 - x0), q.gros ? 1.5 : 1); }
  for (const p of j.pluie) if (p.dans < 0.3) { const y = sol() - (p.dans / 0.3) * H; if (p.age === 3) { X.fillStyle = 'rgba(255,138,43,.85)'; X.fillRect(px(p.x) - 9, 0, 18, sol()); X.fillStyle = '#fff3d6'; X.fillRect(px(p.x) - 3, 0, 6, sol()); } else projectile(p.age, px(p.x), y, 1.57, p.age === 0 ? 2.6 : 1.7); }
  for (const p of bouts) { p.vie -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; X.globalAlpha = Math.max(0, Math.min(1, p.vie * 3)); X.fillStyle = p.col; X.beginPath(); X.arc(p.x, p.y, p.r, 0, 7); X.fill(); } bouts = bouts.filter((p) => p.vie > 0);
  for (const p of textes) { p.vie -= dt; p.y -= 34 * dt; X.globalAlpha = Math.max(0, Math.min(1, p.vie * 2)); texte(p.s, p.x, p.y, p.p, p.col); } X.globalAlpha = 1; textes = textes.filter((p) => p.vie > 0);
  if (eclair > 0) { eclair -= dt * 2; X.fillStyle = `rgba(255,255,255,${Math.max(0, eclair) * 0.6})`; X.fillRect(-20, -20, W + 40, H + 40); }
}

// --- Sons, sans fichier.
let A, B; const pret = () => { if (!memo.son) return; try { if (!A) { A = new AudioContext(); if (navigator.audioSession) navigator.audioSession.type = 'playback'; B = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = B.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (A.state !== 'running') A.resume(); } catch { A = null; } };
const note = (f, d, v = 0.1, type = 'triangle', vers = f, dans = 0) => { if (!A || !memo.son) return; const o = A.createOscillator(), g = A.createGain(), a = A.currentTime + dans; o.type = type; o.frequency.setValueAtTime(f, a); o.frequency.exponentialRampToValueAtTime(vers, a + d); g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(0.001, a + d); o.connect(g).connect(A.destination); o.start(a); o.stop(a + d); };
const souffle = (d, v, fr) => { if (!A || !memo.son) return; const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(), a = A.currentTime; s.buffer = B; f.type = 'lowpass'; f.frequency.value = fr; g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(0.001, a + d); s.connect(f).connect(g).connect(A.destination); s.start(a, Math.random() * 0.4, d); };
const vibre = (x) => { try { navigator.vibrate?.(x); } catch { /* absent */ } }, quand = {}, espace = (k, ms) => { const n = performance.now(); if (n - (quand[k] ?? -1e9) < ms) return false; quand[k] = n; return true; };
let motFin; const mot = (s, ms = 2600) => { $('mot').textContent = s; $('mot').classList.add('vu'); clearTimeout(motFin); motFin = setTimeout(() => $('mot').classList.remove('vu'), ms); };

// --- Boutons.
const bouton = (id, f) => `<button class="act" id="${id}"><img alt=""><span></span><em></em><u></u></button>`;
$('bas').innerHTML = [...ROLES, 'tour', 'pouv', 'evo'].map((i) => bouton(i)).join('');
const appuyer = (i, f) => { $(i).addEventListener('pointerdown', (e) => { e.preventDefault(); pret(); f(); }); $(i).addEventListener('click', (e) => { if (!e.detail) { pret(); f(); } }); };
const refus = (s) => { note(330, 0.1, 0.08, 'square', 300); if (espace('refus', 900)) mot(s, 1300); };
for (const r of ROLES) appuyer(r, () => { if (!marche) return; const c = j.camps[0]; if (M.acheter(j, 0, r)) { note(520, 0.07, 0.1, 'triangle', 700); if (guide < 1) guide = 1; if (r === 'tir') guide = Math.max(guide, 2); } else refus(c.file.length >= M.FILE ? 'File pleine' : 'Pas assez d’or'); panneau(); });
appuyer('tour', () => { if (!marche) return; if (M.tourelle(j, 0)) { note(420, 0.15, 0.13, 'square', 640); const p = toit(0); eclats(p.x, p.y, '#ffd23f', 20); } else refus(M.peutTourelle(j.camps[0]) ? 'Pas assez d’or' : 'Déjà la meilleure tourelle de cet âge'); panneau(); });
appuyer('pouv', () => { if (!marche) return; if (M.pouvoir(j, 0)) { lancerPouvoir(0); } else refus('Pas encore prêt'); panneau(); });
appuyer('evo', () => { if (!marche) return; if (M.evoluer(j, 0)) changerAge(0); else refus(j.camps[0].age >= 3 ? 'Tu es au dernier âge' : 'Pas assez d’expérience'); panneau(); });
appuyer('son', () => { memo.son = !memo.son; garder(); $('son').textContent = memo.son ? 'Son' : 'Muet'; pret(); }); $('son').textContent = memo.son ? 'Son' : 'Muet';
function lancerPouvoir(n) { mot(n ? 'Attention, ça tombe !' : M.AGES[j.camps[0].age].pouvoir + ' !', 1500); note(900, 0.6, 0.12, 'sawtooth', 320); vibre(30); }
function changerAge(n) { const a = M.AGES[j.camps[n].age]; mot(n ? `L’ennemi passe à l’âge : ${a.nom}` : a.nom + ' !', 2200); eclats(px(n ? 960 : 40), sol() - H * 0.25, n ? '#ff5a4d' : '#ffd23f', 40, 260, 6); if (!n) { eclair = 0.8; [520, 660, 780, 1040].forEach((f, i) => note(f, 0.22, 0.13, 'triangle', f, i * 0.08)); vibre(40); guide = Math.max(guide, 3); } images(); }
const mettre = (e, s) => { if (e.textContent !== s) e.textContent = s; };
function images() { const a = j.camps[0].age + 1; for (const r of [...ROLES, 'tour']) $(r).querySelector('img').src = `img/a${a}_${r}.webp`; $('evo').querySelector('img').src = `img/a${Math.min(4, a + 1)}_base.webp`; $('pouv').querySelector('img').src = `img/pouv${a}.svg`; }
function panneau() {
  const c = j.camps[0], a = M.AGES[c.age]; for (const r of ROLES) { const b = $(r), p = M.prix(c, r); b.classList.toggle('non', c.or < p || c.file.length >= M.FILE); mettre(b.children[1], a.unites[r]); mettre(b.children[2], String(p)); }
  const q = $('tour'); q.classList.toggle('non', !M.peutTourelle(c) || c.or < M.prixTourelle(c)); mettre(q.children[1], a.tourelle); mettre(q.children[2], M.peutTourelle(c) ? String(M.prixTourelle(c)) : 'Posée');
  const p = $('pouv'); p.classList.toggle('non', c.recharge > 0); mettre(p.children[1], 'Pouvoir'); mettre(p.children[2], c.recharge > 0 ? Math.ceil(c.recharge) + ' s' : 'Prêt'); p.children[3].style.width = 100 * (1 - c.recharge / M.POUVOIR) + '%';
  const e = $('evo'), f = M.xpFaut(c), ok = c.age < 3 && c.xp >= f; e.classList.toggle('non', !ok); e.classList.toggle('pret', ok); mettre(e.children[1], c.age < 3 ? 'Évoluer' : 'Dernier âge'); mettre(e.children[2], c.age < 3 ? (ok ? 'Prêt' : Math.floor((c.xp / f) * 100) + ' %') : ''); 
  $('xp').children[0].style.width = c.age < 3 ? Math.min(100, (c.xp / f) * 100) + '%' : '100%'; mettre($('xp').children[1], a.nom); mettre($('niv'), 'Niveau ' + j.niveau);
  const s = c.file.map((x) => `a${x.age + 1}_${x.role}`).join(); if ($('file').dataset.s !== s) { $('file').dataset.s = s; $('file').innerHTML = c.file.map((x) => `<i><img alt="" src="img/a${x.age + 1}_${x.role}.webp"></i>`).join(''); }
  ROLES.forEach((r) => { $(r).children[3].style.width = c.file[0]?.role === r ? c.forme * 100 + '%' : '0'; });
  const premiere = memo.parties === 0; $('melee').classList.toggle('guide', marche && premiere && guide < 1); $('tir').classList.toggle('guide', marche && premiere && guide === 1 && c.or >= M.prix(c, 'tir'));
}
function evenements(l) {
  for (const e of l) {
    if (e.e === 'mort') { const h = haut() * TH[e.role]; corps.push({ n: `a${e.age + 1}_${e.role}${e.camp ? '_r' : ''}`, x: px(e.x), y: sol() - 4, vx: (e.camp ? 1 : -1) * 130, vy: -260, vr: 5, rot: 0, h, flip: e.camp === 1, vie: 0.7 }); eclats(px(e.x), sol() - h * 0.4, e.camp ? '#ff5a4d' : '#4c8bff', 9); note(520, 0.14, 0.08, 'square', 310); if (e.camp) { textes.push({ s: '+' + e.or, x: px(e.x), y: sol() - h - 10, vie: 1, p: 20, col: '#ffd23f' }); note(1200, 0.07, 0.06, 'triangle', 1500, 0.05); } }
    else if (e.e === 'coup') { if (espace('coup', 60)) { souffle(0.08, 0.16, 1800); if (e.role === 'gros') { secousse = Math.max(secousse, 0.25); eclats(px(e.x), sol() - 8, '#e0b27a', 6, 90); } } }
    else if (e.e === 'tir') { if (espace('tir' + e.age, 60)) e.age === 3 ? note(1500, 0.1, 0.04, 'sawtooth', 600) : e.age === 2 ? souffle(0.07, 0.17, 3500) : note(760, 0.07, 0.05, 'triangle', 420); }
    else if (e.e === 'touche') eclats(px(e.x), sol() - haut() * 0.45, COUL[e.age], 3, 90, 3);
    else if (e.e === 'base') { j.camps[e.camp].tremble = 1; if (espace('base', 90)) souffle(0.12, 0.2, 700); if (!e.camp && espace('alerte', 6000)) { mot('Ta base est attaquée !', 1500); vibre(40); } }
    else if (e.e === 'pluie') { secousse = Math.max(secousse, 0.5); eclats(px(e.x), sol() - 4, COUL[e.age], 9, 200, 5); eclats(px(e.x), sol() - 4, '#e0b27a', 5, 130); if (espace('pluie', 70)) souffle(0.2, 0.28, 900); }
    else if (e.e === 'age') changerAge(1); else if (e.e === 'pouvoir') lancerPouvoir(1);
    else if (e.e === 'gagne' || e.e === 'perdu') finir(e.e === 'gagne');
  }
}
function finir(ok) {
  marche = false; const n = ok ? 1 : 0; secousse = 1; for (let i = 0; i < 5; i++) setTimeout(() => { eclats(px(n ? 950 : 50) + (Math.random() - 0.5) * 80, sol() - Math.random() * H * 0.35, ['#ffd23f', '#ff8a2b', '#8d7a66'][i % 3], 26, 300, 8); souffle(0.35, 0.3, 800); secousse = 0.8; }, i * 180);
  memo.parties++; if (ok) { memo.ouvert = Math.max(memo.ouvert, Math.min(M.NIVEAUX, j.niveau + 1)); memo.niveau = Math.min(M.NIVEAUX, j.niveau + 1); } garder(); (ok ? [520, 660, 780, 1040] : [620, 520, 415]).forEach((f, i) => note(f, 0.28, 0.14, 'triangle', f, 0.3 + i * 0.14));
  const s = Math.round(j.t), duree = `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')}`; setTimeout(() => accueil(ok ? 'Victoire !' : 'Défaite', ok ? `Base ennemie détruite en ${duree}. ${j.camps[0].tues} ennemis battus.` : ASTUCES[memo.parties % ASTUCES.length], ok ? (j.niveau < M.NIVEAUX ? 'Niveau suivant' : 'Rejouer') : 'Revanche'), 1300);
}
function accueil(titre, s, b) { $('titre').textContent = titre; $('texte').textContent = s; $('jouer').textContent = b; $('voile').hidden = false; $('niveaux').innerHTML = Array.from({ length: M.NIVEAUX }, (_, i) => `<button data-n="${i + 1}" class="${i + 1 === memo.niveau ? 'ici' : i + 1 > memo.ouvert ? 'clos' : ''}" aria-label="Niveau ${i + 1}">${i + 1}</button>`).join(''); }
$('niveaux').addEventListener('pointerdown', (e) => { const n = +e.target.dataset?.n; if (!n) return; if (n > memo.ouvert) return; memo.niveau = n; garder(); for (const b of $('niveaux').children) b.classList.toggle('ici', +b.dataset.n === n); });
let charge = false; appuyer('jouer', () => { if (!charge) return; neuve(); $('voile').hidden = true; marche = true; if (memo.parties === 0) mot('Envoie une Massue !', 3500); else mot(`Niveau ${memo.niveau}`, 1200); panneau(); });
function neuve() { j = M.neuf(memo.niveau); bouts = []; textes = []; corps = []; guide = memo.parties ? 9 : 0; images(); panneau(); }

let avant = performance.now(), dette = 0, dit = {}; const DT = 1 / 60;
function boucle(m) {
  const dt = Math.min(0.05, (m - avant) / 1000); avant = m; t += dt;
  if (marche) {
    dette += dt; const l = []; while (dette >= DT && !j.fin) { dette -= DT; l.push(...M.avancer(j, DT)); } evenements(l); for (const c of j.camps) c.tremble = Math.max(0, (c.tremble ?? 0) - dt * 4); if (espace('panneau', 100)) panneau();
    const c = j.camps[0]; if (memo.parties === 0) { const dire = (k, s) => { if (dit[k]) return; dit[k] = 1; mot(s, 3600); }; if (guide === 1 && c.or >= M.prix(c, 'tir') && j.t > 5) dire('tir', 'Maintenant un tireur : il se bat derrière'); if (c.age < 3 && c.xp >= M.xpFaut(c)) dire('evo', 'Tu peux évoluer !'); else if (c.or >= M.prix(c, 'gros') && j.t > 14) dire('gros', 'Assez d’or pour un Dino !'); }
    if (j.t > M.SIEGE && !j.dit) { j.dit = true; mot('Assaut final : la base de celui qui recule s’écroule !', 3500); }
  }
  const o = j.camps[0].or; orVu += (o - orVu) * Math.min(1, dt * 12); mettre($('orv'), String(Math.floor(Math.abs(o - orVu) < 1 ? o : orVu))); dessiner(dt); requestAnimationFrame(boucle);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) A?.suspend(); else if (memo.son) A?.resume(); });
addEventListener('resize', taille); addEventListener('contextmenu', (e) => e.preventDefault()); taille(); neuve(); accueil('Baston', 'Détruis la base ennemie. Envoie tes troupes, gagne de l’or, change d’âge.', 'Chargement…'); requestAnimationFrame(boucle);
Promise.all([charger('fond'), ...TOUT.map(charger)]).then(() => { for (const n of TOUT) camper(n); charge = true; $('jouer').textContent = memo.parties ? 'Jouer' : 'À l’attaque !'; });
globalThis.__essai = { get j() { return j; }, get charge() { return charge; }, memo, panneau, images, get marche() { return marche; }, manque: () => ['fond', ...TOUT].filter((n) => !I[n]) };
}
