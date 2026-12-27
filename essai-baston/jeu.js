// Écran, gestes et sons. Les règles sont dans moteur.js.
{
const M = globalThis.Moteur, $ = (i) => document.getElementById(i), C = $('toile'), X = C.getContext('2d'), calme = matchMedia('(prefers-reduced-motion:reduce)').matches, POLICE = "'Lilita One','Arial Rounded MT Bold',system-ui,sans-serif";
let memo = { niveau: 1, ouvert: 1, son: true, parties: 0, vus: [], appris: [] }; try { Object.assign(memo, JSON.parse(localStorage.getItem('baston2') ?? '{}')); } catch { /* fermé */ }
const garder = () => { try { localStorage.setItem('baston2', JSON.stringify(memo)); } catch { /* tant pis */ } };
const ASTUCES = ['L’armure arrête les fusées. Les fusées attaquent les canons.', 'Les canons battent les discos. Les discos battent les armures.', 'Mets toujours quelqu’un de solide devant tes canons.', 'Garde un objet fort sur le tapis pour répondre à l’ennemi.', 'Le tapis s’arrête quand il est plein : ne garde pas tout.', 'Le pouvoir des poules est meilleur contre un gros groupe.'];

// --- Images : le bleu est recoloré en rouge pour l'ennemi, une seule fois au chargement.
const I = {}, charger = (n) => new Promise((k) => { const i = new Image(); i.onload = () => k((I[n] = i)); i.onerror = () => k(null); i.src = `img/${n}.webp?v=3`; });
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function camper(n) {
  const i = I[n]; if (!i) return; const w = i.naturalWidth, h = i.naturalHeight, r = toile(w, h), x = r.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, w, h), p = d.data;
  for (let k = 0; k < p.length; k += 4) { const R = p[k], V = p[k + 1], B = p[k + 2]; if (B > R * 1.25 && B > V * 1.12 && B - Math.min(R, V) > 26) { p[k] = B; p[k + 1] = Math.round(R * 0.75); p[k + 2] = Math.round(R * 0.85 + (V - R) * 0.15); } } x.putImageData(d, 0, 0); I[n + '_r'] = r;
  for (const m of [n, n + '_r']) { const c = toile(w, h), y = c.getContext('2d'); y.drawImage(I[m], 0, 0); y.globalCompositeOperation = 'source-atop'; y.fillStyle = 'rgba(255,255,255,.75)'; y.fillRect(0, 0, w, h); I[m + '_b'] = c; }
}
const GUERRE = [...M.TOUS, 'base'], TUILES = [...M.B.map((b) => 'c_' + b), ...M.O.map((o) => 'o_' + o)], TOUT = ['fond', ...GUERRE, ...TUILES], src = (n) => `img/${n}.webp?v=3`, dela = (q) => (q.g === 'bete' ? 'c_' : 'o_') + q.n;

let j, W = 0, H = 0, TH = 90, dpr = 1, tourne = false, t = 0, marche = false, bouts = [], textes = [], corps = [], ondes = [], vols = [], secousse = 0, eclair = 0, lecon = false;
function taille() {
  let w = innerWidth, h = innerHeight; const z = $('jeu'); tourne = h > w; if (tourne) [w, h] = [h, w];
  z.style.width = w + 'px'; z.style.height = h + 'px'; z.style.transform = tourne ? `translateX(${innerWidth}px) rotate(90deg)` : 'none'; z.style.setProperty('--g', tourne ? 'max(env(safe-area-inset-top,0px),env(safe-area-inset-bottom,0px))' : 'max(env(safe-area-inset-left,0px),env(safe-area-inset-right,0px))');
  W = w; H = h; TH = Math.round(Math.max(74, Math.min(112, H * 0.235))); z.style.setProperty('--th', TH + 'px'); dpr = Math.min(2, devicePixelRatio || 1); C.width = Math.round(W * dpr); C.height = Math.round(H * dpr); ranger();
}
const ici = (e) => (tourne ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY });
const px = (x) => (x / M.LONG) * W, sol = () => H - TH - 20, haut = () => Math.min(H * 0.235, W * 0.105), HAUTEUR = { armure: 1.08, canon: 1.08, disco: 1.2, fusee: 0.82 }, grand = (b, o) => haut() * M.BETES[b].taille * HAUTEUR[o];

// --- Tapis roulant : de vrais boutons, glissés au doigt ou touchés l'un après l'autre.
let G = { g: 0, l: 0, pas: 0, c: 0 }, tuiles = new Map(), geste = null, choisi = null;
function ranger() {
  const bord = Math.max(8, parseFloat(getComputedStyle($('pouv')).right) || 8), l = W - bord * 2 - 86 - 8, c = Math.min(TH - 14, l / M.PLACES); G = { g: bord, l, pas: Math.min(l / M.PLACES, c * 1.3), c }; $('bande').style.left = bord + 'px'; $('bande').style.width = l + 'px';
  for (const q of tuiles.values()) { q.el.style.width = q.el.style.height = c + 'px'; }
}
const place = (k) => ({ x: G.g + G.l - (k + 0.5) * G.pas, y: H - TH / 2 + 2 });
function tapis(dt) {
  const l = j.camps[0].tapis, vus = new Set();
  l.forEach((q, k) => {
    vus.add(q.id); let u = tuiles.get(q.id); const p = place(k);
    if (!u) { const el = document.createElement('button'); el.className = 'chose ' + q.g; el.setAttribute('aria-label', (q.g === 'bete' ? M.BETES : M.OBJETS)[q.n].nom); el.innerHTML = `<i><img alt="" src="${src(dela(q))}"></i>`; el.style.width = el.style.height = G.c + 'px'; u = { el, q, x: -G.c, y: p.y }; tuiles.set(q.id, u); $('jeu').insertBefore(el, $('mot')); el.addEventListener('pointerdown', (e) => saisir(e, u)); el.addEventListener('click', (e) => { if (!e.detail) toucher(u); }); }
    if (geste?.u === u && geste.parti) { u.x = geste.x; u.y = geste.y; } else { const f = Math.min(1, dt * 13); u.x += (p.x - u.x) * f; u.y += (p.y - u.y) * f; } u.k = k;
    u.el.style.transform = `translate(${u.x - G.c / 2}px,${u.y - G.c / 2}px)`;
  });
  for (const [id, u] of tuiles) if (!vus.has(id)) { u.el.remove(); tuiles.delete(id); if (choisi === u) choisi = null; if (geste?.u === u) geste = null; }
  const a = geste?.parti ? geste.u : choisi, cible = geste?.parti ? viser(geste) : null; for (const u of tuiles.values()) { const c = u.el.classList; c.toggle('pris', u === a); c.toggle('bon', !!a && u.q.g !== a.q.g); c.toggle('pas', !!a && u !== a && u.q.g === a.q.g); c.toggle('vise', u === cible); }
  apercu(a, cible);
}
function viser(g) { if (g.y < H - TH - 50) return null; let m = null, d = G.pas * 0.8; for (const u of tuiles.values()) if (u.q.g !== g.u.q.g) { const e = Math.abs(u.x - g.x); if (e < d) { d = e; m = u; } } return m; }
const cleDe = (a, b) => (a.q.g === 'bete' ? `${a.q.n}_${b.q.n}` : `${b.q.n}_${a.q.n}`);
let apVu = ''; function apercu(a, c) {
  const z = $('apercu'), k = a && c ? cleDe(a, c) : ''; if (k !== apVu) { apVu = k; z.hidden = !k; if (k) { const su = memo.vus.includes(k); z.children[0].src = src(k); z.children[0].className = su ? '' : 'nuit'; z.children[1].textContent = su ? M.NOMS[k] : 'Mélange inconnu !'; note(700, 0.05, 0.06, 'triangle', 900); } }
  if (k) { const l = z.offsetWidth, x = Math.max(6, Math.min(W - l - 6, c.x - l / 2)); z.style.transform = `translate(${x}px,${H - TH - 82}px)`; }
}
function saisir(e, u) { e.preventDefault(); pret(); if (!marche || geste) return; const p = ici(e); try { u.el.setPointerCapture(e.pointerId); } catch { /* sans capture */ } geste = { u, id: e.pointerId, x0: p.x, y0: p.y, x: p.x, y: p.y, parti: false }; }
addEventListener('pointermove', (e) => { if (geste?.id !== e.pointerId) return; const p = ici(e); geste.x = p.x; geste.y = p.y; if (!geste.parti && Math.hypot(p.x - geste.x0, p.y - geste.y0) > 9) { geste.parti = true; choisi = null; note(420, 0.05, 0.07, 'triangle', 560); } });
addEventListener('pointerup', (e) => { if (geste?.id !== e.pointerId) return; const g = geste, p = ici(e); g.x = p.x; g.y = p.y; const c = g.parti ? viser(g) : null; geste = null; if (!g.parti) toucher(g.u); else if (c) melanger(g.u, c); else note(300, 0.08, 0.06, 'triangle', 220); });
addEventListener('pointercancel', (e) => { if (geste?.id === e.pointerId) geste = null; });
function toucher(u) { if (!marche || !tuiles.has(u.q.id)) return; if (choisi && choisi !== u && choisi.q.g !== u.q.g) { const a = choisi; choisi = null; melanger(a, u); } else { choisi = choisi === u ? null : u; note(420, 0.05, 0.07, 'triangle', 560); } }
function melanger(a, b) {
  const k = M.fusionner(j, 0, a.q.id, b.q.id); if (!k) return; const neuf = !memo.vus.includes(k), p = { x: b.x, y: b.y }; vols.push({ n: k, x: p.x, y: p.y, t: 0 }); eclats(p.x, p.y - 10, '#ffd23f', 14, 220, 5); eclats(p.x, p.y - 10, '#fff', 8, 160, 4); note(300, 0.16, 0.14, 'square', 900); vibre(18);
  if (neuf) { memo.vus.push(k); garder(); carte(k); [660, 830, 990, 1320].forEach((f, i) => note(f, 0.18, 0.11, 'triangle', f, 0.12 + i * 0.07)); }
  if (lecon) { lecon = false; $('main').hidden = true; j.ia.t = 4; }
}
let carteFin; function carte(k) { const z = $('carte'); z.children[0].src = src(k); const d = z.children[1].children; d[0].textContent = 'Nouveau guerrier !'; d[1].textContent = M.NOMS[k]; d[2].textContent = `${memo.vus.length} sur ${M.TOUS.length}`; if (lecon) $('mot').classList.remove('vu'); z.classList.toggle('sous', $('mot').classList.contains('vu')); z.classList.remove('vu'); void z.offsetWidth; z.classList.add('vu'); clearTimeout(carteFin); carteFin = setTimeout(() => z.classList.remove('vu'), 2100); }

// --- Dessin.
function image(n, x, y, h, flip, rot = 0) { const i = I[n]; if (!i) return; const w = ((i.naturalWidth ?? i.width) / (i.naturalHeight ?? i.height)) * h; X.save(); X.translate(x, y); if (flip) X.scale(-1, 1); if (rot) X.rotate(rot); X.drawImage(i, -w / 2, -h, w, h); X.restore(); }
function dessinerUnite(v) {
  const h = grand(v.b, v.o), s = M.sens(v.camp), pas = Math.sin(v.marche * (v.o === 'fusee' ? 0.1 : 0.22) + v.id), c = v.coup, elan = c > 0.55 ? (1 - c) / 0.45 : c / 0.55, danse = v.danse > 0; const bas = sol() + rang(v); let x = px(v.x), y = bas, rot = 0; ombre(x, h * 0.33, bas);
  if (danse) { y -= Math.abs(Math.sin(t * 11 + v.id)) * h * 0.13; rot = Math.sin(t * 11 + v.id) * 0.28; } else if (v.o === 'canon') { x -= s * elan * h * 0.1; rot = -elan * 0.1; } else if (v.o === 'disco') { rot = Math.sin(t * 7 + v.id) * 0.11; y -= Math.abs(Math.sin(t * 7 + v.id)) * h * 0.05; } else { x += s * elan * h * 0.2; rot = elan * 0.3; }
  if (!danse && v.bouge) { y -= Math.abs(pas) * h * 0.06; rot += pas * 0.05; } if (v.o === 'fusee' && !danse) { y -= h * 0.1 + v.vol * h * 1.05; rot += v.bouge ? 0.1 : 0; if (v.bouge && Math.random() < 0.4) bouts.length < 200 && bouts.push({ x: x - s * h * 0.42, y: y - h * 0.3, vx: -s * 90, vy: 10, vie: 0.3, col: Math.random() < 0.5 ? '#ffb51f' : '#fff3a6', r: h * 0.05 }); }
  image(`${v.b}_${v.o}${v.camp ? '_r' : ''}${v.touche > 0 ? '_b' : ''}`, x, y, h, v.camp === 1, rot);
  if (danse) texte('♪', x + Math.sin(t * 6 + v.id) * h * 0.4, y - h - 4, 18, '#ff9ed2');
  if (v.vie < v.max) { const l = Math.max(20, h * 0.5), q = y - h - 9; X.fillStyle = '#2a1626'; X.fillRect(px(v.x) - l / 2 - 1, q - 1, l + 2, 6); X.fillStyle = v.camp ? '#ff5a4d' : '#5fd35a'; X.fillRect(px(v.x) - l / 2, q, l * Math.max(0, v.vie / v.max), 4); }
}
const rang = (v) => ((v.id % 3) - 1) * 7;
function ombre(x, l, y) { X.fillStyle = 'rgba(60,30,10,.28)'; X.beginPath(); X.ellipse(x, y + 2, l, l * 0.2, 0, 0, 7); X.fill(); }
function dessinerBase(n) {
  const c = j.camps[n], i = I.base, h = i ? Math.min(H * 0.5, (W * 0.2 * i.naturalHeight) / i.naturalWidth) : H * 0.5, x = px(n ? M.LONG - 50 : 50), sec = calme ? 0 : Math.sin(t * 60) * (c.tremble ?? 0) * 5; image('base' + (n ? '_r' : ''), x + sec, sol() + 8, h, n === 1);
  const l = Math.min(170, W * 0.2), g = 12, bx = n ? W - l - g : g, y = 13, r = c.vie / c.max; X.fillStyle = '#3a2233e6'; X.beginPath(); X.roundRect(bx - 3, y - 3, l + 6, 26, 9); X.fill(); X.fillStyle = r < 0.3 && Math.sin(t * 10) > 0 ? '#fff' : n ? '#ff5a4d' : '#4c8bff'; if (r > 0) { X.beginPath(); X.roundRect(bx, y, Math.max(8, l * r), 20, 6); X.fill(); } X.font = `15px ${POLICE}`; X.textAlign = 'center'; X.fillStyle = '#fff'; X.fillText(Math.ceil(c.vie), bx + l / 2, y + 15);
}
const eclats = (x, y, col, n, v = 150, r = 4) => { for (let i = 0; i < n && bouts.length < 240; i++) { const a = -Math.random() * 3.14, s = v * (0.3 + Math.random()); bouts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vie: 0.4 + Math.random() * 0.4, col, r: r * (0.5 + Math.random()) }); } };
function texte(s, x, y, p, col) { X.font = `${p}px ${POLICE}`; X.textAlign = 'center'; X.lineJoin = 'round'; X.lineWidth = p * 0.22; X.strokeStyle = '#3a2233'; X.strokeText(s, x, y); X.fillStyle = col; X.fillText(s, x, y); }
const FETE = ['#ff5fb0', '#ffd23f', '#5fd3ff', '#ff8a2b'];
function dessiner(dt) {
  X.setTransform(dpr, 0, 0, dpr, 0, 0); X.globalAlpha = 1; secousse = Math.max(0, secousse - dt * 2.5); if (!calme && secousse) X.translate(Math.sin(t * 71) * secousse * 6, Math.cos(t * 83) * secousse * 5);
  const f = I.fond; if (f) { const e = Math.max((W + 16) / f.naturalWidth, (H + 16) / f.naturalHeight), w = f.naturalWidth * e, h = f.naturalHeight * e; X.drawImage(f, (W - w) / 2, Math.min(-6, Math.max(H + 8 - h, sol() - 0.78 * h - 14)), w, h); } else { X.fillStyle = '#8fd0f5'; X.fillRect(0, 0, W, H); X.fillStyle = '#b98348'; X.fillRect(0, sol() - 12, W, H); }
  dessinerBase(0); dessinerBase(1);
  for (const o of ondes) { o.t += dt * 2.2; const r = px(o.r) * o.t; X.globalAlpha = Math.max(0, 1 - o.t); X.lineWidth = 7; X.strokeStyle = o.col; X.beginPath(); X.ellipse(o.x, sol(), r, r * 0.32, 0, 0, 7); X.stroke(); } X.globalAlpha = 1; ondes = ondes.filter((o) => o.t < 1);
  for (const c of corps) { c.vie -= dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 900 * dt; X.globalAlpha = Math.max(0, Math.min(1, c.vie * 2)); image(c.n, c.x, c.y, c.h, c.flip, c.rot += c.vr * dt); } X.globalAlpha = 1; corps = corps.filter((c) => c.vie > 0);
  for (const v of [...j.u].sort((a, b) => a.vol - b.vol || rang(a) - rang(b) || M.BETES[b.b].large - M.BETES[a.b].large || a.id - b.id)) dessinerUnite(v);
  for (const q of j.tirs) { const k = Math.min(1, q.t / q.dur), h = grand(q.b, 'canon'), x0 = px(q.x), y0 = sol() - h * 0.75, x1 = px(q.cx), y1 = sol() - haut() * 0.35, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k - Math.sin(k * 3.14) * Math.min(46, Math.abs(x1 - x0) * 0.25), r = Math.max(5, h * 0.09); X.fillStyle = '#2a2430'; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); X.fillStyle = '#8d939e'; X.beginPath(); X.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, 7); X.fill(); }
  for (const p of bouts) { p.vie -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; X.globalAlpha = Math.max(0, Math.min(1, p.vie * 3)); X.fillStyle = p.col; X.beginPath(); X.arc(p.x, p.y, p.r, 0, 7); X.fill(); } bouts = bouts.filter((p) => p.vie > 0);
  for (const v of vols) { v.t += dt * 2.6; const k = Math.min(1, v.t), x1 = px(M.BORD), y1 = sol(); image(v.n, v.x + (x1 - v.x) * k, v.y + (y1 - v.y) * k - Math.sin(k * 3.14) * H * 0.2, haut() * (1.3 - k * 0.5), false, k * 6.28); } vols = vols.filter((v) => v.t < 1);
  for (const p of textes) { p.vie -= dt; p.y -= 34 * dt; X.globalAlpha = Math.max(0, Math.min(1, p.vie * 2)); texte(p.s, p.x, p.y, p.p, p.col); } X.globalAlpha = 1; textes = textes.filter((p) => p.vie > 0);
  if (eclair > 0) { eclair -= dt * 2; X.fillStyle = `rgba(255,255,255,${Math.max(0, eclair) * 0.6})`; X.fillRect(-20, -20, W + 40, H + 40); }
}

// --- Sons, sans fichier.
let A, B; const pret = () => { if (!memo.son) return; try { if (!A) { A = new AudioContext(); if (navigator.audioSession) navigator.audioSession.type = 'playback'; B = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = B.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (A.state !== 'running') A.resume(); } catch { A = null; } };
const note = (f, d, v = 0.1, type = 'triangle', vers = f, dans = 0) => { if (!A || !memo.son) return; const o = A.createOscillator(), g = A.createGain(), a = A.currentTime + dans; o.type = type; o.frequency.setValueAtTime(f, a); o.frequency.exponentialRampToValueAtTime(vers, a + d); g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(0.001, a + d); o.connect(g).connect(A.destination); o.start(a); o.stop(a + d); };
const souffle = (d, v, fr, type = 'lowpass') => { if (!A || !memo.son) return; const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(), a = A.currentTime; s.buffer = B; f.type = type; f.frequency.value = fr; g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(0.001, a + d); s.connect(f).connect(g).connect(A.destination); s.start(a, Math.random() * 0.4, d); };
const vibre = (x) => { try { navigator.vibrate?.(x); } catch { /* absent */ } }, quand = {}, espace = (k, ms) => { const n = performance.now(); if (n - (quand[k] ?? -1e9) < ms) return false; quand[k] = n; return true; };
const caquet = () => [0, 0.13, 0.26].forEach((d, i) => note(i === 2 ? 900 : 620, i === 2 ? 0.2 : 0.07, 0.12, 'square', i === 2 ? 1300 : 760, d));
let motFin; const mot = (s, ms = 2600) => { $('mot').textContent = s; $('mot').classList.add('vu'); clearTimeout(motFin); motFin = setTimeout(() => $('mot').classList.remove('vu'), ms); };
const appuyer = (i, f) => { $(i).addEventListener('pointerdown', (e) => { e.preventDefault(); pret(); f(); }); $(i).addEventListener('click', (e) => { if (!e.detail) { pret(); f(); } }); };
appuyer('pouv', () => { if (!marche) return; const l = M.poulettes(j, 0); if (l) lancerPoules(0, l); else { note(330, 0.1, 0.08, 'square', 300); if (espace('refus', 900)) mot('Crée encore des guerriers pour le charger', 1500); } panneau(); });
const sonner = () => { $('son').textContent = memo.son ? 'Son' : 'Muet'; }; appuyer('son', () => { memo.son = !memo.son; garder(); sonner(); pret(); }); sonner();
function lancerPoules(n, l) { eclair = 0.8; caquet(); vibre(40); mot(n ? 'L’ennemi change tes guerriers en poules !' : l.length ? 'Tous en poules !' : 'Raté : personne à transformer', 1800); for (const v of l) { eclats(px(v.x), sol() - haut() * 0.5, '#fff', 12, 200, 6); eclats(px(v.x), sol() - haut() * 0.5, '#ffd23f', 5); } }
const mettre = (e, s) => { if (e.textContent !== s) e.textContent = s; };
function panneau() { const c = j.camps[0], p = $('pouv'), r = c.jauge / M.JAUGE; p.classList.toggle('pret', r >= 1); p.children[0].style.height = r * 100 + '%'; mettre(p.children[2], r >= 1 ? 'Poules !' : `${c.jauge} sur ${M.JAUGE}`); mettre($('niv'), 'Niveau ' + j.niveau); }
function evenements(l) {
  for (const e of l) {
    if (e.e === 'mort') { const h = grand(e.b, e.o); corps.push({ n: `${e.b}_${e.o}${e.camp ? '_r' : ''}`, x: px(e.x), y: sol() - 4, vx: (e.camp ? 1 : -1) * 130, vy: -260, vr: 5, rot: 0, h, flip: e.camp === 1, vie: 0.7 }); eclats(px(e.x), sol() - h * 0.4, e.b === 'poule' ? '#fff' : e.camp ? '#ff5a4d' : '#4c8bff', 9); if (espace('mort', 50)) note(e.b === 'poule' ? 900 : 520, 0.14, 0.08, 'square', e.b === 'poule' ? 600 : 310); }
    else if (e.e === 'coup') { if (espace('coup', 60)) { souffle(0.08, 0.16, 1800); if (e.b === 'mam') { secousse = Math.max(secousse, 0.25); eclats(px(e.x), sol() - 8, '#e0b27a', 6, 90); } } }
    else if (e.e === 'tir') { if (espace('tir', 60)) souffle(0.14, 0.24, 1100); }
    else if (e.e === 'boum') { eclats(px(e.x), sol() - haut() * 0.3, '#ff8a2b', 8, 170, 5); eclats(px(e.x), sol() - 6, '#e0b27a', 4, 110); secousse = Math.max(secousse, 0.18); }
    else if (e.e === 'disco') { ondes.push({ x: px(e.x), r: 110, t: 0, col: FETE[Math.floor(Math.random() * 4)] }); if (espace('disco', 120)) { note(110, 0.14, 0.17, 'square', 82); souffle(0.05, 0.12, 6000, 'highpass'); note([440, 523, 587, 659][Math.floor(Math.random() * 4)], 0.12, 0.05, 'sawtooth', undefined, 0.12); } }
    else if (e.e === 'fort') { if (!e.camp ? false : espace('fort', 350)) textes.push({ s: 'Bien vu !', x: px(e.x), y: sol() - haut() * M.BETES[e.b].taille - 12, vie: 0.8, p: 17, col: '#ffd23f' }); }
    else if (e.e === 'sort') { eclats(px(M.entree(e.camp)), sol() - 8, '#e0b27a', 6, 100); if (e.camp) presenter(e.o); }
    else if (e.e === 'base') { j.camps[e.camp].tremble = 1; if (espace('base', 90)) souffle(0.12, 0.2, 700); if (!e.camp && espace('alerte', 7000)) { mot('Ta base est attaquée !', 1500); vibre(40); } }
    else if (e.e === 'poulettes') lancerPoules(1, e.l);
    else if (e.e === 'gagne' || e.e === 'perdu') finir(e.e === 'gagne');
  }
}
// La première fois que l'ennemi sort un objet, on dit quoi lui opposer.
const PAR = { armure: 'une boule disco', canon: 'une fusée', disco: 'un canon', fusee: 'une armure' }, VOICI = { armure: 'Une armure', canon: 'Un canon', disco: 'Une boule disco', fusee: 'Une fusée' };
function presenter(o) { if (memo.appris.includes(o) || $('carte').classList.contains('vu') || !espace('lecon', 6000)) return; memo.appris.push(o); garder(); mot(`${VOICI[o]} en face ! Réponds avec ${PAR[o]}`, 4200); }
function finir(ok) {
  marche = false; geste = choisi = null; const n = ok ? 1 : 0; secousse = 1; for (let i = 0; i < 5; i++) setTimeout(() => { eclats(px(n ? 950 : 50) + (Math.random() - 0.5) * 80, sol() - Math.random() * H * 0.35, ['#ffd23f', '#ff8a2b', '#8d7a66'][i % 3], 26, 300, 8); souffle(0.35, 0.3, 800); secousse = 0.8; }, i * 180);
  memo.parties++; if (ok) { memo.ouvert = Math.max(memo.ouvert, Math.min(M.NIVEAUX, j.niveau + 1)); memo.niveau = Math.min(M.NIVEAUX, j.niveau + 1); } garder(); (ok ? [520, 660, 780, 1040] : [620, 520, 415]).forEach((f, i) => note(f, 0.28, 0.14, 'triangle', f, 0.3 + i * 0.14));
  const s = Math.round(j.t), duree = `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')}`, reste = M.TOUS.length - memo.vus.length; setTimeout(() => accueil(ok ? 'Victoire !' : 'Défaite', ok ? `${duree}, mélanges : ${j.camps[0].crees}, ennemis battus : ${j.camps[0].tues}.${reste ? ` Encore ${reste} à découvrir.` : ' Album complet !'}` : ASTUCES[memo.parties % ASTUCES.length], ok ? (j.niveau < M.NIVEAUX ? 'Niveau suivant' : 'Rejouer') : 'Revanche'), 1300);
}
function accueil(titre, s, b) { mettre($('titre'), titre); mettre($('texte'), s); $('jouer').textContent = b; mettre($('ouvrir'), `Album ${memo.vus.length}/${M.TOUS.length}`); $('voile').hidden = false; $('niveaux').innerHTML = Array.from({ length: M.NIVEAUX }, (_, i) => `<button data-n="${i + 1}" class="${i + 1 === memo.niveau ? 'ici' : i + 1 > memo.ouvert ? 'clos' : ''}" aria-label="Niveau ${i + 1}">${i + 1}</button>`).join(''); }
const niveau = (e) => { const n = +e.target.dataset?.n; if (!n || n > memo.ouvert) return; memo.niveau = n; garder(); for (const b of $('niveaux').children) b.classList.toggle('ici', +b.dataset.n === n); }; $('niveaux').addEventListener('pointerdown', niveau); $('niveaux').addEventListener('click', niveau);

// --- Album.
function detail(k) { const su = memo.vus.includes(k), [b, o] = k.split('_'), d = $('detail'); d.innerHTML = '<b></b><span></span>'; d.children[0].textContent = su ? M.NOMS[k] : 'Pas encore découvert'; d.children[1].textContent = su ? `${M.BETES[b].dit}, ${M.OBJETS[o].dit}.` : 'Mélange de nouvelles choses pour le trouver.'; for (const x of $('grille').children) x.classList.toggle('ici', x.dataset.k === k); }
function album() { $('grille').innerHTML = M.TOUS.map((k) => { const su = memo.vus.includes(k); return `<button data-k="${k}" class="${su ? 'su' : ''}" aria-label="${su ? M.NOMS[k] : 'Inconnu'}"><img alt="" class="${su ? '' : 'nuit'}" src="${src(k)}"></button>`; }).join(''); $('cycle').innerHTML = ['armure', 'fusee', 'canon', 'disco', 'armure'].map((o) => `<img alt="${M.OBJETS[o].nom}" src="${src('o_' + o)}">`).join('<span>bat</span>'); detail(memo.vus.at(-1) ?? M.TOUS[0]); $('album').hidden = false; }
$('grille').addEventListener('pointerdown', (e) => { const k = e.target.closest('button')?.dataset.k; if (k) detail(k); }); $('grille').addEventListener('click', (e) => { const k = e.target.closest('button')?.dataset.k; if (k) detail(k); });
appuyer('ouvrir', album); appuyer('fermer', () => { $('album').hidden = true; });
let charge = false, ouvertA = 0; appuyer('jouer', () => { if (!charge || !$('album').hidden) return; neuve(); $('voile').hidden = true; marche = true; ouvertA = t; if (lecon) mot('Glisse le dino sur l’armure !', 60000); });
function neuve() {
  j = M.neuf(memo.niveau); bouts = []; textes = []; corps = []; ondes = []; vols = []; geste = choisi = null; lecon = memo.vus.length === 0; for (const u of tuiles.values()) u.el.remove(); tuiles.clear();
  if (lecon) { j.camps[0].tapis = [['bete', 'dino'], ['objet', 'armure'], ['bete', 'poule'], ['objet', 'fusee']].map(([g, n]) => ({ id: ++j.id, g, n })); j.ia.t = 1e9; } $('main').hidden = true; panneau();
}
function montrer() { const a = [...tuiles.values()].find((u) => u.q.n === 'dino'), b = [...tuiles.values()].find((u) => u.q.n === 'armure'), z = $('main'); if (!lecon || !marche || !a || !b || geste?.parti) { z.hidden = true; return; } const k = Math.min(1, ((t - ouvertA) % 1.7) / 1.1), f = k * k * (3 - 2 * k); z.hidden = false; z.style.transform = `translate(${a.x + (b.x - a.x) * f - 14}px,${a.y - 4}px)`; }

let avant = performance.now(), dette = 0; const DT = 1 / 60;
function boucle(m) {
  const dt = Math.min(0.05, (m - avant) / 1000); avant = m; t += dt;
  if (marche) { dette += dt; const l = []; while (dette >= DT && !j.fin) { dette -= DT; if (lecon) j.t = 0; l.push(...M.avancer(j, DT)); } evenements(l); if (espace('panneau', 100)) panneau(); if (j.t > M.SIEGE && !j.dit) { j.dit = true; mot('Assaut final : la base de celui qui recule s’écroule !', 3500); } }
  for (const c of j.camps) c.tremble = Math.max(0, (c.tremble ?? 0) - dt * 4); tapis(dt); montrer(); dessiner(dt); requestAnimationFrame(boucle);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) A?.suspend(); else if (memo.son) A?.resume(); });
addEventListener('resize', taille); addEventListener('contextmenu', (e) => e.preventDefault()); neuve(); taille(); accueil('Baston', 'Les époques se sont mélangées ! Glisse une créature sur un objet pour créer un guerrier, et détruis la base d’en face.', 'Chargement…'); requestAnimationFrame(boucle);
Promise.all(TOUT.map(charger)).then(() => { for (const n of GUERRE) camper(n); charge = true; $('jouer').textContent = memo.parties ? 'Jouer' : 'À l’attaque !'; });
globalThis.__essai = { get j() { return j; }, get charge() { return charge; }, memo, panneau, get marche() { return marche; }, manque: () => TOUT.filter((n) => !I[n]), centre: (id) => { const r = tuiles.get(id).el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; } };
}
