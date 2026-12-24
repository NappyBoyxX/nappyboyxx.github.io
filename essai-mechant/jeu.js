{
const M = Mechant, D = Dessin, $ = (i) => document.getElementById(i), tel = $('tel'), vue = $('vue'), ctx = vue.getContext('2d');
const CLE = 'mechant.couloir'; // à part des essais précédents
// nuit : la prochaine à gagner (4 = essai fini). etoiles[k] : meilleures étoiles de la nuit k+1. vu : aides déjà montrées.
let r = { son: true, nuit: 1, etoiles: [], vu: {} };
try { r = { ...r, ...JSON.parse(localStorage.getItem(CLE)) }; } catch { /* pas de sauvegarde ici */ }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(r)); } catch { /* idem */ } };
const reduit = matchMedia('(prefers-reduced-motion:reduce)').matches;
let p = M.creer({ nuit: 1 }), fx = D.creer(reduit), joue = false, demo = true, H = 640, ralenti = 0, avant = 0, aideFin = 0;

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
  tir: { pics: () => note('square', 900, 1900, .09, .2), presse: () => { note('bruit', 500, 350, .2, .7, .18); note('square', 320, 300, .12, .3, .2); }, feu: () => note('bruit', 700, 2600, .6, .6, .2),
    trappe: () => { note('square', 700, 330, .1, .3); note('bruit', 1200, 500, .15, .6, .04); }, colle: () => { note('sine', 380, 900, .2, .5); note('sine', 900, 340, .3, .4, .16); }, boulet: () => { note('bruit', 400, 700, 1.7, .9, .3); note('square', 420, 310, .25, .25); } },
  mort: { trappe: () => note('triangle', 1500, 380, .5, .45), pics: () => { note('sawtooth', 1300, 380, .5, .3); note('bruit', 3000, 900, .1, .5); }, presse: () => { note('bruit', 900, 400, .18, 1); note('triangle', 700, 330, .7, .4, .25); }, feu: () => { note('sawtooth', 700, 1500, .25, .25); note('bruit', 2500, 500, .6, .5, .2); }, boulet: () => { note('bruit', 1400, 400, .2, .9); note('triangle', 1100, 350, .5, .4, .05); } },
  colle: () => note('sine', 500, 1100, .12, .4),
  touche: () => { note('square', 1500, 700, .12, .25); note('bruit', 3500, 1800, .15, .6); },
  multi: (n) => [659, 784, 988, 1319, 1568].slice(0, n + 2).forEach((f, i) => note('triangle', f, f, .22, .45, .08 + i * .08)), gagne: () => [523, 659, 784, 1047, 1319].forEach((f, i) => note('triangle', f, f, .35, .4, i * .12)),
  esquive: () => note('triangle', 500, 1400, .16, .4), doute: () => note('triangle', 420, 640, .22, .3),
  vole: () => [523, 659, 784, 1047].forEach((f, i) => note('square', f, f, .14, .16, i * .1)), fini: () => [494, 440, 392, 330].forEach((f, i) => note('triangle', f, f * .97, .4, .4, i * .28)),
};
const vibre = (n) => { try { navigator.vibrate?.(n); } catch { /* absent */ } };

function cadrer() {
  const l = vue.clientWidth, h = vue.clientHeight, d = Math.min(3, devicePixelRatio || 1);
  vue.width = Math.round(l * d); vue.height = Math.round(h * d); H = h / l * M.LARGEUR; ctx.setTransform(d * l / M.LARGEUR, 0, 0, d * l / M.LARGEUR, 0, 0);
}
const cadre = new ResizeObserver(cadrer); cadre.observe(vue);
function aider(texte) { $('aide').hidden = !texte; if (texte) { $('aide').textContent = texte; $('aide').style.top = vue.offsetTop + 74 * vue.clientHeight / H + 'px'; } }
const compter = () => { $('score').textContent = `${p.morts + p.orMax - p.or} / ${p.total}`; };
const mot = (t) => { $('mot').textContent = t; };
// Deux aides par nuit, une seule fois chacune : le premier appui, puis le coup groupé.
const AIDES = [['Touche à gauche quand ils passent', 'Deux d’un coup : le piège est prêt tout de suite !'], ['La colle les ralentit, le feu les brûle', ''], ['Le boulet écrase tout le couloir', '']];
function conseiller() {
  if (aideFin && p.t > aideFin) { aideFin = 0; aider(); }
  const a = AIDES[p.nuit - 1], k = p.nuit * 2;
  if (aideFin) return;
  if (!r.vu[k] && p.heros.some((h) => h.x > 10)) { r.vu[k] = 1; aideFin = p.t + 3.5; aider(a[0]); } else if (r.vu[k] && !r.vu[k + 1] && a[1] && p.morts >= 1) { r.vu[k + 1] = 1; aideFin = p.t + 4; aider(a[1]); }
}
function lire(e) {
  D.evenement(fx, e, p); if (!joue) return; const [n, a, b] = e;
  if (n === 'tir') { sons.tir[p.pieges[a].type](); }
  else if (n === 'mort') { sons.mort[p.pieges[b].type]?.(); vibre(40); compter(); }
  else if (n === 'multi') { sons.multi(a); vibre([50, 40, 90]); ralenti = reduit ? 0 : .22; if (a === 2) coups++; }
  else sons[n]?.();
  if (n === 'vole') { compter(); vibre(150); mot(p.or === 1 ? 'Dernier coffre !' : p.or ? `Il reste ${p.or} coffres` : ''); }
  if (n === 'fini') perdu();
  if (n === 'gagne') gagne();
}

/* ---------- Aventure ---------- */
const FIN = M.NUITS.length;
const HISTOIRES = [
  'Mamie, la Grande Méchante, te confie son or. Un côté de l’écran, un piège : touche au bon moment !',
  'La colle ralentit ceux de devant, et les autres les rattrapent. Le feu fait le reste.',
  'Une trappe à gauche, un énorme boulet à droite. Et ils arrivent en foule !',
];
const ETOILE = (oui) => `<svg class="e${oui ? ' oui' : ''}" viewBox="0 0 24 24"><path d="M12 1.800l3.100 6.500 7.100.9-5.200 5 1.300 7.100L12 17.800l-6.300 3.500L7 14.200l-5.200-5 7.100-.9z"/></svg>`;
const somme = () => r.etoiles.reduce((a, b) => a + (b || 0), 0);
let coups = 0, suivante = 1; // nuit que lancera le gros bouton
function panneau({ titre, texte, gain = '', bouton, autre = '', nuits = false }) {
  const colle = (t) => t.replace(/ ([!?:])/g, '\u00a0$1'); $('titre').textContent = colle(titre); $('texte').textContent = colle(texte); $('gain').innerHTML = gain;
  $('jouer').hidden = !bouton; $('jouer').textContent = bouton ?? ''; $('autre').hidden = !autre; $('autre').textContent = autre;
  $('nuits').innerHTML = nuits ? M.NUITS.map((_, k) => `<button data-n="${k + 1}" aria-label="Nuit ${k + 1}"${k + 1 > r.nuit ? ' disabled' : ''}${k + 1 === suivante ? ' aria-current="true"' : ''}>${k + 1}<span>${[1, 2, 3].map((e) => ETOILE((r.etoiles[k] || 0) >= e)).join('')}</span></button>`).join('') : '';
  $('panneau').hidden = false; $('panneau').scrollTop = 0; aideFin = 0; aider();
}
function accueil(n = Math.min(FIN, r.nuit)) {
  joue = false; demo = true; if (suivante !== n || p.etat !== 'joue') { p = M.creer({ nuit: n }); fx = D.creer(reduit); } suivante = n; mot(''); $('score').textContent = '';
  panneau({ titre: r.nuit === 1 ? 'C’est toi le méchant' : `Nuit ${n} : ${M.NUITS[n - 1].nom}`, texte: HISTOIRES[n - 1], bouton: r.nuit === 1 ? 'Défendre l’or de Mamie' : `Jouer la nuit ${n}`, nuits: r.nuit > 1 });
}
function lancer(nuit) {
  ouvrirSon(); p = M.creer({ nuit }); fx = D.creer(reduit); joue = true; demo = false; coups = 0; suivante = nuit; ralenti = 0;
  mot(M.NUITS[nuit - 1].nom); compter(); $('panneau').hidden = true; aideFin = 0;
}
function gagne() {
  joue = false; const n = p.nuit, e = M.etoiles(p), gain = [1, 2, 3].map((k) => ETOILE(e >= k)).join('');
  r.etoiles[n - 1] = Math.max(r.etoiles[n - 1] || 0, e); r.nuit = Math.max(r.nuit, n + 1); garder(); suivante = Math.min(FIN, n + 1);
  const bilan = coups ? `${coups} coup${coups > 1 ? 's' : ''} groupé${coups > 1 ? 's' : ''} !` : 'Essaie d’en avoir plusieurs d’un seul coup.';
  panneau(n < FIN ? { titre: `Nuit ${n} gagnée !`, gain, texte: bilan, bouton: `Jouer la nuit ${n + 1}`, autre: 'Mes nuits' } : { titre: 'Mamie est fière !', gain, texte: `${bilan} ${somme()} étoiles sur ${FIN * 3}.`, bouton: 'Rejouer la nuit 3', autre: 'Mes nuits' });
}
const RUSES = ['Attends qu’ils soient deux dans la zone avant de toucher.', 'Colle-les, laisse-les se regrouper, puis brûle tout le monde.', 'Attends qu’ils soient nombreux avant de lâcher le boulet.'];
function perdu() {
  joue = false; suivante = p.nuit;
  panneau({ titre: 'Ils ont tout volé !', texte: RUSES[p.nuit - 1], bouton: `Retenter la nuit ${p.nuit}`, autre: r.nuit > 1 ? 'Mes nuits' : '' });
}
$('jouer').onclick = () => lancer(suivante);
$('autre').onclick = () => accueil();
$('nuits').onclick = (e) => { const b = e.target.closest('button'); if (b && !b.disabled) accueil(+b.dataset.n); };

/* ---------- Commandes ---------- */
function toucher(k) { if (joue && k >= 0 && !M.tirer(p, k)) note('square', 330, 310, .04, .1); }
vue.addEventListener('pointerdown', (e) => { const b = vue.getBoundingClientRect(); toucher(e.clientX - b.left < b.width / 2 ? 0 : 1); });
addEventListener('keydown', (e) => { if (!e.repeat) toucher(['ArrowLeft', 'ArrowRight'].indexOf(e.key)); });
$('son').onclick = () => { r.son = !r.son; garder(); ouvrirSon(); tel.classList.toggle('muet', !r.son); };
tel.classList.toggle('muet', !r.son);
document.addEventListener('visibilitychange', () => { avant = 0; if (document.hidden) ac?.suspend(); else if (r.son) ac?.resume(); });

let reste = 0;
function image(t) {
  const dt = avant ? Math.min(.05, (t - avant) / 1000) : 0; avant = t;
  const v = ralenti > 0 ? .25 : 1; ralenti = Math.max(0, ralenti - dt);
  // Derrière les menus, le donjon continue tout seul, pour montrer le jeu.
  if (demo) p.pieges.forEach((P, k) => { if (p.heros.filter((h) => h.etat === 'marche' && (P.type === 'boulet' ? h.x > 60 : Math.abs(h.x - P.x) < P.l / 2 - 10)).length >= (P.type === 'boulet' ? 3 : k ? 1 : 2)) M.tirer(p, k); });
  reste += dt * v * __essai.vite; while (reste >= 1 / 120) { reste -= 1 / 120; M.avancer(p, 1 / 120); }
  for (const e of p.evts.splice(0)) if (!demo || !['fini', 'gagne'].includes(e[0])) lire(e);
  if (demo && p.etat !== 'joue' && p.t > 1.5) { p = M.creer({ nuit: suivante }); fx = D.creer(reduit); }
  if (joue) conseiller();
  D.avancer(fx, p, dt * v); D.dessiner(ctx, fx, p, M.LARGEUR, H, t / 1000);
  requestAnimationFrame(image);
}
globalThis.__essai = { vite: 1, etat: () => p, mettre: (o) => Object.assign(p, o) };
cadrer(); accueil();
requestAnimationFrame(image);
}
