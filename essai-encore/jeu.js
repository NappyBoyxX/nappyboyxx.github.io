// Écran, gestes et animations. Les règles sont dans moteur.js, les particules dans effets.js.
const E = Encore, S = Son.sons, $ = (i) => document.getElementById(i), ABRI = (n) => E.ABRIS.includes(n); let vitesse = 1; const dors = (ms) => new Promise((k) => setTimeout(k, ms / vitesse));
const J = [{ nom: 'Toi', i: 'bleu', c: '#2467ea' }, { nom: 'Gégé', i: 'rouge', c: '#ee2f36', a: 6 }, { nom: 'Mimi', i: 'jaune', c: '#ffc61c', a: 9 }, { nom: 'Toto', i: 'vert', c: '#2dbd73', a: 14 }];
const CLE = 'encore', memo = { son: true, couronnes: 0, serie: 0, ...(() => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return {}; } })() }, garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch { /* navigation privée */ } };
const image = (j, e = 1) => `img/${J[j].i}${e}.webp`, vibre = (x) => { try { navigator.vibrate?.(x); } catch { /* absent */ } };
let p = E.creer(), occupe = true, partie = 0, premier = 0, tete = {}; // tete : expression imposée pour un moment

// --- plateau : un chemin qui serpente du bas vers le haut, cases posées à distance égale
const RANGS = 6, COULEURS = ['rose', 'jaune', 'bleue', 'violette'], plateau = $('plateau');
plateau.innerHTML = '<svg id="route"><path/><path/><path/></svg><img class="deco" src="img/nuage.webp" alt=""><img class="deco" src="img/sucette.webp" alt=""><img class="deco" src="img/nuage.webp" alt=""><img id="podium" src="img/podium.webp" alt="">' + Array.from({ length: E.CASES }, (_, i) => `<div class="case" style="background-image:url(img/case_${COULEURS[i % 4]}.webp)">${E.ABRIS.includes(i + 1) ? '<img src="img/etoile.webp" alt="Abri">' : E.TREMPLINS.includes(i + 1) ? '<img class="tremplin" src="img/tremplin.webp" alt="Tremplin">' : ''}</div>`).join('') + '<img id="couronne" src="img/couronne.webp" alt="Arrivée">' + J.map((j, i) => `<div class="pion" data-e="1"><div class="corps">${[1, 2, 3, 4].map((e) => `<img class="e${e}" src="${image(i, e)}" alt="">`).join('')}</div></div>`).join('');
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
  const trace = 'M' + pts.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L'); [...$('route').children].forEach((e, i) => { e.setAttribute('d', trace); e.setAttribute('stroke-width', c * [1.24, 1.1, 0.94][i]); });
  cases.forEach((e, i) => boite(e, ou[i][0] - c / 2, ou[i][1] - h / 2, c, h, Math.round(ou[i][1])));
  const [X, Y] = ou.at(-1); boite($('podium'), X - c * 0.95, Y - c * 0.55, c * 1.9, c * 1.35, Math.round(Y)); boite($('couronne'), X - c * 0.72, Y - c * 1.35, c * 1.44, c * 1.3, Math.round(Y) + 1);
  [[0.62, 0.5, 0.16], [0.08, 2.5, 0.13], [0.36, 4.5, 0.15]].forEach(([x, rang, l], i) => boite(decos[i], L * x, bas - rang * R - L * l * 0.36, L * l, L * l * 0.72, 1));
  const toile = $('effets'), k = Math.min(2, devicePixelRatio || 1); toile.width = toile.clientWidth * k; toile.height = toile.clientHeight * k; toile.getContext('2d').setTransform(k, 0, 0, k, 0, 0);
}
/** Milieu des pieds d'un pion. */
const pied = (n, i) => (n ? [M.ou[n - 1][0], M.ou[n - 1][1] + M.c * 0.2] : [M.L * (0.14 + 0.24 * i), M.H - 2]);
const la = () => p.pos.map((x, i) => (i === p.tour ? E.ici(p) : x));
function placer(ou = la()) {
  pions.forEach((e, i) => { const memes = ou.map((_, k) => k).filter((k) => ou[k] && ou[k] === ou[i]), d = memes.length > 1 ? (memes.indexOf(i) - (memes.length - 1) / 2) * 0.5 : 0, [x, y] = pied(ou[i], i), t = M.t * (memes.length > 1 ? 0.86 : 1); boite(e, x + d * M.c - t / 2, y - t, t, t, Math.round(y) + 12 + (i === p.tour ? 1 : 0)); });
}
const milieu = (i) => { const a = pions[i].getBoundingClientRect(), b = $('jeu').getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height * 0.6, a.width]; };
$('de').firstChild.innerHTML = '<i></i>'.repeat(9); const POINTS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }, face = (d) => [...$('de').firstChild.children].forEach((e, i) => e.classList.toggle('on', POINTS[d].includes(i)));
const dit = (h) => { $('mot').innerHTML = `<span>${h}</span>`; };
const icone = () => `<svg viewBox="0 0 24 24" fill="none" stroke="#a02a78" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="#a02a78"/>${memo.son ? '<path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>'}</svg>`;
$('haut').innerHTML = J.map((j, i) => `<div class="joueur ${i === 2 ? 'clair' : ''}" style="--c:${j.c}"><img src="${image(i)}" alt=""><span>${j.nom}</span></div>`).join('') + '<button class="rond" id="son" aria-label="Son"></button>'; $('son').innerHTML = icone();
$('son').onclick = () => { memo.son = !memo.son; Son.regler(memo.son); Son.ouvrir(); garder(); $('son').innerHTML = icone(); };

function voir() {
  const joue = p.gagnant < 0, moi = p.tour === 0 && joue, libre = moi && !occupe, c = E.cibles(p);
  pions.forEach((e, i) => { e.classList.toggle('actif', i === p.tour && joue); e.dataset.e = tete[i] || (c.includes(i) ? 3 : 1); }); [...document.querySelectorAll('.joueur')].forEach((e, i) => e.classList.toggle('actif', i === p.tour && joue)); cases.forEach((e, i) => e.classList.toggle('cible', c.some((k) => p.pos[k] === i + 1)));
  $('de').style.setProperty('--c', J[p.tour].c); $('de').disabled = !libre; $('de').classList.toggle('appel', libre && !p.total); $('stop').disabled = !(libre && p.total); $('stop').classList.toggle('rouge', moi && c.length > 0);
  $('stop').innerHTML = !moi ? `<small>${J[p.tour].nom} joue</small>` : !p.total ? '<small>Touche le dé</small>' : c.length ? `STOP<small>${c.length > 1 ? `j’en écrase ${c.length} !` : `j’écrase ${J[c[0]].nom} !`}</small>` : `STOP<small>${E.arrivee(p) > E.ici(p) ? `je rebondis de ${E.BOND} !` : ABRI(E.ici(p)) ? 'à l’abri sur l’étoile' : `je garde +${p.total}`}</small>`;
}
async function lancer() {
  const moi = p.tour, d = 1 + Math.floor(Math.random() * 6), de = $('de'); occupe = true; voir(); de.classList.remove('roule', 'appel'); void de.offsetWidth; de.classList.add('roule'); S.de(); await dors(moi ? 110 : 170); face(d); await dors(moi ? 130 : 170); de.classList.remove('roule');
  const avant = E.ici(p), r = E.lancer(p, d);
  if (r.type === 'perdu') {
    const b = $('jeu').getBoundingClientRect(), q = de.getBoundingClientRect(); fx.rate(q.left - b.left + q.width / 2, q.top - b.top + q.height / 2, q.width); de.classList.add('rate'); S.rate(); if (!moi) vibre([60, 40, 60]); tete = { [moi]: 4 }; voir();
    dit(r.perdu ? `Un 1 ! ${moi ? J[moi].nom + ' perd' : 'Tu perds'} ${r.perdu} cases` : 'Un 1 ! Tour perdu'); placer(p.pos); await dors(moi ? 500 : 800); de.classList.remove('rate'); tete = {}; return;
  }
  const but = p.gagnant >= 0 ? E.CASES : E.ici(p);
  for (let x = avant + 1; x <= but; x++) { const ou = [...p.pos]; ou[moi] = x; const e = pions[moi]; e.classList.remove('saute'); void e.offsetWidth; e.classList.add('saute'); placer(ou); S.pas(x - avant); await dors(moi ? 65 : 110); const [a, y, t] = pied(x, moi), b = plateau.offsetTop; fx.pas(a + plateau.offsetLeft, y + b, M.c * 0.6); }
  pions[moi].classList.remove('saute');
}
async function arreter() {
  const moi = p.tour, ou = p.pos.map((_, i) => milieu(i)), anciens = [...p.pos]; occupe = true; const r = E.arreter(p); if (!r) return;
  if (r.rebond) { anciens[moi] = p.pos[moi]; pions[moi].classList.add('bond'); S.bond(); const t = cases[r.avant - 1].firstChild; t.classList.add('presse'); placer(anciens); await dors(480); pions[moi].classList.remove('bond'); t.classList.remove('presse'); } if (!r.ecrases.length) { S.garde(); placer(p.pos); return dors(moi ? 130 : 220); }
  tete = { [moi]: 2 }; r.ecrases.forEach((i) => { tete[i] = 4; fx.boum(...ou[i], J[i].c); pions[i].classList.add('vole'); S.cri(i); }); p.pos.forEach((_, i) => { if (!tete[i]) tete[i] = 2; });
  S.boum(); S.rire(moi); vibre(120); voir(); placer(p.pos); $('jeu').classList.add('choc');
  dit(r.ecrases.includes(0) ? `${J[moi].nom} t’a écrasé ! Venge-toi !` : `BOUM ! ${J[r.ecrases[0]].nom} repart au départ<br>${moi ? J[moi].nom + ' rejoue' : 'Tu rejoues !'}`); await dors(r.ecrases.includes(0) || !moi ? 1000 : 750); $('jeu').classList.remove('choc'); pions.forEach((e) => e.classList.remove('vole')); tete = {};
}
async function suite(k = partie) {
  while (k === partie) {
    if (p.gagnant >= 0) return fin(k);
    if (p.tour === 0) { occupe = false; voir(); if (!p.total) dit('Double un pion + STOP = écrasé !<br>Mais un 1, et tu perds ton tour'); return; }
    if (!p.total && !p.lancers) dit(`${J[p.tour].nom} joue`); voir(); await dors(p.total ? 90 : 200); if (k !== partie) return; await (E.veutArreter(p, J[p.tour].a) ? arreter() : lancer());
  }
}
async function fin(k) {
  const g = p.gagnant; occupe = true; tete = Object.fromEntries(J.map((_, i) => [i, i === g ? 2 : 3])); if (g) memo.serie = 0; else { memo.couronnes++; memo.serie++; } garder(); voir(); dit(''); if (g) S.rate(); else S.gagne(); fx.fete($('jeu').clientWidth, $('jeu').clientHeight); vibre(g ? 80 : [60, 40, 60, 40, 160]); await dors(1300); if (k !== partie) return;
  ecran(`<h1>${g ? 'Aïe…' : 'Gagné !'}</h1><img class="heros" src="${image(g, 2)}" alt="${J[g].nom}"><p>${g ? `${J[g].nom} a pris la couronne.` : memo.serie > 1 ? `${memo.serie} victoires de suite !` : 'La couronne est à toi !'}</p>`, g ? 'Revanche' : 'Encore !', 'fin');
}
function ecran(html, bouton, classe = '') { const v = $('voile'); v.className = classe; v.innerHTML = html + `<button class="bonbon" id="jouer">${bouton}</button>`; v.hidden = false; $('jouer').onclick = () => { Son.ouvrir(); S.bouton(); v.hidden = true; neuve(); }; }
function neuve() { partie++; tete = {}; fx.vider(); p = E.creer(4, premier); premier = (premier + 1) % 4; occupe = true; face(6); placer(); voir(); suite(); }
$('de').onclick = async () => { Son.ouvrir(); if (occupe || p.tour || p.gagnant >= 0) return; await lancer(); suite(); };
$('stop').onclick = async () => { Son.ouvrir(); if (occupe || p.tour || !p.total) return; await arreter(); suite(); };
document.addEventListener('visibilitychange', () => (document.hidden ? Son.pauser() : Son.reprendre())); addEventListener('resize', () => { mesurer(); placer(); });

const fx = Effets.creer(), toile = $('effets'), cx = toile.getContext('2d'); let avant = 0, propre = true;
function trame(t) { requestAnimationFrame(trame); fx.avancer(Math.min(0.05, (t - avant) / 1000 || 0)); avant = t; if (fx.vide() && propre) return; cx.clearRect(0, 0, toile.clientWidth, toile.clientHeight); fx.dessiner(cx); propre = fx.vide(); }
Son.regler(memo.son); face(6); mesurer(); placer(); requestAnimationFrame(trame);
ecran(`<h1>Encore !</h1><div class="scene"><img class="prix" src="img/couronne.webp" alt=""><div class="bande">${[1, 0, 2, 3].map((i, k) => `<img src="${image(i, k % 2 ? 2 : 1)}" alt="">`).join('')}</div></div><p>${memo.couronnes ? `Tu as ${memo.couronnes} couronne${memo.couronnes > 1 ? 's' : ''}` : 'Écrase-les tous.<br>Prends la couronne !'}</p>`, 'Jouer');
if (['localhost', '127.0.0.1'].includes(location.hostname)) globalThis.__essai = { etat: () => ({ ...p, occupe }), vite: (v) => { vitesse = v; }, mettre: (x) => { Object.assign(p, x); placer(); voir(); } };
