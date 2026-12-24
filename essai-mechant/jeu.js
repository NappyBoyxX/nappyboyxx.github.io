{
const M = Mechant, D = Dessin, $ = (i) => document.getElementById(i), tel = $('tel'), vue = $('vue'), ctx = vue.getContext('2d');
const CLE = 'mechant.v1';
let r = { record: 0, son: true, vu: 0 };
try { r = { ...r, ...JSON.parse(localStorage.getItem(CLE)) }; } catch { /* pas de sauvegarde ici */ }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(r)); } catch { /* idem */ } };
const reduit = matchMedia('(prefers-reduced-motion:reduce)').matches;
let p = M.creer(), fx = D.creer(reduit), joue = false, H = 640, ralenti = 0, avant = 0, feinteDite = false;

/* Son : tout est au-dessus de 300 Hz, pour les haut-parleurs de téléphone. */
let ac, sortie, bruit;
function ouvrirSon() {
  try {
    if (!ac) {
      try { navigator.audioSession.type = 'playback'; } catch { /* ailleurs qu'en Safari */ }
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const c = ac.createDynamicsCompressor(); c.connect(ac.destination); sortie = ac.createGain(); sortie.connect(c);
      bruit = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    sortie.gain.value = r.son ? 1 : 0; ac.resume().catch(() => {});
  } catch { ac = null; }
}
function note(type, f0, f1, duree, vol, retard = 0) {
  if (!ac || !r.son) return;
  const t = ac.currentTime + retard, g = ac.createGain(); let s;
  if (type === 'bruit') { s = ac.createBufferSource(); s.buffer = bruit; const q = ac.createBiquadFilter(); q.type = 'bandpass'; q.frequency.setValueAtTime(f0, t); q.frequency.exponentialRampToValueAtTime(f1, t + duree); s.connect(q).connect(g); } else { s = ac.createOscillator(); s.type = type; s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + duree); s.connect(g); }
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + duree); g.connect(sortie); s.start(t); s.stop(t + duree + .02);
}
const sons = {
  tir: [() => note('square', 900, 1900, .09, .2), () => { note('bruit', 500, 350, .2, .7, .18); note('square', 320, 300, .12, .3, .2); }, () => note('bruit', 700, 2600, .6, .6, .2)],
  mort: [() => { note('sawtooth', 1300, 380, .5, .3); note('bruit', 3000, 900, .1, .5); }, () => { note('bruit', 900, 400, .18, 1); note('triangle', 700, 330, .7, .4, .25); }, () => { note('sawtooth', 700, 1500, .25, .25); note('bruit', 2500, 500, .6, .5, .2); }],
  esquive: () => note('triangle', 500, 1400, .16, .4), doute: () => note('triangle', 420, 640, .22, .3),
  vole: () => [523, 659, 784, 1047].forEach((f, i) => note('square', f, f, .14, .16, i * .1)), fini: () => [494, 440, 392, 330].forEach((f, i) => note('triangle', f, f * .97, .4, .4, i * .28)),
};
const vibre = (n) => { try { navigator.vibrate?.(n); } catch { /* absent */ } };

function cadrer() {
  const l = vue.clientWidth, h = vue.clientHeight, d = Math.min(3, devicePixelRatio || 1);
  vue.width = Math.round(l * d); vue.height = Math.round(h * d); H = h / l * M.LARGEUR; ctx.setTransform(d * l / M.LARGEUR, 0, 0, d * l / M.LARGEUR, 0, 0);
}
const cadre = new ResizeObserver(cadrer); cadre.observe(vue); cadrer();
function aider(texte, etage) {
  $('aide').hidden = !texte; if (!texte) return;
  const g = D.geometrie(H), e = vue.clientHeight / H; $('aide').textContent = texte; $('aide').style.top = vue.offsetTop + (g.haut + g.h * etage + 8) * e + 'px';
}
const PLURIEL = (n) => `${n} héros ${n > 1 ? 'vaincus' : 'vaincu'}`;
function lire(e) {
  D.evenement(fx, e, p); const [n, i] = e;
  if (n === 'tir') sons.tir[i](); else if (n === 'mort') { sons.mort[i](); vibre(60); ralenti = reduit ? 0 : .28; } else sons[n]?.();
  if (!joue) return;
  if (n === 'mort') { $('score').textContent = p.morts; r.vu = Math.max(r.vu, 1); garder(); aider(); if (M.niveau(p, i) === 2 && r.vu < 2) $('mot').textContent = 'Il connaît ce piège !'; }
  if (n === 'entre') { $('mot').textContent = ''; aider(); }
  if (n === 'esquive' && !feinteDite && r.vu < 2) { feinteDite = true; aider('Il a esquivé ! Tire encore, vite', i); setTimeout(() => aider(), 1800); }
  if (n === 'mort' && feinteDite) { r.vu = 2; garder(); }
  if (n === 'fini') finir();
}
function finir() {
  joue = false; const mieux = p.morts > r.record; if (mieux) { r.record = p.morts; garder(); }
  $('titre').textContent = mieux && p.morts ? 'Nouveau record !' : 'Il a tout volé !';
  $('texte').textContent = `${PLURIEL(p.morts)}. ${mieux ? 'Un vrai méchant.' : `Ton record : ${r.record}.`} ${p.morts < 12 ? 'Astuce : tire trop tôt pour le faire sauter, puis une seconde fois.' : ''}`;
  $('jouer').textContent = 'Recommencer'; $('panneau').hidden = false;
}
$('jouer').onclick = () => { ouvrirSon(); p = M.creer(); fx = D.creer(reduit); joue = true; feinteDite = false; $('score').textContent = 0; $('mot').textContent = ''; $('panneau').hidden = true; if (!r.vu) aider('Touche ici quand il passe', 0); };
function toucher(i) { if (joue && !M.tirer(p, i)) note('square', 330, 310, .04, .1); }
vue.addEventListener('pointerdown', (e) => {
  const b = vue.getBoundingClientRect(), g = D.geometrie(H), y = (e.clientY - b.top) / b.height * H;
  if (y >= g.haut) toucher(Math.min(2, Math.floor((y - g.haut) / g.h)));
});
addEventListener('keydown', (e) => { const i = '123'.indexOf(e.key); if (i >= 0 && e.key) toucher(i); });
$('son').onclick = () => { r.son = !r.son; garder(); ouvrirSon(); tel.classList.toggle('muet', !r.son); };
tel.classList.toggle('muet', !r.son); if (r.record) $('texte').textContent = `Il vient voler ton or. Touche un étage pour déclencher son piège. Ton record : ${r.record}.`;
document.addEventListener('visibilitychange', () => { avant = 0; if (document.hidden) ac?.suspend(); else if (r.son) ac?.resume(); });

let reste = 0;
function image(t) {
  const dt = avant ? Math.min(.05, (t - avant) / 1000) : 0; avant = t;
  const v = ralenti > 0 ? .25 : 1; ralenti = Math.max(0, ralenti - dt);
  // À l'accueil, le héros se promène ; un piège tombe de temps en temps, pour montrer le jeu.
  if (!joue && p.etat === 'marche' && p.etage < 2 && Math.abs(p.x - M.PIEGES[p.etage].x) < 4 && $('titre').textContent.startsWith('C')) M.tirer(p, p.etage);
  reste += dt * v; for (; reste >= 1 / 120; reste -= 1 / 120) M.avancer(p, 1 / 120);
  for (const e of p.evts.splice(0)) if (joue || e[0] !== 'fini') { const muet = !joue && r.son; if (muet) r.son = false; lire(e); if (muet) r.son = true; }
  if (!joue && $('titre').textContent.startsWith('C') && p.etat === 'fini') p = M.creer();
  D.avancer(fx, p, dt * v); D.dessiner(ctx, fx, p, M.LARGEUR, H, t / 1000);
  requestAnimationFrame(image);
}
globalThis.__essai = { etat: () => p, mettre: (o) => Object.assign(p, o) };
requestAnimationFrame(image);
}
