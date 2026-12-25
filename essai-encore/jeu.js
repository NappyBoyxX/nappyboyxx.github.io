// Écran, gestes et animations. Les règles sont dans moteur.js, les particules dans effets.js.
const E = Encore, S = Son.sons, $ = (i) => document.getElementById(i), COL = 5, LIG = 8; let vitesse = 1; const dors = (ms) => new Promise((k) => setTimeout(k, ms / vitesse));
const J = [{ nom: 'Toi', i: 'bleu', c: '#2467ea' }, { nom: 'Gégé', i: 'rouge', c: '#ee2f36', a: 6 }, { nom: 'Mimi', i: 'jaune', c: '#ffc61c', a: 9 }, { nom: 'Toto', i: 'vert', c: '#2dbd73', a: 14 }];
const CLE = 'encore', memo = { son: true, couronnes: 0, serie: 0, ...(() => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return {}; } })() }, garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch { /* navigation privée */ } };
const image = (j, e = 1) => `img/${J[j].i}${e}.webp`, vibre = (x) => { try { navigator.vibrate?.(x); } catch { /* absent */ } };
let p = E.creer(), occupe = true, partie = 0, premier = 0, tete = {}; // tete : expression imposée pour un moment

// --- plateau : un serpent, du bas vers le haut
const COULEURS = ['rose', 'jaune', 'bleue', 'violette'], plateau = $('plateau'), lieu = (n) => { const k = n - 1, l = Math.floor(k / COL), c = l % 2 ? COL - 1 - (k % COL) : k % COL; return [c, LIG - 1 - l]; };
plateau.innerHTML = Array.from({ length: LIG - 1 }, () => '<div class="lien"></div>').join('') + Array.from({ length: E.CASES }, (_, i) => `<div class="case ${(i + 1) % COL ? (Math.floor(i / COL) % 2 ? 'gauche' : 'droite') : 'monte'}" style="background-image:url(img/case_${COULEURS[Math.floor(i / COL) % 4]}.webp)"></div>`).join('') + '<img id="couronne" src="img/couronne.webp" alt="Arrivée">' + J.map((j, i) => `<div class="pion" data-e="1"><div class="corps">${[1, 2, 3, 4].map((e) => `<img class="e${e}" src="${image(i, e)}" alt="">`).join('')}</div></div>`).join('');
const cases = [...plateau.querySelectorAll('.case')], liens = [...plateau.querySelectorAll('.lien')], pions = [...plateau.querySelectorAll('.pion')]; let M = {};
const boite = (e, x, y, l, h, z) => { Object.assign(e.style, { left: x + 'px', top: y + 'px', width: l + 'px', height: h + 'px', zIndex: z }); };
function mesurer() {
  const L = plateau.clientWidth, H = plateau.clientHeight, pas = H / (LIG + 1.02), s = Math.min(L / COL, pas * 1.32); M = { s, pas, x0: (L - s * COL) / 2, L }; const h = Math.min(s * 0.86, pas * 0.86);
  cases.forEach((e, i) => { const [c, l] = lieu(i + 1); boite(e, M.x0 + c * s + s * 0.03, l * pas + pas * 0.12, s * 0.94, h, l * 10 + 1); });
  liens.forEach((e, k) => { const [c, l] = lieu((k + 1) * COL); boite(e, M.x0 + c * s + s * 0.36, (l - 1) * pas + pas * 0.5, s * 0.28, pas * 0.9, 0); });
  const [c, l] = lieu(E.CASES); boite($('couronne'), M.x0 + c * s - s * 0.04, l * pas - s * 0.42, s * 1.08, s * 0.95, 3);
  const t = $('effets'), k = Math.min(2, devicePixelRatio || 1); t.width = t.clientWidth * k; t.height = t.clientHeight * k; t.getContext('2d').setTransform(k, 0, 0, k, 0, 0);
}
/** Milieu des pieds d'un pion : [x, y, ligne]. */
const pied = (n, i) => { if (!n) return [M.L * (0.14 + 0.24 * i), LIG * M.pas + M.pas * 0.86, LIG]; const [c, l] = lieu(n); return [M.x0 + (c + 0.5) * M.s, l * M.pas + M.pas * 0.62, l]; };
const la = () => p.pos.map((x, i) => (i === p.tour ? E.ici(p) : x));
function placer(ou = la()) {
  pions.forEach((e, i) => { const memes = ou.map((_, k) => k).filter((k) => ou[k] && ou[k] === ou[i]), d = memes.length > 1 ? (memes.indexOf(i) - (memes.length - 1) / 2) * 0.42 : 0, [x, y, l] = pied(ou[i], i), t = Math.min(M.s * 1.02, M.pas * 1.2) * (memes.length > 1 ? 0.86 : 1); boite(e, x + d * M.s - t / 2, y - t, t, t, l * 10 + 5 + (i === p.tour ? 1 : 0)); });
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
  $('stop').innerHTML = !moi ? `<small>${J[p.tour].nom} joue</small>` : !p.total ? '<small>Touche le dé</small>' : c.length ? `STOP<small>${c.length > 1 ? `j’en écrase ${c.length} !` : `j’écrase ${J[c[0]].nom} !`}</small>` : `STOP<small>je garde +${p.total}</small>`;
}
async function lancer() {
  const moi = p.tour, d = 1 + Math.floor(Math.random() * 6), de = $('de'); occupe = true; voir(); de.classList.remove('roule', 'appel'); void de.offsetWidth; de.classList.add('roule'); S.de(); await dors(170); face(d); await dors(180); de.classList.remove('roule');
  const avant = E.ici(p), r = E.lancer(p, d);
  if (r.type === 'perdu') {
    const b = $('jeu').getBoundingClientRect(), q = de.getBoundingClientRect(); fx.rate(q.left - b.left + q.width / 2, q.top - b.top + q.height / 2, q.width); de.classList.add('rate'); S.rate(); if (!moi) vibre([60, 40, 60]); tete = { [moi]: 4 }; voir();
    dit(r.perdu ? `Un 1 ! ${moi ? J[moi].nom + ' perd' : 'Tu perds'} ${r.perdu} cases` : 'Un 1 ! Tour perdu'); placer(p.pos); await dors(850); de.classList.remove('rate'); tete = {}; return;
  }
  const but = p.gagnant >= 0 ? E.CASES : E.ici(p);
  for (let x = avant + 1; x <= but; x++) { const ou = [...p.pos]; ou[moi] = x; const e = pions[moi]; e.classList.remove('saute'); void e.offsetWidth; e.classList.add('saute'); placer(ou); S.pas(x - avant); await dors(125); const [a, y, t] = pied(x, moi), b = plateau.offsetTop; fx.pas(a + plateau.offsetLeft, y + b, M.s * 0.5); }
  pions[moi].classList.remove('saute');
}
async function arreter() {
  const moi = p.tour, ou = p.pos.map((_, i) => milieu(i)); occupe = true; const r = E.arreter(p); if (!r) return; if (!r.ecrases.length) { S.garde(); placer(p.pos); return dors(260); }
  tete = { [moi]: 2 }; r.ecrases.forEach((i) => { tete[i] = 4; fx.boum(...ou[i], J[i].c); pions[i].classList.add('vole'); S.cri(i); }); p.pos.forEach((_, i) => { if (!tete[i]) tete[i] = 2; });
  S.boum(); S.rire(moi); vibre(120); voir(); placer(p.pos); $('jeu').classList.add('choc');
  dit(r.ecrases.includes(0) ? `${J[moi].nom} t’a écrasé ! Venge-toi !` : `BOUM ! ${J[r.ecrases[0]].nom} repart au départ<br>${moi ? J[moi].nom + ' rejoue' : 'Tu rejoues !'}`); await dors(1050); $('jeu').classList.remove('choc'); pions.forEach((e) => e.classList.remove('vole')); tete = {};
}
async function suite(k = partie) {
  while (k === partie) {
    if (p.gagnant >= 0) return fin(k);
    if (p.tour === 0) { occupe = false; voir(); if (!p.total) dit('Double un pion + STOP = écrasé !<br>Mais un 1, et tu perds ton tour'); return; }
    if (!p.total && !p.lancers) dit(`${J[p.tour].nom} joue`); voir(); await dors(p.total ? 230 : 340); if (k !== partie) return; await (E.veutArreter(p, J[p.tour].a) ? arreter() : lancer());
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
