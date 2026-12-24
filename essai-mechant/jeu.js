{
const M = Mechant, D = Dessin, S = Son, $ = (i) => document.getElementById(i), tel = $('tel'), vue = $('vue'), ctx = vue.getContext('2d');
const CLE = 'mechant.nuit'; // à part des essais précédents
// acte : le plus loin atteint, on y reprend après une défaite. vu : conseils déjà donnés.
let r = { son: true, pieces: 0, achats: {}, acte: 0, etoiles: 0, vu: {}, album: {}, tampons: 0, defiGagne: '', garanti: 0, derniere: 0 };
// album : { naif0: combien de fois attrapé, … }. tampons : défis gagnés en tout. derniere : dernier passage, pour le bas de laine.
try { r = { ...r, ...JSON.parse(localStorage.getItem(CLE)) }; } catch { /* pas de sauvegarde ici */ }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(r)); } catch { /* idem */ } };
const reduit = matchMedia('(prefers-reduced-motion:reduce)').matches;
let p = M.creer({ achats: r.achats }), fx = D.creer(reduit), joue = false, H = 700, ralenti = 0, gel = 0, avant = 0, affiche = r.pieces, action = () => {};
const colle = (t) => t.replace(/ ([!?:])/g, '\u00a0$1'), vibre = (n) => { try { navigator.vibrate?.(n); } catch { /* absent */ } };

const DABORD = ['fond', 'mamie1', 'mamie2', 'mamie3', 'mamie4', 'presse1', 'presse2', 'pics', 'coffre1', 'eclair']; // de quoi montrer l'accueil ; le reste arrive pendant qu'on lit
const NOMS = [...['naif', 'trouillard', 'fonceur', 'costaud', 'tresor', 'chef'].flatMap((n) => [1, 2, 3].map((k) => n + k)), ...['naif', 'trouillard', 'fonceur', 'costaud'].flatMap((n) => [1, 2, 3, 4].map((k) => n + '_' + k)), ...[1, 2, 3].flatMap((k) => ['picsN' + k, 'presseN' + k]), 'boulet', 'baronne', ...['naif', 'trouillard', 'fonceur', 'costaud', 'tresor'].flatMap((n) => [n + '_r', n + 'O3', ...(n === 'tresor' ? [n + 'O1', n + 'O2'] : [1, 2, 3, 4].map((k) => n + 'O_' + k))]), 'coffre2', 'piece', 'casque', 'epee', 'fantome'];
const charger = (noms) => Promise.all(noms.map((n) => new Promise((ok) => { const i = new Image(); i.onload = i.onerror = ok; i.src = `img/${n}.webp`; D.images[n] = i; })));
let pretes = false; const debut = charger(DABORD), tout = debut.then(() => charger(NOMS)).then(() => { pretes = true; });

function cadrer() { const l = vue.clientWidth, h = vue.clientHeight, d = Math.min(3, devicePixelRatio || 1); vue.width = Math.round(l * d); vue.height = Math.round(h * d); H = h / l * M.LARGEUR; ctx.setTransform(d * l / M.LARGEUR, 0, 0, d * l / M.LARGEUR, 0, 0); }
new ResizeObserver(cadrer).observe(vue);

/* ---------- Mamie explique, une seule fois chaque chose ---------- */
function dire(texte, humeur = 1, duree = 2.8) { D.parler(fx, colle(texte), humeur, duree); S.parler(texte, humeur); }
function conseiller() {
  fx.main = null; if (p.etat !== 'joue') return;
  if (p.colere >= 1 && !r.vu.colere) { fx.main = 2; return; }
  if (p.acte || p.defi !== null) return;
  if (!r.vu.pics) { const h = p.heros.find((x) => x.etat === 'marche'); if (h && h.x > 30) { if (!fx.dit) { fx.dit = 1; dire('Des voleurs ! Touche les pics quand ils passent dessus !', 1, 4); } if (h.x > 72 && h.x < 150) fx.main = 0; } }
  else {
    const h = p.heros.find((x) => x.etat === 'marche' && x.x > 185);
    if (!r.vu.presse && h) { if (fx.dit !== 2) { fx.dit = 2; dire('Et la presse, pour ceux qui passent !', 1, 3); } if (h.x > 212 && h.x < 288) fx.main = 1; }
    else if (!r.vu.groupe && !fx.bulle && p.heros.filter((x) => x.etat === 'marche').length > 1) { r.vu.groupe = 1; garder(); dire('Deux d’un coup, et le piège est prêt aussitôt !', 2, 4); }
  }
}
function lire(e) {
  if (joue && p.defi !== null && ['gagne', 'perdu'].includes(e[0])) { D.evenement(fx, e, p); joue = false; S.sons[e[0]](); S.ambiance('calme'); garder(); setTimeout(e[0] === 'gagne' ? defiReussi : defiRate, e[0] === 'gagne' ? 1300 : 900); return; }
  const parlait = fx.bulle; D.evenement(fx, e, p); if (!joue) return; const [n, a, b] = e;
  if (fx.bulle && fx.bulle !== parlait) { S.parler(fx.bulle.texte, fx.humeur); fx.bulle.texte = colle(fx.bulle.texte); }
  if (n === 'tir') { S.sons[p.pieges[a].type](); vibre(12); }
  if (n === 'mort') { const h = p.heros.find((x) => x.id === a); S.sons.mort(h, b); vibre(35); gel = reduit ? 0 : h.type === 'chef' ? 0.35 : 0.045; attraper(h); if (h.type === 'chef') { ralenti = 1.2; dire('En caleçon ! Ha ha ha !', 2, 3); } const k = ['pics', 'presse'][b]; if (k && !r.vu[k]) { r.vu[k] = 1; r.vu.pics = 1; garder(); } }
  if (n === 'touche') { S.sons.touche(); vibre(25); gel = reduit ? 0 : 0.06; }
  if (n === 'multi') { S.sons.multi(a); vibre([40, 30, 40 + a * 20]); if (a >= 3 && !reduit) ralenti = 0.35; }
  if (n === 'pieces') { r.pieces += a; garder(); }
  if (n === 'vole') { S.sons.vole(); vibre(150); }
  if (n === 'mamie') { S.sons.mamie(); vibre([60, 500, 300]); r.vu.colere = 1; garder(); }
  if (n === 'colere') S.sons.colere();
  if (n === 'doute') S.sons.doute();
  if (n === 'rage') S.sons.rage();
  if (n === 'entre' && p.heros.find((x) => x.id === a)?.type === 'chef') S.cri('chef');
  if (n === 'acte') { S.sons.acte(); S.ambiance(p.actes[a].chef ? 'chef' : p.actes[a].foule || p.defi !== null ? 'foule' : 'calme'); }
  if (n === 'pause') { r.acte = Math.max(r.acte, p.acte + 1); garder(); S.ambiance('calme'); setTimeout(boutiqueEntreActes, 500); joue = false; }
  if (n === 'gagne') { joue = false; S.sons.gagne(); S.ambiance('calme'); r.etoiles = Math.max(r.etoiles, M.etoiles(p)); r.acte = 0; r.derniere ||= Date.now(); garder(); setTimeout(victoire, 1600); }
  if (n === 'perdu') { joue = false; S.sons.perdu(); S.ambiance('calme'); garder(); setTimeout(defaite, 900); }
}

/* ---------- Album ---------- */
const PAGES = [['naif', 'Le naïf', 'En pyjama', 'Le naïf en or'], ['trouillard', 'Le trouillard', 'Sous un carton', 'Le trouillard en or'], ['fonceur', 'Le fonceur', 'À cheval… de bois', 'Le fonceur en or'], ['costaud', 'Le costaud', 'En tutu', 'Le costaud en or'], ['tresor', 'Le porteur', 'En fausse mamie', 'Le porteur en or']];
const CARTES = [...PAGES.flatMap(([t, ...noms]) => noms.map((nom, k) => ({ cle: t + k, nom, k, img: k === 1 ? t + '_r' : k === 2 ? (t === 'tresor' ? 'tresorO1' : t + 'O_1') : t === 'tresor' ? 'tresor1' : t + '_1' }))), { cle: 'chef0', nom: 'Sire Gontran', k: 0, img: 'chef3' }];
const possede = () => CARTES.filter((c) => r.album[c.cle]).length;
let nouvelles = [];
function attraper(h) {
  const cle = h.type + (h.rare ?? 0), carte = CARTES.find((c) => c.cle === cle), neuve = !r.album[cle]; r.album[cle] = (r.album[cle] ?? 0) + 1; garder(); if (!neuve || !carte) return;
  nouvelles.push(carte); if (h.rare) { fx.textes.push({ t: 0, vie: 1.5, taille: 27, couleur: h.rare === 2 ? '#ffe48a' : '#ffb0dc', x: 180, y: 300, texte: carte.nom.toUpperCase() + ' !' }); S.sons.achat(); }
}

/* ---------- Panneaux ---------- */
const ETOILE = (oui) => `<svg class="e${oui ? ' oui' : ''}" viewBox="0 0 24 24"><path d="M12 1.800l3.100 6.500 7.100.9-5.200 5 1.300 7.100L12 17.800l-6.300 3.500L7 14.200l-5.200-5 7.100-.9z"/></svg>`;
function etalage() {
  $('boutique').innerHTML = Object.entries(M.ACHATS).map(([k, A]) => { const n = r.achats[k] ?? 0, prix = A.prix[n]; return `<button data-a="${k}"${prix && prix <= r.pieces ? '' : ' disabled'}><img src="img/${k !== 'coffre' ? k + 'N' + Math.min(3, n + 1) : 'coffre1'}.webp" alt=""><b>${A.nom}</b><span>${prix ? A.textes[n] : 'Au maximum'}</span><span class="prix">${prix ? `<img src="img/piece.webp" alt="">${prix}` : '★'}</span></button>`; }).join('');
}
const ZONES = ['tuiles', 'cartes', 'semaine', 'prochain', 'don'];
function panneau({ titre, texte = '', gain = '', boutique = false, bouton, faire, retour, ...plus }) {
  for (const z of ZONES) $(z).innerHTML = plus[z] ?? ''; $('retour').hidden = !retour; $('retour').onclick = retour ?? null; $('jouer').hidden = !bouton;
  $('titre').textContent = colle(titre); $('texte').textContent = colle(texte); $('gain').innerHTML = gain; if (boutique) etalage(); else $('boutique').innerHTML = '';
  $('jouer').textContent = bouton ?? ''; action = faire; $('panneau').hidden = false; $('panneau').scrollTop = 0;
}
$('boutique').onclick = (e) => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const k = b.dataset.a, avantAchat = { ...r.achats };
  r.pieces -= M.ACHATS[k].prix[r.achats[k] ?? 0]; r.achats[k] = (r.achats[k] ?? 0) + 1; garder(); affiche = r.pieces; S.sons.achat(); M.equiper(p, r.achats, avantAchat); etalage(); dire(['Excellent choix !', 'Ils vont adorer !', 'Ça, c’est de la qualité !'][Math.floor(Math.random() * 3)], 2, 1.8);
};
const cacher = () => { $('panneau').hidden = true; };
async function lancer(acte, defi = null) {
  S.ouvrir(); if (!pretes) { $('jouer').textContent = 'Un instant…'; $('jouer').disabled = true; await tout; $('jouer').disabled = false; }
  p = M.creer({ achats: r.achats, acte, defi, garanti: r.garanti }); r.garanti = 0; garder(); nouvelles = []; fx = D.creer(reduit); joue = true; cacher(); ralenti = gel = 0; }
const aujourdhui = () => M.jour(), defiFait = () => r.defiGagne === aujourdhui(), ouvert = () => r.acte > 0 || r.etoiles > 0; // la première vague d'abord
const tuile = (id, img, nom, detail, neuf) => `<button data-t="${id}"${neuf ? ' class="neuf"' : ''}><img src="img/${img}.webp" alt="">${nom}<small>${detail}</small></button>`;
function tuiles() { const achat = Object.entries(M.ACHATS).some(([k, A]) => A.prix[r.achats[k] ?? 0] <= r.pieces); return tuile('defi', 'calendrier', 'Défi', defiFait() ? 'Gagné !' : 'du jour', !defiFait()) + tuile('album', 'album', 'Album', `${possede()} sur ${CARTES.length}`) + tuile('pieges', 'presseN2', 'Pièges', achat ? 'À améliorer' : 'Améliorer', achat); }
$('tuiles').onclick = (e) => { const b = e.target.closest('button'); if (b) { S.ouvrir(); ({ defi: ecranDefi, album: ecranAlbum, pieges: ecranPieges })[b.dataset.t](); } };
function accueil() {
  joue = false; const deja = ouvert(), maintenant = Date.now(), don = deja ? M.basDeLaine(r.derniere, maintenant) : 0; let laine = '';
  if (don >= 5) { r.pieces += don; affiche = r.pieces; laine = `<img src="img/laine.webp" alt=""><span>Pendant ton absence, Mamie a ramassé <b>${don} pièces</b> !</span>`; }
  if (don >= 5 || !r.derniere || r.derniere > maintenant) r.derniere = maintenant; garder();
  panneau({ titre: !deja ? 'C’est toi le méchant' : r.acte ? `Vague ${r.acte + 1} : ${M.ACTES[r.acte].nom}` : 'Le trésor est à l’abri', texte: !deja ? 'Des héros veulent voler le trésor de Mamie. Empêche-les, sans pitié !' : '', don: laine, tuiles: deja ? tuiles() : '', bouton: !deja ? 'Défendre le trésor' : r.acte ? 'Reprendre' : 'Rejouer la nuit', faire: () => lancer(r.acte) });
  D.parler(fx, colle(laine ? 'J’ai fait des économies !' : deja ? 'Ah, te revoilà !' : 'Viens m’aider, mon petit !'), laine ? 2 : 1, 6);
}
function ecranAlbum() {
  const n = possede(); panneau({ titre: `Album : ${n} sur ${CARTES.length}`, texte: n === CARTES.length ? 'Complet ! Mamie n’en revient pas.' : 'Les déguisés sont rares. Ceux en or, encore plus.', retour: accueil,
    cartes: CARTES.map((c) => { const a = r.album[c.cle]; return `<div class="${a ? ['', 'r', 'o'][c.k] : 'non'}"><img src="img/${c.img}.webp" alt="">${a ? c.nom : '???'}</div>`; }).join('') });
}
function ecranPieges() { panneau({ titre: 'Tes pièges', boutique: true, retour: accueil }); }
const semaine = () => { const fait = r.tampons % 7 === 0 && defiFait() ? 7 : r.tampons % 7; return M.TAMPONS.map((t, i) => `<div${i === fait && !defiFait() ? ' class="suivant"' : ''}>${i < fait ? '<img src="img/tampon.webp" alt="Gagné">' : t}</div>`).join(''); };
function ecranDefi() {
  const D0 = M.DEFIS[M.defiDuJour(aujourdhui())], demain = M.DEFIS[M.defiDuJour(M.jour(new Date(Date.now() + 864e5)))];
  panneau({ titre: D0.nom, texte: defiFait() ? `Défi gagné ! Demain : ${demain.nom}` : `${D0.regle} Au septième tampon : un voleur en or, garanti !`, semaine: semaine(), bouton: defiFait() ? 'Rejouer pour le plaisir' : 'Relever le défi', faire: () => lancer(0, M.defiDuJour(aujourdhui())), retour: accueil });
}
function defiReussi() {
  if (defiFait()) return panneau({ titre: 'Encore gagné !', texte: 'Reviens demain pour un nouveau tampon.', bouton: 'Retour chez Mamie', faire: accueil });
  const gain = M.TAMPONS[r.tampons % 7]; r.tampons++; r.defiGagne = aujourdhui(); r.pieces += gain; const plein = r.tampons % 7 === 0; if (plein) r.garanti = 2; garder();
  panneau({ titre: 'Défi gagné !', texte: `+${gain} pièces.${plein ? ' Carte pleine : un voleur en or t’attend dans ta prochaine partie !' : ' Un nouveau défi t’attend demain.'}`, semaine: semaine(), bouton: 'Retour chez Mamie', faire: accueil });
}
function defiRate() { panneau({ titre: 'Défi raté !', texte: M.DEFIS[p.defi].regle, bouton: 'Réessayer', faire: () => lancer(0, p.defi), retour: accueil }); }
function boutiqueEntreActes() { const k = p.acte + 1, A = M.ACTES[k]; panneau({ titre: 'Vague repoussée !', texte: A.chef ? 'Un chevalier énorme approche. Prépare-toi bien.' : A.foule ? 'J’entends une foule arriver…' : 'Améliore tes pièges avant la suite.', boutique: true, bouton: A.chef ? 'Affronter Gontran' : 'Vague suivante', faire: () => { cacher(); joue = true; M.suivre(p); } }); }
function defaite() { const a = p.acte; r.acte = a; garder(); panneau({ titre: 'Trésor volé !', texte: M.ACTES[a].chef ? 'Frappe Gontran avec un piège, puis l’autre. Garde la colère de Mamie pour lui !' : 'Tu gardes tes pièces. Améliore tes pièges et prends ta revanche !', boutique: true, bouton: `Retenter la vague ${a + 1}`, faire: () => lancer(a), retour: accueil }); }
function victoire() { const e = M.etoiles(p); panneau({ titre: 'Le trésor est sauvé !', gain: [1, 2, 3].map((k) => ETOILE(e >= k)).join(''), texte: `${e < 3 ? 'Garde tous tes coffres pour avoir trois étoiles.' : 'Nuit parfaite !'}${nouvelles.length ? ` Nouveau dans l’album : ${nouvelles.slice(0, 3).map((c) => c.nom).join(', ')}.` : ''}`, prochain: '<img src="img/baronne.webp" alt=""><span><b>Mais… qui approche ?</b><br>Une ombre rôde déjà pour la prochaine nuit.</span>', bouton: 'Retour chez Mamie', faire: accueil }); }
$('jouer').onclick = () => { S.ouvrir(); action(); };

/* ---------- Commandes ---------- */
function toucher(k) { if (joue && p.etat === 'joue' && !M.tirer(p, k)) S.sons.refus(); }
vue.addEventListener('pointerdown', (e) => { const b = vue.getBoundingClientRect(); const y = (e.clientY - b.top) / b.height * H, g = D.geometrie(H); if (joue && p.colere >= 1 && y < g.balcon + 190 * g.s) M.mamie(p); else toucher(e.clientX - b.left < b.width / 2 ? 0 : 1); });
addEventListener('keydown', (e) => { if (e.key === 'ArrowUp' && joue) M.mamie(p); const k = ['ArrowLeft', 'ArrowRight'].indexOf(e.key); if (k >= 0 && !e.repeat) toucher(k); });
$('son').onclick = () => { r.son = !r.son; garder(); S.ouvrir(); S.regler(r.son); tel.classList.toggle('muet', !r.son); };
S.regler(r.son); tel.classList.toggle('muet', !r.son);
document.addEventListener('visibilitychange', () => { avant = 0; if (document.hidden) S.pauser(); else S.reprendre(); });

let reste = 0;
function image(t) {
  const dt = avant ? Math.min(.05, (t - avant) / 1000) : 0; avant = t; let v = 1;
  if (gel > 0) { gel -= dt; v = .04; } else if (ralenti > 0) { ralenti -= dt; v = .35; }
  if (joue || ['gagne', 'perdu'].includes(p.etat)) { reste += dt * v * __essai.vite; while (reste >= 1 / 120) { reste -= 1 / 120; M.avancer(p, 1 / 120); } }
  for (const e of p.evts.splice(0)) if (joue || e[0] !== 'acte') lire(e);
  if (joue) conseiller();
  D.avancer(fx, p, dt * Math.max(v, .15)); D.dessiner(ctx, fx, p, M.LARGEUR, H);
  // Le compteur monte quand les pièces arrivent.
  if (fx.arrivees) { S.sons.piece(); const b = $('score').parentElement; b.classList.remove('plus'); void b.offsetWidth; b.classList.add('plus'); }
  if (affiche < r.pieces && (fx.arrivees || !fx.vols.length)) affiche = fx.vols.length ? Math.min(r.pieces, affiche + Math.max(1, Math.ceil((r.pieces - affiche) / (fx.vols.length + 1)))) : r.pieces;
  $('score').textContent = affiche; $('reste').firstElementChild.style.width = joue && p.total ? `${100 * (p.entres - p.heros.length) / p.total}%` : '0'; $('reste').style.visibility = joue ? '' : 'hidden';
  requestAnimationFrame(image);
}
globalThis.__essai = { vite: 1, etat: () => p, fx: () => fx, mettre: (o) => Object.assign(p, o) };
debut.then(() => { cadrer(); accueil(); requestAnimationFrame(image); });
}
