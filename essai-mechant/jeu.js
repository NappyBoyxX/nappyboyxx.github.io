{
const M = Mechant, D = Dessin, $ = (i) => document.getElementById(i), tel = $('tel'), vue = $('vue'), ctx = vue.getContext('2d');
const CLE = 'mechant.v1';
// nuit : la prochaine à gagner (11 = aventure finie). etoiles[k] : meilleures étoiles de la nuit k+1.
let r = { record: 0, son: true, vu: 0, nuit: 1, etoiles: [], amelios: {}, choixEnAttente: null };
try { r = { ...r, ...JSON.parse(localStorage.getItem(CLE)) }; } catch { /* pas de sauvegarde ici */ }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(r)); } catch { /* idem */ } };
const reduit = matchMedia('(prefers-reduced-motion:reduce)').matches;
let p = M.creer({ nuit: 1 }), fx = D.creer(reduit), joue = false, demo = true, H = 640, ralenti = 0, avant = 0, feinteDite = false;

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
  feinte: () => { note('sawtooth', 340, 520, .16, .16); note('sawtooth', 520, 380, .2, .14, .17); }, touche: () => { note('square', 1500, 700, .12, .25); note('bruit', 3500, 1800, .15, .6); },
  trio: () => [659, 784, 988, 1319].forEach((f, i) => note('triangle', f, f, .22, .4, .15 + i * .09)), gagne: () => [523, 659, 784, 1047, 1319].forEach((f, i) => note('triangle', f, f, .35, .4, i * .12)),
  esquive: () => note('triangle', 500, 1400, .16, .4), doute: () => note('triangle', 420, 640, .22, .3),
  vole: () => [523, 659, 784, 1047].forEach((f, i) => note('square', f, f, .14, .16, i * .1)), fini: () => [494, 440, 392, 330].forEach((f, i) => note('triangle', f, f * .97, .4, .4, i * .28)),
};
const vibre = (n) => { try { navigator.vibrate?.(n); } catch { /* absent */ } };

function cadrer() {
  const l = vue.clientWidth, h = vue.clientHeight, d = Math.min(3, devicePixelRatio || 1);
  vue.width = Math.round(l * d); vue.height = Math.round(h * d); H = h / l * M.LARGEUR; ctx.setTransform(d * l / M.LARGEUR, 0, 0, d * l / M.LARGEUR, 0, 0);
  placerGrinces();
}
const cadre = new ResizeObserver(cadrer); cadre.observe(vue);
function aider(texte, etage) {
  $('aide').hidden = !texte; if (!texte) return;
  const g = D.geometrie(H), e = vue.clientHeight / H; $('aide').textContent = texte; $('aide').style.top = vue.offsetTop + (g.haut + g.h * etage + 8) * e + 'px';
}
const compter = () => { $('score').textContent = p.nuit ? `${p.morts} / ${p.quota}` : p.morts; };
const mot = (t) => { $('mot').textContent = t; };
function lire(e) {
  D.evenement(fx, e, p); const [n, i] = e;
  if (!joue) return;
  if (n === 'tir') sons.tir[i](); else if (n === 'mort') { sons.mort[i](); vibre(60); ralenti = reduit ? 0 : .28; } else sons[n]?.();
  if (n === 'mort') { compter(); r.vu = Math.max(r.vu, 1); garder(); aider(); }
  if (n === 'entre') { aider(); mot(p.heros.type === 'naif' ? '' : M.HEROS[p.heros.type].nom); }
  if (n === 'touche') mot(`Encore ${p.heros.pv} coup${p.heros.pv > 1 ? 's' : ''} !`);
  if (n === 'esquive' && !feinteDite && r.vu < 2) { feinteDite = true; aider('Il a esquivé ! Tire encore, vite', i); setTimeout(() => aider(), 1800); }
  if (n === 'mort' && feinteDite) { r.vu = Math.max(r.vu, 2); garder(); }
  if (n === 'feinte' && r.vu < 3) { r.vu = 3; garder(); aider(); }
  if (n === 'fini') perdu();
  if (n === 'gagne') gagne();
}

/* ---------- Aventure ---------- */
const HISTOIRES = [
  'Mamie, la Grande Méchante, te confie son donjon pour dix nuits. Protège son or !', 'Le trouillard hésite devant les pièges et esquive dès la première leçon.', 'Le fonceur ne s’arrête jamais. Tire plus tôt que d’habitude !',
  'Le costaud encaisse deux coups. Garde un piège pour l’étage suivant.', 'Le chevalier doré arrive en dernier. Il lui faut trois coups !', 'Ils se sont raconté tes pièges à l’auberge : ils les connaissent déjà.',
  'Ils ont fait la course jusqu’ici. Et ils ne comptent pas ralentir.', 'Beaucoup d’armures ce soir. Vise bien.', 'Tout le village est venu. Mamie appelle demain pour savoir.', 'Le chevalier doré revient, et il est vexé. Dernière nuit avant le retour de Mamie !',
];
const ETOILE = (oui) => `<svg class="e${oui ? ' oui' : ''}" viewBox="0 0 24 24"><path d="M12 1.800l3.100 6.500 7.100.9-5.200 5 1.300 7.100L12 17.800l-6.300 3.500L7 14.200l-5.200-5 7.100-.9z"/></svg>`;
const somme = () => r.etoiles.reduce((a, b) => a + (b || 0), 0);
let suivante = 1; // nuit que lancera le gros bouton
function panneau({ titre, texte, gain = '', bouton, autre = '', nuits = false, choix = [] }) {
  $('titre').textContent = titre; $('texte').textContent = texte; $('gain').innerHTML = gain;
  $('jouer').hidden = !bouton; $('jouer').textContent = bouton ?? ''; $('autre').hidden = !autre; $('autre').textContent = autre;
  $('nuits').innerHTML = nuits ? M.NUITS.map((_, k) => `<button data-n="${k + 1}" aria-label="Nuit ${k + 1}"${k + 1 > r.nuit ? ' disabled' : ''}${k + 1 === suivante ? ' aria-current="true"' : ''}>${k + 1}<span>${[1, 2, 3].map((e) => ETOILE((r.etoiles[k] || 0) >= e)).join('')}</span></button>`).join('') : '';
  $('choix').innerHTML = choix.map((k) => `<button data-c="${k}"><b>${M.AMELIOS[k].nom}</b>${M.AMELIOS[k].texte}</button>`).join('');
  $('panneau').hidden = false; $('panneau').scrollTop = 0; $('grinces').hidden = true; aider();
}
function accueil(n = Math.min(10, r.nuit)) {
  if (r.choixEnAttente) return choisir();
  joue = false; demo = true; suivante = n; mot(''); $('score').textContent = '';
  const fini = r.nuit > 10;
  panneau({ titre: fini ? 'Grand Méchant !' : r.nuit === 1 ? 'C’est toi le méchant' : `Nuit ${n} : ${M.NUITS[n - 1].nom}`, texte: fini && n === 10 ? `Mamie est fière de toi. ${somme()} étoiles sur 30.` : HISTOIRES[n - 1], bouton: r.nuit === 1 ? 'Défendre l’or de Mamie' : `Jouer la nuit ${n}`, nuits: r.nuit > 1, autre: fini ? `Mode sans fin${r.record ? ` : record ${r.record}` : ''}` : '' });
}
function lancer(nuit) {
  ouvrirSon(); p = M.creer({ nuit, amelios: r.amelios }); fx = D.creer(reduit); joue = true; demo = false; feinteDite = false; suivante = nuit;
  mot(nuit ? `Nuit ${nuit} : ${M.NUITS[nuit - 1].nom}` : 'Sans fin'); compter(); $('panneau').hidden = true; $('grinces').hidden = nuit > 0 && nuit < 3 && r.nuit < 3;
  if (!r.vu) aider('Touche ici quand il passe', 0); else if (!$('grinces').hidden && r.vu < 3) aider('L’oreille lance une fausse alerte', 0);
}
function gagne() {
  joue = false; const n = p.nuit, e = M.etoiles(p), neuve = n === r.nuit;
  r.etoiles[n - 1] = Math.max(r.etoiles[n - 1] || 0, e);
  if (neuve) { r.nuit++; if (n < 10) r.choixEnAttente = M.choix(r.amelios); }
  garder(); const gain = [1, 2, 3].map((k) => ETOILE(e >= k)).join('');
  if (neuve && n < 10) choisir(gain, n);
  else if (neuve) { suivante = 10; panneau({ titre: 'Tu es le Grand Méchant !', gain, texte: `Mamie te laisse les clés du donjon. ${somme()} étoiles sur 30.`, bouton: 'Continuer sans fin', autre: 'Mes nuits' }); suivante = 0; }
  else { suivante = n; panneau({ titre: 'Nuit gagnée !', gain, texte: e === 3 ? 'Parfait !' : 'Garde trois coffres pour avoir trois étoiles.', bouton: 'Rejouer', autre: 'Mes nuits' }); }
}
function choisir(gain = '', n = r.nuit - 1) { joue = false; if (!gain) $('score').textContent = ''; panneau({ titre: `Nuit ${n} gagnée !`, gain, texte: 'Choisis une amélioration pour ton donjon.', choix: r.choixEnAttente }); }
function perdu() {
  joue = false;
  if (!p.nuit) { const mieux = p.morts > r.record; r.record = Math.max(r.record, p.morts); garder(); panneau({ titre: mieux ? 'Nouveau record !' : 'Il a tout volé !', texte: `${p.morts} héros vaincus. Record : ${r.record}.`, bouton: 'Recommencer', autre: 'Mes nuits' }); return; }
  const m = p.quota - p.morts;
  panneau({ titre: 'Ils ont tout volé !', texte: `${m === 1 ? 'Il n’en restait qu’un' : `Il en restait ${m}`} à vaincre. ${p.nuit < 3 ? 'Tire trop tôt pour le faire sauter, puis une seconde fois.' : 'Fais-les sauter avec une fausse alerte, puis tire.'}`, bouton: `Retenter la nuit ${p.nuit}`, autre: 'Mes nuits' });
}
$('jouer').onclick = () => lancer(suivante);
$('autre').onclick = () => ($('autre').textContent.startsWith('Mode') ? lancer(0) : accueil());
$('nuits').onclick = (e) => { const b = e.target.closest('button'); if (b && !b.disabled) accueil(+b.dataset.n); };
$('choix').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.c; r.amelios[k] = (r.amelios[k] || 0) + 1; r.choixEnAttente = null; garder(); ouvrirSon(); sons.trio(); accueil(); };

/* ---------- Commandes ---------- */
$('grinces').innerHTML = [0, 1, 2].map((i) => `<button data-g="${i}" aria-label="Fausse alerte, étage ${i + 1}"><svg viewBox="0 0 24 24"><path d="M7 10a5.500 5.500 0 0111 0c0 4-4 4.500-4 8a3 3 0 01-5.500 1.500M10 10.500a2.500 2.500 0 015 0c0 1.500-1.500 2-2 3M3 6l1.500 1M2.500 11H4"/></svg></button>`).join('');
const grinces = [...$('grinces').children];
function placerGrinces() { const g = D.geometrie(H), e = vue.clientHeight / H; grinces.forEach((b, i) => { b.style.top = vue.offsetTop + (g.haut + g.h * i + 8) * e + 'px'; }); }
$('grinces').addEventListener('pointerdown', (e) => { const b = e.target.closest('button'); if (!b || !joue) return; e.preventDefault(); if (!M.feinter(p, +b.dataset.g)) note('square', 330, 310, .04, .1); });
function toucher(i) { if (joue && !M.tirer(p, i)) note('square', 330, 310, .04, .1); }
vue.addEventListener('pointerdown', (e) => {
  const b = vue.getBoundingClientRect(), g = D.geometrie(H), y = (e.clientY - b.top) / b.height * H;
  if (y >= g.haut) toucher(Math.min(2, Math.floor((y - g.haut) / g.h)));
});
addEventListener('keydown', (e) => { if (e.key.length !== 1) return; const i = '123'.indexOf(e.key), j = 'azeqwd'.indexOf(e.key.toLowerCase()); if (i >= 0) toucher(i); else if (j >= 0 && joue && !$('grinces').hidden) M.feinter(p, j % 3); });
$('son').onclick = () => { r.son = !r.son; garder(); ouvrirSon(); tel.classList.toggle('muet', !r.son); };
tel.classList.toggle('muet', !r.son);
document.addEventListener('visibilitychange', () => { avant = 0; if (document.hidden) ac?.suspend(); else if (r.son) ac?.resume(); });

let reste = 0;
function image(t) {
  const dt = avant ? Math.min(.05, (t - avant) / 1000) : 0; avant = t;
  const v = ralenti > 0 ? .25 : 1; ralenti = Math.max(0, ralenti - dt);
  // Derrière les menus, le donjon continue tout seul, pour montrer le jeu.
  if (demo && p.etat === 'marche' && p.etage < 2 && Math.abs(p.x - p.defs[p.etage].x) < 4) M.tirer(p, p.etage);
  reste += dt * v * __essai.vite; while (reste >= 1 / 120) { reste -= 1 / 120; M.avancer(p, 1 / 120); }
  for (const e of p.evts.splice(0)) if (!demo || !['fini', 'gagne'].includes(e[0])) lire(e);
  if (demo && ['fini', 'gagne'].includes(p.etat)) p = M.creer({ nuit: suivante || 10 });
  if (!$('grinces').hidden) { const k = Math.min(1, p.fausse / p.attente); for (const b of grinces) b.style.setProperty('--k', k); }
  D.avancer(fx, p, dt * v); D.dessiner(ctx, fx, p, M.LARGEUR, H, t / 1000);
  requestAnimationFrame(image);
}
globalThis.__essai = { vite: 1, etat: () => p, mettre: (o) => Object.assign(p, o) };
cadrer(); accueil();
requestAnimationFrame(image);
}
