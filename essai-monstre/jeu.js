{
const { Sommeil, Oreille, GESTES, paquet } = Moteur, { dessin } = Dessins;
const $ = (i) => document.getElementById(i);
const tel = $('tel');
const CLE = 'monstre.v1', VIES = 3;
let r = { mode: 'groupe', sens: 'normal', son: true, micro: true, noms: ['Joueur 1', 'Joueur 2', 'Joueur 3'], record: 0 };
try { r = { ...r, ...JSON.parse(localStorage.getItem(CLE)) }; } catch { /* pas de sauvegarde ici */ }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(r)); } catch { /* idem */ } };

/* ---------- Orientation ---------- */
// Un site ne peut pas verrouiller l'écran d'un iPhone : on annule la rotation faite par le navigateur.
const telephone = navigator.maxTouchPoints > 0 && Math.min(screen.width, screen.height) <= 600;
function redresser() {
  const angle = telephone ? (((screen.orientation?.angle ?? window.orientation ?? 0) % 360) + 360) % 360 : 0;
  const couche = angle % 180 !== 0 && innerWidth > innerHeight, renverse = angle === 180;
  tel.classList.toggle('tourne', couche || renverse);
  tel.style.width = couche ? innerHeight + 'px' : renverse ? '100%' : ''; tel.style.height = couche ? innerWidth + 'px' : '';
  tel.style.transform = couche || renverse ? `translate(-50%,-50%) rotate(${-angle}deg)` : '';
  tel.classList.toggle('petit', tel.clientHeight <= 620); tel.style.setProperty('--l', tel.clientWidth + 'px');
}
addEventListener('resize', redresser); addEventListener('orientationchange', () => { redresser(); setTimeout(redresser, 300); });
screen.orientation?.addEventListener?.('change', redresser); redresser();
// Android : plein écran, puis vrai verrouillage en portrait.
async function verrouiller() {
  if (!telephone || !/Android/.test(navigator.userAgent)) return;
  try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('portrait-primary'); } catch { /* refusé : la rotation inverse suffit */ }
}

/* ---------- Visage ---------- */
const tete = $('tete'), monstre = $('monstre'), poses = [...monstre.querySelectorAll('img')];
// Place l'image (2:3) pour que le visage, centré vers 31 % de sa hauteur, reste visible au-dessus du drap.
const cadrer = () => {
  const l = tete.clientWidth, v = tete.clientHeight + 20, H = Math.max(l * 1.5, v + 20);
  monstre.style.height = H + 'px';
  monstre.style.top = (v > H * .55 ? 0 : -Math.min(H - v, Math.max(0, H * .31 - v / 2))) + 'px';
};
const cadre = new ResizeObserver(cadrer); cadre.observe(tete);
let vue = 0, pose = -1; // agitation affichée, lissée ; expression en cours
const SEUILS = [28, 60]; // un œil s'ouvre, puis deux ; le troisième, c'est le réveil
function dessiner(t, dt) {
  const hurle = phase === 'reveil', but = hurle ? 100 : sommeil.agitation;
  vue += (but - vue) * Math.min(1, dt * 12);
  // Un peu de marge au retour, pour que l'œil ne clignote pas autour du seuil.
  const p = hurle ? 3 : SEUILS.filter((s, i) => vue > s - (pose > i && pose < 3 ? 8 : 0)).length;
  if (p !== pose) { pose = p; poses.forEach((im, i) => im.classList.toggle('la', i <= p)); $('zzz').style.opacity = p ? 0 : 1; }
  const s = Math.sin(t * 2 * Math.PI / 3.6), k = vue / 100, tremble = hurle || reduit ? 0 : Math.max(0, k - .3) * 7;
  monstre.style.transform = `translate(${Math.sin(t * 61) * tremble}px,${Math.cos(t * 53) * tremble}px) scale(${1.02 + s * .008},${1.02 + s * .016})`;
  $('rouge').style.opacity = hurle ? .75 : Math.max(0, k - .25) * .9;
}
const reduit = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Son ---------- */
let ac, sortie, bruit, refaire = false;
function ouvrirSon(avecMicro = false) {
  try {
    if (refaire) { ac?.close().catch(() => {}); ac = null; refaire = false; }
    if (!ac) {
      finSon = 0;
      // iPhone : « playback » fait passer le son même en mode silencieux.
      session(avecMicro ? 'auto' : 'playback');
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const limite = ac.createDynamicsCompressor(); limite.connect(ac.destination);
      sortie = ac.createGain(); sortie.connect(limite);
      bruit = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    sortie.gain.value = r.son ? (micro || avecMicro ? 2.6 : 1.6) : 0; ac.resume().catch(() => {});
  } catch { ac = null; }
}
const session = (t) => { try { navigator.audioSession.type = t; } catch { /* ailleurs qu'en Safari */ } };
let finSon = 0; // le monstre n'écoute pas pendant ses propres bruits
function note(type, f0, f1, duree, vol, retard = 0, filtre = 0) {
  if (!ac) return;
  if (r.son) finSon = Math.max(finSon, ac.currentTime + retard + duree);
  const t = ac.currentTime + retard, g = ac.createGain();
  let s;
  if (type === 'bruit') { s = ac.createBufferSource(); s.buffer = bruit; s.loop = true; } else { s = ac.createOscillator(); s.type = type; s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + duree); }
  let n = s;
  if (filtre) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(filtre, t); q.Q.value = 3; n.connect(q); n = q; }
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + duree * .3); g.gain.exponentialRampToValueAtTime(.0001, t + duree);
  n.connect(g).connect(sortie); s.start(t); s.stop(t + duree + .05);
}
const sons = {
  // Un haut-parleur de téléphone ne rend presque rien sous 300 Hz : il faut des harmoniques au-dessus.
  ronfle(k) { for (let i = 0; i < 9; i++) note('sawtooth', 105 + i * 7 + k * 60, 95 + i * 7 + k * 60, .17, .12 + .035 * i, i * .13, 1500); note('bruit', 0, 0, 1.25, .16, 0, 1300); if (!micro) note('bruit', 0, 0, 1.2, .13, 1.7, 2600); },
  grogne() { note('sawtooth', 210, 120, .6, .5, 0, 1800); note('sawtooth', 190, 95, .7, .4, .5, 1500); },
  bien() { [523, 659, 784].forEach((f, i) => note('triangle', f, f, .28, .3, i * .1)); },
  tic() { note('square', 900, 900, .05, .1); },
  chut() { note('bruit', 0, 0, .9, .35, 0, 5000); },
  hurle() { note('sawtooth', 160, 520, .5, .6, 0, 2600); note('sawtooth', 520, 90, 1.5, .7, .4, 2200); note('square', 110, 55, 1.8, .4, .1, 900); note('bruit', 0, 0, 1.7, .5, 0, 2500); },
};
// Une vibration bouge le téléphone : le monstre ne doit pas l'entendre.
const vibre = (m) => { try { if (navigator.vibrate?.(m)) sommeil.ignorer([m].flat().reduce((a, b) => a + b, 0) / 1000 + .25); } catch { /* absent */ } };

/* ---------- Capteur ---------- */
let sommeil = new Sommeil(r.sens), phase = 'accueil';
const capteur = { vu: false, signe: 1, cap: null, lent: null, m: null, dernier: 0 };
function bouge(e) {
  const b = e.accelerationIncludingGravity;
  if (!b || b.x == null) return;
  const t = performance.now(), dt = Math.min(.05, Math.max(.001, (t - capteur.dernier) / 1000));
  capteur.dernier = t; capteur.vu = true;
  const c = e.acceleration; let a;
  if (c && c.x != null) a = Math.hypot(c.x, c.y, c.z);
  else { // sans gyroscope : on retire la gravité en suivant la moyenne lente
    const L = capteur.lent ??= [b.x, b.y, b.z], k = Math.min(1, dt * 4);
    [b.x, b.y, b.z].forEach((v, i) => { L[i] += (v - L[i]) * k; });
    a = Math.hypot(b.x - L[0], b.y - L[1], b.z - L[2]);
  }
  const s = capteur.signe;
  capteur.m = { x: b.x * s, y: b.y * s, z: b.z * s, brutZ: b.z, a, dt, cap: capteur.cap };
  mesure(capteur.m);
}
const tourne = (e) => { if (e.alpha != null) capteur.cap = e.alpha; };
// L'artefact publié demande d'abord l'accord de la page, puis iOS demande le sien.
let permis = null, etat = null;
const accord = (async () => { try { permis = await window.claude?.use?.('permissions'); etat = await permis?.state?.('motion'); } catch { permis = null; } })();
async function demanderCapteur() {
  // Appui trop rapide : on laisse à la page le temps de recevoir son autorisation.
  if (window.claude && !permis) await Promise.race([accord, new Promise((ok) => setTimeout(ok, 6000))]);
  if (permis && !['granted', 'unavailable'].includes(etat)) {
    try { await permis.request(['motion']); etat = await permis.state('motion'); } catch { /* refusé */ }
  }
  for (const E of [window.DeviceMotionEvent, window.DeviceOrientationEvent]) {
    try { await E?.requestPermission?.(); } catch { /* refusé, ou absent */ }
  }
  removeEventListener('devicemotion', bouge); removeEventListener('deviceorientation', tourne);
  addEventListener('devicemotion', bouge); addEventListener('deviceorientation', tourne);
  for (let i = 0; i < 12 && !capteur.vu; i++) await new Promise((ok) => setTimeout(ok, 100));
  return capteur.vu;
}
// Sans capteur (ordinateur) : remuer la souris ou le doigt sur le visage secoue le monstre.
let souris = null;
$('tete').addEventListener('pointermove', (e) => {
  if (capteur.vu || !enJeu()) return;
  const t = performance.now();
  if (souris) { const dt = Math.min(.05, (t - souris.t) / 1000); if (dt > 0) sommeil.secousse(Math.hypot(e.clientX - souris.x, e.clientY - souris.y) / dt / 250, dt); }
  souris = { x: e.clientX, y: e.clientY, t };
});

/* ---------- Micro ---------- */
// Seul le volume est lu, sur l'appareil : rien n'est enregistré ni envoyé.
let micro = null, oreille = new Oreille();
async function ouvrirMicro() {
  if (micro || !r.micro || !ac || !navigator.mediaDevices?.getUserMedia) return;
  session('auto'); // « playback » interdit le micro ; « play-and-record » peut envoyer le son dans l'écouteur
  let abandon = false;
  // Sans annulation d'écho : sinon le téléphone passe en mode « appel » et baisse le son du jeu.
  const demande = navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  demande.then((f) => { if (abandon) f.getTracks().forEach((p) => p.stop()); }).catch(() => {});
  try {
    const flux = await Promise.race([demande, new Promise((_, non) => setTimeout(non, 15000))]);
    // Le micro change la sortie audio du téléphone : un contexte ouvert avant peut rester muet, on en refait un.
    refaire = true; ouvrirSon(true);
    const an = ac.createAnalyser(); an.fftSize = 2048;
    const entree = ac.createMediaStreamSource(flux), coupe = ac.createBiquadFilter();
    coupe.type = 'highpass'; coupe.frequency.value = 180; // frottements et chocs de la main
    entree.connect(coupe).connect(an);
    micro = { flux, entree, an, tampon: new Float32Array(2048) }; oreille = new Oreille();
  } catch { abandon = true; session('playback'); }
  ac.resume().catch(() => {});
}
function fermerMicro() {
  if (!micro) return;
  micro.flux.getTracks().forEach((p) => p.stop()); micro.entree.disconnect(); micro = null; refaire = true; session('playback'); tel.classList.remove('bruit');
}
let bruitVu = 0;
function ecouter(dt) {
  if (!micro) return;
  bruitVu = Math.max(0, bruitVu - dt);
  if (sommeil.sourd <= 0 && ac.currentTime > finSon + .25 && (enJeu() || phase === 'coucher')) {
    micro.an.getFloatTimeDomainData(micro.tampon);
    let s = 0; for (const v of micro.tampon) s += v * v;
    const n = oreille.entendre(10 * Math.log10(s / micro.tampon.length + 1e-9), dt, phase === 'ordre' ? ordre.ecoute : 'normal');
    if (n > 0 && enJeu()) { sommeil.monter(n); bruitVu = .6; }
  }
  tel.classList.toggle('bruit', bruitVu > 0 && enJeu());
}

/* ---------- Partie ---------- */
let joueurs = [], tour = 0, donneur = 0, faits = 0, piocher, ordre, suivi, reste, reveA, calme = 0, depuis = 0, tics = 0;
const solo = () => r.mode === 'solo';
const enJeu = () => phase === 'passe' || phase === 'ordre';
const MENUS = ['accueil', 'joueurs', 'reglages'];
function aller(p) {
  phase = p; depuis = 0; souris = null;
  document.querySelectorAll('section').forEach((s) => s.classList.toggle('ici', s.id === 's-' + p));
  $('drap').scrollTop = 0; $('quitter').hidden = p === 'accueil'; $('b-reglages').hidden = p !== 'accueil';
  tel.classList.remove('reve'); sommeil.reve = false;
}
function accueil() {
  fermerMicro();
  aller('accueil'); sommeil.agitation = 0; tel.classList.remove('hurle');
  $('record').textContent = r.record ? `Record : ${r.record}` : '';
}
const SOMMEILS = { doux: 'Il pardonne beaucoup. Bien pour commencer ou jouer avec des enfants.', normal: 'Il supporte une main douce, pas plus.', nerveux: 'Un souffle le dérange. Pour les mains de chirurgien.' };
function reglages() {
  if (phase !== 'reglages') aller('reglages');
  $('sens').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === r.sens));
  $('t-sens').textContent = SOMMEILS[r.sens];
  $('micro').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', (b.dataset.v === 'oui') === r.micro));
}
function noms() {
  $('moins').disabled = r.noms.length <= 2; $('plus').disabled = r.noms.length >= 8;
  $('noms').replaceChildren(...r.noms.map((n, i) => {
    const c = document.createElement('input'); c.id = 'nom' + i; c.maxLength = 12; c.value = n; c.setAttribute('aria-label', `Nom du joueur ${i + 1}`); c.autocomplete = 'off';
    c.onfocus = () => c.select(); c.oninput = () => { r.noms[i] = c.value; garder(); };
    return c;
  }));
}
const nom = (i) => joueurs[i].nom;
async function reessayer() {
  $('info').textContent = 'Je cherche le capteur…';
  if (await demanderCapteur()) { $('info').textContent = 'Capteur trouvé. Couche-moi.'; $('capt').hidden = $('couche').hidden = true; depuis = 0; return; }
  $('info').textContent = etat === 'unavailable' ? 'Capteur bloqué ici. Ouvre la page dans Safari ou Chrome, pas dans l’application Claude.' : 'Toujours pas de capteur. Vérifie que tu as accepté l’accès au mouvement.';
}
async function lancer(mode) {
  r.mode = mode; garder(); ouvrirSon(); verrouiller(); $('jouer').disabled = $('b-seul').disabled = true;
  const ok = await demanderCapteur();
  await ouvrirMicro();
  $('jouer').disabled = $('b-seul').disabled = false;
  try { await navigator.wakeLock?.request('screen'); } catch { /* pas permis ici */ }
  $('info').textContent = ok ? 'Le temps que je m’endorme. Monte le son.' : 'Pas de capteur de mouvement ici : frotte mon visage pour me secouer.';
  if (ac && r.son) { ac.resume().catch(() => {}); sons.bien(); }
  joueurs = (solo() ? ['Toi'] : r.noms).map((n, i) => ({ nom: n.trim() || `Joueur ${i + 1}`, vies: VIES }));
  tour = donneur = Math.floor(Math.random() * joueurs.length);
  coucher();
}
function coucher() {
  ouvrirMicro(); // rouvert s'il a été coupé pendant une pause
  sommeil = new Sommeil(r.sens); faits = 0; calme = 0;
  piocher = paquet({ solo: solo(), joueurs: joueurs.length, sansCap: capteur.vu && capteur.cap == null });
  tel.classList.remove('hurle'); aller('coucher'); $('couche').hidden = $('capt').hidden = capteur.vu;
}
function endormi() { donneur = tour; solo() ? donnerOrdre() : passer(); }
function passer() {
  aller('passe'); reste = 10; tics = 0;
  $('t-passe').textContent = donneur === tour ? `${nom(tour)}, prends-moi dans tes mains.` : `Passe-moi à ${nom(tour)}.`;
  $('recu').textContent = `${nom(tour)} : je l’ai`;
}
function donnerOrdre() {
  aller('ordre'); donneur = tour; ordre = piocher();
  suivi = ordre.geste && capteur.vu ? GESTES[ordre.geste]() : null;
  ordre = { ...ordre, temps: Math.max(ordre.temps * .6, ordre.temps - sommeil.niveau * .6) };
  reste = ordre.temps; tics = 0; reveA = sommeil.niveau > 0 && Math.random() < .25 ? 2.5 + Math.random() * 2 : null;
  $('qui').textContent = solo() ? `Ordre ${faits + 1}` : `Pour ${nom(tour)}`;
  $('t-ordre').textContent = ordre.texte;
  $('d-ordre').innerHTML = dessin(ordre);
  $('geste').hidden = !suivi; $('geste').firstChild.style.transform = 'scaleX(0)'; $('fait').hidden = !!suivi;
  // Un défi se juge entre amis : « raté » réveille le monstre pour de bon.
  $('rate').hidden = !!ordre.geste; $('rate').textContent = ordre.rire ? 'Ça a ri !' : 'Raté !';
}
function reussi() {
  if (phase !== 'ordre') return;
  faits++; sommeil.niveau = solo() ? faits / 2 : faits / joueurs.length;
  aller('bien'); sons.bien(); vibre(40);
  const dit = ['Mmmh. Parfait.', 'Ronfl… merci.', 'Quelle douceur.', 'Zzz. Encore un.'];
  $('t-bien').textContent = dit[faits % dit.length];
  $('s-texte').textContent = solo() ? `${faits} ordre${faits > 1 ? 's' : ''} réussi${faits > 1 ? 's' : ''}` : 'Son sommeil devient plus léger.';
}
function reveil() {
  const i = phase === 'passe' ? donneur : tour, enRoute = phase === 'passe' && donneur !== tour, j = joueurs[i];
  aller('reveil'); $('encore').disabled = true; sommeil.agitation = 100; tel.classList.add('hurle'); sons.hurle(); vibre([300, 80, 500]);
  $('scores').hidden = solo();
  if (solo()) {
    const mieux = faits > r.record; if (mieux) { r.record = faits; garder(); }
    $('t-reveil').textContent = 'Tu l’as réveillé !';
    $('r-texte').textContent = `${faits} ordre${faits > 1 ? 's' : ''} réussi${faits > 1 ? 's' : ''}. ${mieux ? 'Nouveau record !' : `Record : ${r.record}.`}`;
    $('encore').textContent = 'Recommencer'; return;
  }
  j.vies--; const fin = j.vies <= 0;
  $('t-reveil').textContent = fin ? `${j.nom} a perdu !` : `${j.nom} m’a réveillé !`;
  $('r-texte').textContent = fin ? 'Trois réveils. À vous de choisir le gage.' : enRoute ? 'En route, c’est la faute de celui qui donne.' : `Encore ${j.vies} réveil${j.vies > 1 ? 's' : ''} et c’est perdu.`;
  $('scores').replaceChildren(...joueurs.map((p) => {
    const d = document.createElement('div'), a = document.createElement('span'), b = document.createElement('span');
    a.textContent = p.nom; b.textContent = `${VIES - p.vies} / ${VIES}`; b.setAttribute('aria-label', `${VIES - p.vies} réveils sur ${VIES}`);
    d.className = p === j ? 'lui' : ''; d.append(a, b); return d;
  }));
  $('encore').textContent = fin ? 'Nouvelle partie' : 'Le rendormir';
  tour = i; // la personne fautive reprend
  $('encore').dataset.fin = fin ? '1' : '';
}
/** Reçoit chaque mesure du capteur. */
function mesure(m) {
  if (phase === 'coucher') {
    // iOS et Android donnent des signes opposés : à plat, écran vers le ciel, z doit être positif.
    calme = Math.abs(m.brutZ) > 8.8 && m.a < .8 ? calme + m.dt : 0;
    if (calme > 1.3) { capteur.signe = Math.sign(m.brutZ); endormi(); }
    return;
  }
  if (!enJeu()) return;
  sommeil.secousse(m.a, m.dt);
  if (phase === 'ordre' && suivi && !sommeil.reve && !sommeil.reveille) {
    const p = suivi(m); $('geste').firstChild.style.transform = `scaleX(${p})`;
    if (p >= 1) reussi();
  }
}
let avant = performance.now(), souffle = 0;
function image(t) {
  const dt = Math.min(.1, Math.max(0, (t - avant) / 1000)); avant = t; depuis += dt;
  ecouter(dt);
  if (enJeu()) {
    sommeil.temps(dt);
    if (reveA != null && phase === 'ordre' && !sommeil.reve && depuis > reveA) { reveA = null; tel.classList.add('reve'); sons.chut(); sommeil.ignorer(1); depuis = 0; sommeil.reve = true; }
    if (sommeil.reve) { if (depuis > 4) { sommeil.reve = false; tel.classList.remove('reve'); } } else {
      reste -= dt;
      if (reste < 4 && reste > 0 && Math.ceil(reste) !== tics) { tics = Math.ceil(reste); sons.tic(); }
      if (reste < 0) sommeil.monter(16 * dt); // en retard : il s'impatiente
    }
    if (phase === 'ordre') {
      $('jauge').firstChild.style.transform = `scaleX(${Math.max(0, reste / ordre.temps)})`; $('jauge').classList.toggle('tard', reste < 4);
      if (suivi && reste < -1) $('fait').hidden = false; // si le geste n'est pas reconnu, on ne reste pas coincé
    }
    if (sommeil.reveille) reveil();
  } else if (phase === 'coucher' && depuis > 6) $('couche').hidden = false;
  else if (phase === 'bien' && depuis > 1.5) { if (solo()) donnerOrdre(); else { donneur = tour; tour = (tour + 1) % joueurs.length; passer(); } }
  else if (phase === 'reveil' && depuis > 1.2) $('encore').disabled = false;
  const s = t / 1000, n = Math.floor(s / 3.6);
  // Avec le micro, il ronfle une fois sur deux, et se tait quand il guette un rire.
  if (n !== souffle) { souffle = n; if (phase !== 'reveil' && !MENUS.includes(phase) && !(micro && (n % 2 || (phase === 'ordre' && ordre.ecoute === 'rire')))) sommeil.agitation > 45 ? sons.grogne() : sons.ronfle(sommeil.agitation / 100); }
  dessiner(s, dt); requestAnimationFrame(image);
}
/* ---------- Boutons ---------- */
// Toucher l'écran fait un petit choc : on l'ignore un instant.
addEventListener('pointerdown', () => sommeil.ignorer(.15), true);
// iOS peut suspendre le son (fenêtre d'autorisation, appel) : chaque appui le relance.
for (const x of ['pointerup', 'touchend', 'click']) addEventListener(x, () => { if (ac && r.son && ac.state !== 'running') ac.resume().catch(() => {}); }, true);
$('sens').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; r.sens = b.dataset.v; garder(); reglages(); };
$('micro').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; r.micro = b.dataset.v === 'oui'; garder(); reglages(); };
$('b-reglages').onclick = reglages; $('ok').onclick = accueil; $('b-amis').onclick = () => aller('joueurs'); $('b-seul').onclick = () => lancer('solo');
$('plus').onclick = () => { let n = r.noms.length + 1; while (r.noms.includes('Joueur ' + n)) n++; r.noms.push('Joueur ' + n); garder(); noms(); };
$('moins').onclick = () => { r.noms.pop(); garder(); noms(); };
$('jouer').onclick = () => lancer('groupe'); $('couche').onclick = endormi; $('capt').onclick = reessayer; $('recu').onclick = donnerOrdre; $('fait').onclick = reussi; $('rate').onclick = () => { if (phase === 'ordre') reveil(); };
$('encore').onclick = () => { if ($('encore').dataset.fin && !solo()) joueurs.forEach((j) => { j.vies = VIES; }); coucher(); };
$('quitter').onclick = accueil;
$('son').onclick = () => { r.son = !r.son; garder(); if (micro) { sortie.gain.value = r.son ? 2.6 : 0; ac.resume().catch(() => {}); } else ouvrirSon(); if (r.son) sons.bien(); tel.classList.toggle('muet', !r.son); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { fermerMicro(); ac?.suspend(); if (enJeu() || phase === 'coucher') accueil(); } else if (r.son) ac?.resume(); });
tel.classList.toggle('muet', !r.son);
$('d-coucher').innerHTML = dessin({ geste: 'immobile' }); $('d-passe').innerHTML = dessin({ pose: 'passe' });
noms(); accueil(); requestAnimationFrame(image);
}
