// Écran, gestes et animations. Les règles sont dans moteur.js, les particules dans effets.js.
const E = Encore, S = Son.sons, ABRI = (n) => E.ABRIS.includes(n); let vitesse = 1, turbo = 1, enPause = false; const VERSION = '0.9', NOM = 'Splouk';
// Une attente ne finit pas tant que la pause est ouverte.
const dors = async (ms) => { await new Promise((k) => setTimeout(k, ms / vitesse / turbo)); while (enPause) await new Promise((k) => setTimeout(k, 100)); };
const J = [{ nom: 'Lulu', i: 'bleu', c: '#2467ea', a: 11 }, { nom: 'Gégé', i: 'rouge', c: '#ee2f36', a: 6 }, { nom: 'Mimi', i: 'jaune', c: '#ffc61c', a: 9 }, { nom: 'Toto', i: 'vert', c: '#2dbd73', a: 14 }];
const CLE = 'encore', memo = { son: true, musique: true, vibre: true, langue: null, couronnes: 0, serie: 0, ecrases: 0, appris: false, de: 'sucre', mode: 'classique', roles: ['moi', 'ordi', 'ordi', 'ordi'], pieces: 0, achetes: [], cadeau: '', rang: 0, parties: 0, videos: '', paye: false, chat: true, pseudo: Math.floor(Math.random() * 24), ...(() => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return {}; } })() }, garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch { /* navigation privée */ } };
const image = (j, e = 1) => `img/${J[j].i}${e}.webp`, vibre = (x) => { if (memo.vibre) try { navigator.vibrate?.(x); } catch { /* absent */ } };
// Qui joue : 'moi' (un joueur), 'ordi' ou 'absent'. Seul face aux ordinateurs, le jeu dit « tu ».
const humain = (i) => (net ? i === net.moi : memo.roles[i] === 'moi'), seul = () => !!net || memo.roles.filter((r) => r === 'moi').length === 1, toi = (i) => seul() && humain(i), qui = (i) => { const s = net?.sieges[i]; if (!s || s.ordi) return J[i].nom; const n = PRENOMS[s.nom[0]], k = net.sieges.slice(0, i).filter((o) => o && !o.ordi && o.nom[0] === s.nom[0]).length; return k ? `${n} ${k + 1}` : n; }, nom = (i) => (toi(i) ? T('toi') : qui(i)); Textes.choisir(memo.langue ?? (navigator.language || 'fr').slice(0, 2));
const MODES = ['classique', 'caramel', 'chasse', 'duo'];
if (!MODES.includes(memo.mode)) memo.mode = 'classique';
// Dés à gagner : couronnes nécessaires. Les points sont blancs sur les dés foncés.
const DES = { sucre: 0, fraise: 1, chocolat: 3, reglisse: 6, or: 10 }, VENTE = { coton: 150, pasteque: 300, galaxie: 600, glace: 1000 }, CLAIRS = ['sucre', 'coton', 'glace'], CADEAUX = [50, 60, 80, 100, 130, 160, 250], VIDEO = 40, VIDEOS = 5, ouvert = (d) => (d in DES ? memo.couronnes >= DES[d] : memo.achetes.includes(d)), imageDe = (d) => `img/de${d === 'sucre' ? '' : '_' + d}.webp`, vueDe = (d) => `<span class="vuede ${CLAIRS.includes(d) ? '' : 'sombre'}"><img src="${imageDe(d)}" alt="">${'<i></i>'.repeat(5)}</span>`; if (!(memo.de in DES || memo.de in VENTE)) memo.de = 'sucre'; if (!PRENOMS[memo.pseudo]) memo.pseudo = 0;
let lecon = false, des = [], laveVue = null, coulent = []; // première partie guidée et ses dés prévus ; caramel affiché ; pions en train de couler
let temps = 0, repos = 0; // Chasse : secondes restantes, et depuis combien de temps le joueur hésite
let p = E.creer(), occupe = true, partie = 0, premier = 0, tete = {}; // tete : expression imposée pour un moment

// --- plateau : un chemin qui serpente du bas vers le haut, cases posées à distance égale
const RANGS = 6, COULEURS = ['rose', 'jaune', 'bleue', 'violette'], plateau = $('plateau');
plateau.innerHTML = '<svg id="route"><path/><path/><path/></svg><svg id="flot"><path/><path/></svg><img class="deco" src="img/nuage.webp" alt=""><img class="deco" src="img/sucette.webp" alt=""><img class="deco" src="img/nuage.webp" alt=""><img id="podium" src="img/podium.webp" alt="">' + Array.from({ length: E.CASES }, (_, i) => `<div class="case" style="background-image:url(img/case_${COULEURS[i % 4]}.webp)">${E.ABRIS.includes(i + 1) ? '<img src="img/etoile.webp" alt="Abri">' : E.TREMPLINS.includes(i + 1) ? '<img class="tremplin" src="img/tremplin.webp" alt="Tremplin">' : ''}</div>`).join('') + '<img id="couronne" src="img/couronne.webp" alt="Arrivée"><img id="vague" src="img/mode_caramel.webp" alt="">' + J.map((j, i) => `<div class="pion" data-e="1"><div class="corps"><img class="bouee dos" src="img/bouee.webp" alt="">${[1, 2, 3, 4].map((e) => `<img class="e${e}" src="${image(i, e)}" alt="">`).join('')}<img class="bouee" src="img/bouee.webp" alt=""></div><img class="marque" src="img/crane.webp" alt=""></div>`).join('');
const cases = [...plateau.querySelectorAll('.case')], pions = [...plateau.querySelectorAll('.pion')], decos = [...plateau.querySelectorAll('.deco')]; let M = {};
const boite = (e, x, y, l, h, z) => { Object.assign(e.style, { left: x + 'px', top: y + 'px', width: l + 'px', height: h + 'px', zIndex: z }); };
function mesurer() {
  const L = plateau.clientWidth, H = plateau.clientHeight, R = H / (RANGS + 0.75), r = R / 2, marge = Math.min(L * 0.075, R * 0.36), g = marge + r, d = L - marge - r, pts = [], bas = H - R * 1.2; // R : écart entre deux rangs
  for (let k = 0; k < RANGS; k++) {
    const y = bas - k * R, a = k % 2 ? d : k ? g : marge, b = k % 2 ? g : d, fin = k === RANGS - 1 ? marge + r * 0.4 : b;
    for (let u = 0; u <= 60; u++) { const x = a + (fin - a) * u / 60; pts.push([x, y - Math.sin((u / 60) * Math.PI * 2) * R * 0.07]); }
    if (k < RANGS - 1) for (let u = 1; u < 24; u++) { const w = (u / 24) * Math.PI; pts.push([b + (k % 2 ? -1 : 1) * Math.sin(w) * r, y - r + Math.cos(w) * r]); }
  }
  const lon = [0]; for (let i = 1; i < pts.length; i++) lon.push(lon[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const ecart = lon.at(-1) / (E.CASES - 1), ou = []; for (let n = 0, i = 1; n < E.CASES; n++) { const v = Math.min(n * ecart, lon.at(-1)); while (i < lon.length - 1 && lon[i] < v) i++; const f = (v - lon[i - 1]) / (lon[i] - lon[i - 1] || 1); ou.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]); }
  const c = Math.min(ecart * 0.98, R * 0.8), h = c * 0.88; M = { L, H, R, c, ou, t: Math.min(R * 0.98, c * 1.3) };
  const trace = 'M' + pts.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L'); [...$('route').children].forEach((e, i) => { e.setAttribute('d', trace); e.setAttribute('stroke-width', c * [1.24, 1.1, 0.94][i]); }); [...$('flot').children].forEach((e, i) => { e.setAttribute('d', trace); e.setAttribute('pathLength', E.CASES - 1); e.setAttribute('stroke-width', c * [1.24, 1.0][i]); });
  cases.forEach((e, i) => boite(e, ou[i][0] - c / 2, ou[i][1] - h / 2, c, h, Math.round(ou[i][1])));
  const [X, Y] = ou.at(-1); boite($('podium'), X - c * 0.95, Y - c * 0.55, c * 1.9, c * 1.35, Math.round(Y)); boite($('couronne'), X - c * 0.72, Y - c * 1.35, c * 1.44, c * 1.3, Math.round(Y) + 1);
  [[0.62, 0.5, 0.16], [0.08, 2.5, 0.13], [0.36, 4.5, 0.15]].forEach(([x, rang, l], i) => boite(decos[i], L * x, bas - rang * R - L * l * 0.36, L * l, L * l * 0.72, 1));
  const toile = $('effets'), k = Math.min(2, devicePixelRatio || 1); toile.width = toile.clientWidth * k; toile.height = toile.clientHeight * k; toile.getContext('2d').setTransform(k, 0, 0, k, 0, 0);
}
/** Milieu des pieds d'un pion. */
const pied = (n, i) => (n ? [M.ou[n - 1][0], M.ou[n - 1][1] + M.c * 0.2] : [M.L * (0.14 + 0.24 * i), M.H - 2]);
/** Le caramel recouvre le chemin jusqu'à la case n. */
const couler = (n) => { $('flot').style.display = n > 0 ? '' : 'none'; let k = 0; cases.forEach((e, i) => { const pris = i < n; e.style.animationDelay = pris && !e.classList.contains('nappee') ? `${k++ * 0.09}s` : '0s'; e.classList.toggle('nappee', pris); e.classList.toggle('bulle', pris && i % 3 === 1); }); [...$('flot').children].forEach((e) => { e.style.strokeDasharray = `${Math.max(0, n - 0.85)} 99`; }); const v = $('vague'), m = Math.min(E.CASES, Math.max(1, n)); v.hidden = !(n > 0); const [x, y] = M.ou[m - 1], avant = M.ou[Math.min(E.CASES, m + 1) - 1], sens = avant[0] < x - 1 ? -1 : 1; boite(v, x - M.c * 0.75, y - M.c * 0.95, M.c * 1.5, M.c * 1.5, 902); v.style.transform = `scaleX(${sens})`; };
// Tant que le caramel n'est pas monté à l'écran, un pion sauvé reste là où il était.
const posees = () => (p.lave !== laveVue ? p.pos.map((x, i) => (p.sauves.includes(i) ? p.avant[i] : x)) : [...p.pos]), la = () => posees().map((x, i) => (i === p.tour ? E.ici(p) : x));
function placer(ou = la()) {
  pions.forEach((e, i) => { const memes = ou.map((_, k) => k).filter((k) => ou[k] && ou[k] === ou[i]), d = memes.length > 1 ? (memes.indexOf(i) - (memes.length - 1) / 2) * 0.5 : 0, [x, y] = pied(ou[i], i), t = M.t * (memes.length > 1 ? 0.86 : 1); e.hidden = !p.actifs.includes(i) && !coulent.includes(i); boite(e, Math.max(0, Math.min(M.L - t, x + d * M.c - t / 2)), y - t, t, t, Math.round(y) + 12 + (i === p.tour ? 1 : 0)); });
}
const milieu = (i) => { const a = pions[i].getBoundingClientRect(), b = $('jeu').getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height * 0.6, a.width]; };
$('de').firstChild.innerHTML = '<i></i>'.repeat(9); const POINTS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }, face = (d) => [...$('de').firstChild.children].forEach((e, i) => e.classList.toggle('on', POINTS[d].includes(i)));
let phrase = ''; const chrono = () => `${Math.floor(Math.ceil(temps) / 60)}:${String(Math.ceil(temps) % 60).padStart(2, '0')}`, dit = (h = phrase) => { phrase = h; $('mot').innerHTML = `<span>${p.mode === 'chasse' && !fini() ? `<b class="${temps < 15 ? 'vite' : ''}">${chrono()}</b> ${h.replace('<br>', ' ')}` : h}</span>`; }, fini = () => p.gagnant >= 0;
$('haut').innerHTML = J.map((j, i) => `<div class="joueur ${i === 2 ? 'clair' : ''}" style="--c:${j.c}"><img src="${image(i)}" alt=""><span></span></div>`).join('') + '<button class="rond" id="pause" aria-label="Pause"><svg viewBox="0 0 24 24" fill="#a02a78"><rect x="5" y="4" width="5" height="16" rx="2"/><rect x="14" y="4" width="5" height="16" rx="2"/></svg></button>';
const fiches = [...document.querySelectorAll('.joueur')];

function voir() {
  const joue = !fini(), moi = humain(p.tour) && joue, libre = moi && !occupe, c = E.cibles(p);
  pions.forEach((e, i) => { e.classList.toggle('actif', i === p.tour && joue); e.dataset.e = tete[i] || (c.includes(i) ? 3 : 1); e.classList.toggle('bouee', p.lave !== null && (!!p.bouees[i] || (p.lave !== laveVue && p.sauves.includes(i)))); e.classList.toggle('ennemi', moi && p.rancune[p.tour] === i); }); cases.forEach((e, i) => e.classList.toggle('cible', c.some((k) => p.pos[k] === i + 1)));
  fiches.forEach((e, i) => { e.hidden = !net && memo.roles[i] === 'absent'; e.classList.toggle('coupe', !!net?.sieges[i] && !net.sieges[i].ordi && !net.sieges[i].la); if (i !== p.tour || !net) e.classList.remove('chrono'); e.classList.toggle('mort', !p.actifs.includes(i)); e.classList.toggle('actif', i === p.tour && joue); e.classList.toggle('allie', p.mode === 'duo' && i % 2 === (net ? net.moi % 2 : 0)); e.lastElementChild.textContent = p.mode === 'chasse' ? T('pts', p.points[i]) : nom(i); });
  $('de').style.setProperty('--c', J[p.tour].c); const peau = net ? net.sieges[p.tour]?.de ?? 'sucre' : humain(p.tour) ? memo.de : 'sucre'; $('de').style.backgroundImage = `url(${imageDe(peau)})`; $('de').classList.toggle('sombre', !CLAIRS.includes(peau)); $('de').disabled = !libre || (lecon && !des.length); $('de').classList.toggle('appel', libre && !$('de').disabled && (!p.total || lecon)); $('stop').disabled = !(libre && p.total) || (lecon && des.length > 0); $('stop').classList.toggle('rouge', moi && c.length > 0);
  $('stop').innerHTML = !moi ? `<small>${T('joue', qui(p.tour))}${net ? '' : `<em>${T('vite')}</em>`}</small>` : !p.total ? `<small>${toi(p.tour) ? T('touche') : T('aToi', qui(p.tour))}</small>` : `${T('stop')}<small>${c.length > 1 ? T('ecraseN', c.length) : c.length ? T(c[0] === p.rancune[p.tour] ? 'venge' : 'ecrase', qui(c[0])) : E.arrivee(p) > E.ici(p) ? T('rebond', E.BOND) : ABRI(E.ici(p)) ? T('abri') : T('garde', p.total)}</small>`;
}
async function lancer() {
  const k = partie, moi = p.tour, lent = humain(moi), d = des.shift() ?? 1 + Math.floor(Math.random() * 6), de = $('de'); occupe = true; voir(); de.classList.remove('roule', 'appel'); void de.offsetWidth; de.classList.add('roule'); S.de(); await dors(lent ? 170 : 80); face(d); await dors(lent ? 170 : 100); de.classList.remove('roule');
  if (k !== partie) return; const avant = E.ici(p), r = E.lancer(p, d); coulent = r.noyes ?? [];
  if (r.type === 'perdu') {
    const b = $('jeu').getBoundingClientRect(), q = de.getBoundingClientRect(); fx.rate(q.left - b.left + q.width / 2, q.top - b.top + q.height / 2, q.width); de.classList.add('rate'); S.rate(); if (lent) vibre([60, 40, 60]); tete = { [moi]: 4 }; voir();
    dit(!r.perdu ? T('tourPerdu') : toi(moi) ? T('perds', r.perdu) : T('perd', qui(moi), r.perdu)); placer(posees()); await dors(lent ? 800 : 430); if (k !== partie) return; de.classList.remove('rate'); tete = {}; return;
  }
  const but = r.type === 'avance' ? E.ici(p) : E.CASES;
  for (let x = avant + 1; x <= but; x++) { const ou = [...p.pos]; ou[moi] = x; const e = pions[moi]; e.classList.remove('saute'); void e.offsetWidth; e.classList.add('saute'); placer(ou); S.pas(x - avant); await dors(lent ? 110 : 48); if (k !== partie) return; const [a, y, t] = pied(x, moi), b = plateau.offsetTop; fx.pas(a + plateau.offsetLeft, y + b, M.c * 0.6); }
  pions[moi].classList.remove('saute');
  if (r.type === 'couronne') { S.gagne(); tete = { [moi]: 2 }; voir(); fx.boum(...milieu(moi), '#ffc61c'); dit(T(toi(moi) ? 'couronneToi' : 'couronne', E.PRIX)); vibre(60); await dors(900); if (k !== partie) return; tete = {}; placer(posees()); }
}
async function arreter() {
  const k = partie, moi = p.tour, lent = humain(moi), ou = p.pos.map((_, i) => milieu(i)), anciens = [...p.pos]; occupe = true; const r = E.arreter(p); if (!r) return; coulent = r.noyes;
  if (r.rebond) { anciens[moi] = p.pos[moi]; pions[moi].classList.add('bond'); S.bond(); const t = cases[r.avant - 1].firstChild; t.classList.add('presse'); placer(anciens); await dors(480); if (k !== partie) return; pions[moi].classList.remove('bond'); t.classList.remove('presse'); } if (!r.ecrases.length) { S.garde(); placer(posees()); return dors(lent ? 220 : 90); }
  tete = { [moi]: 2 }; r.ecrases.forEach((i) => { tete[i] = 4; fx.boum(...ou[i], J[i].c); pions[i].classList.add('vole'); S.cri(i); }); p.actifs.forEach((i) => { if (!tete[i]) tete[i] = r.ecrases.some((x) => E.allies(p, x, i)) ? 3 : 2; });
  if (humain(moi)) { memo.ecrases += r.ecrases.length; garder(); } if (r.vengeance) { S.vengeance(); fx.fete($('jeu').clientWidth, $('jeu').clientHeight); } S.boum(); S.rire(moi); vibre(r.vengeance ? [120, 60, 200] : 120); voir(); placer(posees()); $('jeu').classList.add('choc');
  dit(r.ecrases.some(toi) ? T('tEcrase', qui(moi)) : `${T('boum', r.vengeance, qui(r.ecrases[0]))}<br>${toi(moi) ? T('rejoues') : T('rejoue', qui(moi))}`); await dors(r.ecrases.some(humain) || lent ? 1000 : 750); if (k !== partie) return; $('jeu').classList.remove('choc'); pions.forEach((e) => e.classList.remove('vole')); tete = {};
}
/** Le caramel monte à la fin du tour de table et emporte ceux qu'il touche. */
async function monter(k) {
  if (p.lave === laveVue) return; laveVue = p.lave; couler(laveVue); if (laveVue > 0) S.monte();
  if (p.sauves.length) { const eux = p.sauves; tete = Object.fromEntries(eux.map((i) => [i, 4])); eux.forEach((i) => { fx.boum(...milieu(i), '#ff4f7b'); pions[i].classList.add('bond'); }); S.bond(); voir(); placer(); dit(eux.some(toi) ? T('boueeToi') : T('bouee', eux.map((i) => qui(i)))); if (eux.some(humain)) vibre(80); await dors(eux.some(humain) ? 1200 : 800); if (k !== partie) return; pions.forEach((e) => e.classList.remove('bond')); tete = {}; voir(); }
  if (coulent.length) { const eux = coulent; tete = Object.fromEntries(eux.map((i) => [i, 4])); voir(); dit(eux.some(toi) ? T('caramelToi') : T('englouti', eux.map((i) => qui(i)))); eux.forEach((i) => { fx.boum(...milieu(i), '#f09a26'); S.cri(i); pions[i].classList.add('coule'); }); vibre(120); await dors(1100); if (k !== partie) return; pions.forEach((e) => e.classList.remove('coule')); tete = {}; coulent = []; placer(); }
  else if (laveVue > 0 && !p.sauves.length) { dit(T('monte')); await dors(450); }
}
/** Phrase affichée quand on attend un joueur. */
const consigne = () => (!humain(p.tour) ? T('joue', qui(p.tour)) : !toi(p.tour) ? T('aJouer', qui(p.tour)) : p.mode === 'chasse' ? T('aToiJouer') : p.lave !== null && !p.bouees[p.tour] ? T('sansBouee') : net && p.mode === 'duo' ? T('motDuo') : T('mots')[p.mode]);
async function suite(k = partie) {
  if (net) return suiteLigne(k);
  while (k === partie) {
    if (p.lave !== null) { await monter(k); if (k !== partie) return; const moi = memo.roles.indexOf('moi'); if (seul() && !fini() && !p.actifs.includes(moi)) { E.finir(p); return fin(k); } }
    if (p.mode === 'chasse' && temps <= 0 && !fini()) { if (p.total) { await arreter(); if (k !== partie) return; } E.finir(p); }
    if (fini()) return fin(k);
    if (humain(p.tour)) { occupe = false; repos = 0; turbo = 1; voir(); if (lecon) dit(T('lecon')[!p.total ? 0 : des.length ? 1 : 2]); else if (!p.total) dit(consigne()); return; }
    if (!p.total && !p.lancers) dit(T('joue', qui(p.tour))); voir(); await dors(p.total ? 60 : 110); if (k !== partie) return; await (E.veutArreter(p, J[p.tour].a) ? arreter() : lancer());
  }
}
async function fin(k) {
  const v = E.vainqueurs(p), g = p.gagnant, moi = net ? net.moi : memo.roles.indexOf('moi'), gagne = !seul() || v.includes(moi); occupe = true; tete = Object.fromEntries(J.map((_, i) => [i, v.includes(i) ? 2 : 3]));
  const avant = memo.couronnes; if (seul()) { if (gagne) { memo.couronnes++; memo.serie++; } else memo.serie = 0; } const gain = seul() ? 10 + (gagne ? 25 + (net ? 15 : 0) : 0) + 3 * p.ecrases[moi] : 0; memo.parties++; memo.pieces += gain; garder(); fermerChat(); voir(); dit(''); S[gagne ? 'gagne' : 'rate'](); fx.fete($('jeu').clientWidth, $('jeu').clientHeight); vibre(gagne ? [60, 40, 60, 40, 160] : 80); await dors(1300); if (k !== partie) return;
  const noye = !gagne && p.lave !== null && !p.actifs.includes(moi), cadeau = Object.keys(DES).find((d) => DES[d] > avant && DES[d] <= memo.couronnes), n = p.ecrases[moi], pts = p.mode === 'chasse' ? p.points[g] : null; if (cadeau) { memo.de = cadeau; garder(); }
  const phrase = cadeau ? T('nouveauDe', T('des')[cadeau]) : noye ? T('rattrape') : !(gagne && seul()) ? T('gagnent', v.map((i) => qui(i)), pts) : pts !== null ? T('gagnePts', pts) : memo.serie > 1 ? T('serie', memo.serie) : v.length > 1 ? T('bravo2') : T('aToiCouronne');
  ecran(`<h1>${T(gagne ? 'gagne' : noye ? 'noye' : 'perdu')}</h1><div class="heros">${noye ? `<img src="${image(moi, 4)}" alt="">` : v.map((i) => `<img src="${image(i, 2)}" alt="${qui(i)}">`).join('')}${cadeau ? vueDe(cadeau) : ''}</div><p>${phrase}${seul() && n ? `<br>${T('ecrases', n)}` : ''}</p>${gain ? `<div class="scores"><span id="gain"><img src="img/piece.webp" alt="">+${gain}</span></div>` : ''}`, T(gagne ? 'encore' : 'revanche'), () => apres(net ? encoreLigne : neuve), 'fin');
  if (gain && Argent.video()) { const b = second(T('doubler', gain), async () => { b.disabled = true; if (await Argent.voir()) { memo.pieces += gain; garder(); b.remove(); if ($('gain')) $('gain').innerHTML = `<img src="img/piece.webp" alt="">+${gain * 2}`; S.garde(); } else b.disabled = false; }); b.classList.add('video'); }
  second(T(net?.code ? 'quitterSalon' : 'changer'), () => apres(net ? enLigne : choix));
}
/** Entre deux parties : parfois une pub, puis la suite, si le joueur est encore là. */
async function apres(f) { const k = partie; await Argent.entracte(memo.parties); if (k === partie) f(); }
function ecran(html, bouton, suite, classe = '') { const v = $('voile'); if (classe !== 'accueil') Argent.banniere(false); v.className = classe; v.innerHTML = html + `<button class="bonbon" id="jouer">${bouton}</button>`; v.hidden = false; $('jouer').onclick = () => { Son.ouvrir(); S.bouton(); suite(); }; }
function second(texte, suite) { const b = document.createElement('button'); b.className = 'second'; b.textContent = texte; b.onclick = () => { S.bouton(); suite(b); }; $('voile').append(b); return b; }
function accueil() {
  quitterLigne(); partie++; enPause = false; fx.vider(); ecran(`<h1 class="logo"><img src="img/logo.webp" alt="${NOM}"></h1><div class="scene"><img class="prix" src="img/couronne.webp" alt=""><div class="bande">${[1, 0, 2, 3].map((i, k) => `<img src="${image(i, k % 2 ? 2 : 1)}" alt="">`).join('')}</div></div>${memo.appris ? `<div class="scores"><span><img src="img/couronne.webp" alt="">${T('couronnes', memo.couronnes)}</span><button id="bourse" aria-label="${T('boutique')}"><img src="img/piece.webp" alt="">${memo.pieces}<b>+</b></button>${memo.cadeau !== jour() ? `<button id="cadeau"><img src="img/coffre.webp" alt="">${T('cadeau')}</button>` : ''}</div>` : `<p>${T('slogan')}</p>`}`, T('jouer'), memo.appris ? choix : () => { memo.mode = 'classique'; memo.roles = ['moi', 'ordi', 'ordi', 'ordi']; premier = 0; neuve(); }, 'accueil');
  const v = $('voile'); if (SERVEUR && memo.appris) { const b = second(T('enLigne'), enLigne); b.id = 'enligne'; b.insertAdjacentHTML('afterbegin', '<img src="img/globe.webp" alt="">'); } if ($('bourse')) $('bourse').onclick = () => { S.bouton(); mesDes(); }; if ($('cadeau')) $('cadeau').onclick = () => prendreCadeau(accueil); Argent.banniere(memo.appris); v.insertAdjacentHTML('beforeend', `<button class="coin" id="regler" aria-label="${T('parametres')}"><img src="img/engrenage.webp" alt=""></button>${memo.appris ? `<button class="coin gauche" id="mesdes" aria-label="${T('boutique')}">${vueDe(memo.de)}</button>` : ''}`); $('regler').onclick = () => { S.bouton(); reglages(accueil); }; if ($('mesdes')) $('mesdes').onclick = () => { S.bouton(); mesDes(); };
}
// --- Paramètres : blocs à lignes, icônes dans des carrés de couleur
const TRAITS = { son: '<path d="M4 9v6h4l5 4V5L8 9z" fill="#fff"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.500a8 8 0 0 1 0 11"/>', musique: '<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500" fill="#fff"/><circle cx="16.500" cy="16" r="2.500" fill="#fff"/>', vibre: '<rect x="8" y="4" width="8" height="16" rx="2"/><path d="M4.500 9v6M19.500 9v6"/>', langue: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c5 5 5 11 0 16M12 4c-5 5-5 11 0 16"/>', aide: '<path d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2"/><path d="M12 18h.01"/>', partager: '<path d="M12 15V4M8 8l4-4 4 4M6 12v7h12v-7"/>', couronne: '<path d="M5 17h14l1-9-5 4-3-6-3 6-5-4z" fill="#fff"/>', crane: '<path d="M4.500 11a7.500 7 0 1 1 15 0c0 2.500-1.500 4-3 4.500V19h-9v-3.500c-1.500-.5-3-2-3-4.500z" fill="#fff" stroke="none"/><g fill="#7a6ff0" stroke="none"><circle cx="9" cy="11.500" r="2"/><circle cx="15" cy="11.500" r="2"/></g><path d="M10.500 17v2M13.500 17v2" stroke="#7a6ff0" stroke-width="1.500"/>', effacer: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', fleche: '<path d="M15 5l-7 7 7 7"/>', chat: '<path d="M4 5h16v11H11l-5 4v-4H4z" fill="#fff"/>', cadeau: '<path d="M5 11h14v9H5zM4 7h16v4H4zM12 7v13M12 7c-5 0-5-5-2-4 1 0 2 2 2 4 0-2 1-4 2-4 3-1 3 4-2 4"/>', video: '<path d="M8 5l11 7-11 7z" fill="#fff"/>', piece: '<circle cx="12" cy="12" r="8"/><path d="M12 8l1.200 2.700 2.800.3-2.100 1.900.6 2.800-2.500-1.500-2.500 1.500.6-2.800L8 11l2.800-.3z" fill="#fff" stroke="none"/>', sanspub: '<rect x="4" y="6" width="16" height="12" rx="2"/><path d="M4 20L20 4"/>', restaurer: '<path d="M19 12a7 7 0 1 1-2-5M17 3v4h-4"/>' };
const trait = (n) => `<svg viewBox="0 0 24 24">${TRAITS[n]}</svg>`, ligne = (id, icone, teinte, texte, fin = '', balise = 'button') => `<${balise} class="ligne" id="r-${id}"${fin.startsWith('<i') ? ` role="switch" aria-checked="${memo[id]}"` : ''}><span class="icone" style="background:${teinte}">${trait(icone)}</span><span class="texte">${texte}</span>${fin}</${balise}>`, CHEVRON = '<b class="chevron"></b>', INTER = '<i class="inter"></i>';
function page(titre, html, retour) { const v = $('voile'); Argent.banniere(false); v.className = 'page'; v.innerHTML = `<header><button class="retour" aria-label="${T('retour')}">${trait('fleche')}</button><h2>${titre}</h2></header><div class="contenu">${html}</div>`; v.hidden = false; v.scrollTop = 0; v.querySelector('.retour').onclick = () => { S.bouton(); retour(); }; }
/** Partage l'adresse du jeu, ou la copie si le téléphone ne sait pas partager. */
async function envoyerLien(suite = '', text = '') {
  const app = globalThis.Capacitor?.isNativePlatform?.(), url = (app ? Reglages.SITE : location.origin + location.pathname) + suite, o = { title: NOM, text, url }, natif = app && globalThis.Capacitor.Plugins?.Share;
  try { if (natif) await natif.share(o); else if (navigator.share) await navigator.share(o); else { await navigator.clipboard.writeText(url); return 'copie'; } } catch { /* fermé par le joueur */ }
}
function reglages(retour) {
  page(T('parametres'), `<h3>${T('jeu')}</h3><section>${ligne('son', 'son', '#23a9ea', T('son'), INTER)}${ligne('musique', 'musique', '#9b59e8', T('musique'), INTER)}${ligne('vibre', 'vibre', '#ff5f9e', T('vibrations'), INTER)}${SERVEUR ? ligne('chat', 'chat', '#17b8a6', T('chat'), INTER) : ''}</section>
    <h3>${T('langue')}</h3><section class="langues">${Object.entries(Textes.codes).map(([c, n]) => `<button data-l="${c}" aria-pressed="${c === Textes.code()}">${n}</button>`).join('')}</section>
    <h3>${T('aide')}</h3><section>${ligne('comment', 'aide', '#ff9f1c', T('comment'), CHEVRON)}${ligne('partager', 'partager', '#2dbd73', T('partager'), CHEVRON)}</section>
    <h3>${T('partie')}</h3><section>${ligne('couronnes', 'couronne', '#ffb800', T('stats'), `<b>${memo.couronnes}</b>`, 'div')}${ligne('ecrases', 'crane', '#7a6ff0', T('statsE'), `<b>${memo.ecrases}</b>`, 'div')}${ligne('effacer', 'effacer', '#ee3b45', T('effacer'))}</section><p class="version">${NOM} · ${T('version')} ${VERSION}</p>`, retour);
  for (const c of ['son', 'musique', 'vibre', 'chat']) if ($('r-' + c)) $('r-' + c).onclick = () => { memo[c] = !memo[c]; Son.regler(memo.son, memo.musique); Son.ouvrir(); garder(); $('r-' + c).setAttribute('aria-checked', memo[c]); S.bouton(); if (c === 'vibre') vibre(60); if (c === 'chat') $('jeu').classList.toggle('ligne-on', memo.chat && net?.etat === 'jeu'); };
  document.querySelectorAll('.langues button').forEach((b) => { b.onclick = () => { memo.langue = Textes.choisir(b.dataset.l); garder(); $('tourne').innerHTML = T('debout'); S.bouton(); reglages(retour); }; });
  $('r-comment').onclick = () => { S.bouton(); comment(() => reglages(retour)); };
  $('r-partager').onclick = async () => { if (await envoyerLien() === 'copie' && $('r-partager')) $('r-partager').querySelector('.texte').textContent = T('copie'); };
  let sur = false; $('r-effacer').onclick = () => { const x = $('r-effacer').querySelector('.texte'); if (!sur) { sur = true; x.textContent = T('sur'); return; } Object.assign(memo, { couronnes: 0, serie: 0, ecrases: 0, de: 'sucre', ...(memo.paye ? {} : { pieces: 0, achetes: [] }) }); garder(); reglages(retour); $('r-effacer').querySelector('.texte').textContent = T('efface'); };
}
function comment(retour) { const dessins = [vueDe('sucre'), '<span class="vuede un"><img src="img/de.webp" alt=""><i></i></span>', `<img src="${image(1, 4)}" alt="">`, '<img src="img/etoile.webp" alt="">', '<img src="img/tremplin.webp" alt="">', '<img src="img/bouee.webp" alt="">']; page(T('comment'), `<section class="regles">${T('regles').map(([a, b], i) => `<div><span class="dessin">${dessins[i]}</span><span><b>${a}</b>${b}</span></div>`).join('')}</section>`, retour); }
const jour = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
/** Cadeau du jour : le montant est connu d'avance et ne redescend pas si on manque un jour. */
function prendreCadeau(retour) {
  if (memo.cadeau === jour()) return; const n = CADEAUX[memo.rang % CADEAUX.length]; memo.pieces += n; memo.rang++; memo.cadeau = jour(); garder(); Son.ouvrir(); S.gagne(); vibre(60); fx.fete($('jeu').clientWidth, $('jeu').clientHeight);
  ecran(`<h1>+${n}</h1><div class="heros"><img src="img/coffre.webp" alt=""></div><p>${T('demain', CADEAUX[memo.rang % CADEAUX.length])}</p>`, T('merci'), retour, 'fin');
}
/** Boutique : dés à couronnes, dés à pièces, cadeau, vidéos et achats de l'application. */
function mesDes(haut = 0) {
  const reste = VIDEOS - (memo.videos.startsWith(jour() + ' ') ? +memo.videos.split(' ')[1] : 0), libre = memo.cadeau !== jour(), prix = (t) => `<b class="prixs">${t}</b>`, carte = (d) => { const o = ouvert(d); return `<button data-d="${d}" aria-pressed="${d === memo.de}" ${o || d in VENTE ? '' : 'disabled'}>${vueDe(d)}<b>${T('des')[d]}</b><small>${o ? T(d === memo.de ? 'choisi' : 'choisir') : `<img src="img/${d in VENTE ? 'piece' : 'couronne'}.webp" alt="">${VENTE[d] ?? DES[d]}`}</small></button>`; };
  const gratuit = ligne('cadeau', 'cadeau', '#ff5f9e', T(libre ? 'cadeau' : 'demainCourt'), prix('+' + CADEAUX[memo.rang % CADEAUX.length])) + (Argent.video() && reste > 0 ? ligne('video', 'video', '#ff9f1c', T('videoPub'), prix('+' + VIDEO)) : '');
  const vente = !Argent.achats() ? '' : `<h3>${T('acheter')}</h3><section>${Argent.sansPub() ? '' : Argent.prix('sansPub') ? ligne('sansPub', 'sanspub', '#9b59e8', T('sansPub'), prix(Argent.prix('sansPub'))) : ''}${['pieces1', 'pieces2'].filter((q) => Argent.prix(q)).map((q) => ligne(q, 'piece', '#ffb800', T('nPieces', Reglages.PIECES[q]), prix(Argent.prix(q)))).join('')}${ligne('restaurer', 'restaurer', '#23a9ea', T('restaurer'), CHEVRON)}</section>${Argent.essai ? `<p class="version">${T('essaiAchat')}</p>` : ''}`;
  page(T('boutique'), `<h3>${T('desPieces')}</h3><div id="desp">${Object.keys(VENTE).map(carte).join('')}</div><h3>${T('gratuit')}</h3><section>${gratuit}</section><h3>${T('desCouronnes')}</h3><div id="des">${Object.keys(DES).map(carte).join('')}</div><p class="note">${T('aideDes')}</p>${vente}`, accueil);
  const v = $('voile'); v.scrollTop = haut; v.querySelector('header').insertAdjacentHTML('beforeend', `<span class="bourse"><img src="img/piece.webp" alt="">${memo.pieces}</span>`); const ici = () => mesDes(v.scrollTop);
  document.querySelectorAll('#des button, #desp button').forEach((b) => { b.onclick = () => { const d = b.dataset.d, c = VENTE[d]; if (!ouvert(d)) { if (memo.pieces < c) { S.rate(); b.querySelector('small').textContent = T('manque', c - memo.pieces); b.classList.remove('non'); void b.offsetWidth; b.classList.add('non'); return; } memo.pieces -= c; memo.achetes.push(d); S.gagne(); vibre(60); } else S.pas(3); memo.de = d; garder(); ici(); }; });
  $('r-cadeau').disabled = !libre; $('r-cadeau').onclick = () => prendreCadeau(mesDes); if ($('r-video')) $('r-video').onclick = async () => { $('r-video').disabled = true; const k = partie; if (await Argent.voir()) { memo.pieces += VIDEO; memo.videos = `${jour()} ${VIDEOS - reste + 1}`; garder(); S.garde(); } if (k === partie) ici(); };
  for (const q of ['sansPub', 'pieces1', 'pieces2']) if ($('r-' + q)) $('r-' + q).onclick = async () => { $('r-' + q).disabled = true; const k = partie; if (await Argent.acheter(q)) { if (Reglages.PIECES[q]) { memo.pieces += Reglages.PIECES[q]; memo.paye = true; garder(); } S.gagne(); } if (k === partie) ici(); }; if ($('r-restaurer')) $('r-restaurer').onclick = async () => { const ok = await Argent.restaurer(), x = $('r-restaurer'); if (x) x.querySelector('.texte').textContent = T(ok ? 'restaure' : 'rienRestaurer'); };
}
// Choix du mode et des joueurs. Toucher un monstre change qui le joue.
const ROLES = ['moi', 'ordi', 'absent'];
function choix() {
  quitterLigne(); partie++; const present = memo.roles.filter((r) => r !== 'absent').length, joueurs = memo.roles.filter((r) => r === 'moi').length, manque = !joueurs ? T('faut1') : present < 2 ? T('faut2') : memo.mode === 'duo' && present < 4 ? T('faut4') : '';
  ecran(`<h2>${T('qui')}</h2><div id="qui">${J.map((j, i) => `<button class="${memo.roles[i]}" style="--c:${j.c}"><img src="${image(i, memo.roles[i] === 'absent' ? 3 : 1)}" alt=""><b>${memo.roles[i] === 'moi' && joueurs === 1 ? T('toi') : T('roles')[memo.roles[i]]}</b></button>`).join('')}</div><h2>${T('quelMode')}</h2><div id="modes">${MODES.map((m) => `<button data-m="${m}" aria-pressed="${m === memo.mode}"><img src="img/mode_${m}.webp" alt=""><b>${T('modes')[m][0]}</b><small>${T('modes')[m][1]}</small></button>`).join('')}</div><p class="note">${manque || (T(joueurs > 1 ? 'passez' : 'amis'))}</p>`, T('parti'), () => { premier = Math.max(0, memo.roles.indexOf('moi')); neuve(); }, 'choix');
  $('jouer').disabled = !!manque; revenir(accueil); [...$('qui').children].forEach((b, i) => { b.onclick = () => { memo.roles[i] = ROLES[(ROLES.indexOf(memo.roles[i]) + 1) % 3]; S.pas(i); garder(); choix(); }; }); [...$('modes').children].forEach((b) => { b.onclick = () => { memo.mode = b.dataset.m; S.pas(3); garder(); choix(); }; });
}
/** Met un état de partie à l'écran. */
function poser(q, duree) {
  partie++; enPause = false; turbo = 1; tete = {}; fx.vider(); fermerChat(); Argent.banniere(false); $('voile').hidden = true; pions.forEach((e) => e.classList.remove('vole', 'bond', 'saute', 'coule')); $('jeu').classList.remove('choc'); $('de').classList.remove('roule', 'rate');
  p = q; temps = duree; coulent = []; laveVue = p.lave; couler(laveVue ?? 0); occupe = true; face(6);
}
function neuve() {
  quitterLigne(); poser(E.creer(memo.mode, [0, 1, 2, 3].filter((i) => memo.roles[i] !== 'absent'), premier), E.MODES[memo.mode].duree || 0); premier = (premier + 1) % 4;
  lecon = !memo.appris && seul() && p.mode === 'classique' && p.tour === 0 && p.actifs.includes(1); des = lecon ? [3, 4] : []; if (lecon) p.pos[1] = 7; placer(); voir(); suite();
}
const pause = () => { if (fini()) return; enPause = !net; ecran(net ? `<h1>${T('menu')}</h1><p>${T('continueSans')}</p>` : `<h1>${T('pause')}</h1>`, T('reprendre'), () => { enPause = false; $('voile').hidden = true; voir(); if (!net && !occupe && !p.total) suite(); }, 'fin'); second(T('parametres'), () => reglages(pause)); second(T('quitter'), accueil); };
$('pause').onclick = () => { S.bouton(); pause(); };
const jouerDe = async () => { if (occupe || !humain(p.tour) || fini()) return; if (net) return coupLigne('lancer'); const k = partie; await lancer(); if (k === partie) suite(); }, jouerStop = async () => { if (occupe || !humain(p.tour) || !p.total) return; if (net) return coupLigne('stop'); const k = partie; await arreter(); if (lecon) { lecon = false; memo.appris = true; garder(); } if (k === partie) suite(); };
$('de').onclick = () => { Son.ouvrir(); jouerDe(); }; $('stop').onclick = () => { Son.ouvrir(); jouerStop(); };
// Toucher l'écran pendant le tour des ordinateurs les fait jouer trois fois plus vite, jusqu'au prochain joueur.
$('jeu').addEventListener('pointerdown', (e) => { if (!net && !humain(p.tour) && !fini() && $('voile').hidden && !e.target.closest('#pause')) turbo = 3; });
// Chrono de la Chasse : arrêté pendant la pause ; qui hésite 6 secondes joue d'office, pour qu'on ne puisse pas laisser filer le temps.
setInterval(() => {
  if (p.mode !== 'chasse' || fini() || (net ? net.etat !== 'jeu' : !$('voile').hidden || document.hidden)) return; temps = Math.max(0, temps - 0.2 * vitesse); dit(); if (net) return;
  if (!occupe && humain(p.tour)) { repos += 0.2 * vitesse; if (temps <= 0) { occupe = true; suite(); } else if (repos > 6) p.total ? jouerStop() : jouerDe(); }
}, 200);
// Bouton retour d'Android : page précédente, menu pendant une partie, sortie depuis l'accueil.
globalThis.Capacitor?.Plugins?.App?.addListener('backButton', () => { const v = $('voile'); if ($('fausse')) return; if (!$('chat').hidden) return fermerChat(); if (v.hidden) return $('pause').click(); if (v.className === 'accueil') return globalThis.Capacitor.Plugins.App.exitApp(); const b = v.querySelector('.retour') ?? [...v.querySelectorAll('.second')].at(-1) ?? $('jouer'); b?.click(); });
document.addEventListener('visibilitychange', () => (document.hidden ? Son.pauser() : Son.reprendre())); addEventListener('resize', () => { mesurer(); couler(laveVue ?? 0); placer(); });

const fx = Effets.creer(), toile = $('effets'), cx = toile.getContext('2d'); let avant = 0, propre = true;
function trame(t) { requestAnimationFrame(trame); fx.avancer(Math.min(0.05, (t - avant) / 1000 || 0)); avant = t; if (fx.vide() && propre) return; cx.clearRect(0, 0, toile.clientWidth, toile.clientHeight); fx.dessiner(cx); propre = fx.vide(); }
Son.regler(memo.son, memo.musique); $('tourne').innerHTML = T('debout'); face(6); mesurer(); placer(); couler(0); voir(); requestAnimationFrame(trame); accueil(); Argent.demarrer(() => { if ($('voile').className === 'accueil' && !$('voile').hidden) Argent.banniere(memo.appris); });
{ const c = /^[A-Za-z]{4}$/.exec(new URLSearchParams(location.search).get('salon') ?? ''); if (c && SERVEUR) connecter({ genre: 'rejoindre', code: c[0] }); }
if (['localhost', '127.0.0.1'].includes(location.hostname)) globalThis.__essai = { etat: () => ({ ...p, occupe, temps, libre: !occupe && humain(p.tour), lecon, laveVue, moi: net?.moi, ligne: net?.etat }), vite: (v) => { vitesse = v; }, mettre: (x) => { Object.assign(p, x); placer(); voir(); } };
