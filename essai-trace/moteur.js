// Règles, sans écran. Terrain vu d'en haut, LX sur LY. Camp 0 à gauche (le joueur), camp 1 à droite.
globalThis.Moteur = (() => {
  const LX = 1000, LY = 400, VIE = 1000, PLEIN = 10, DUREE = 150, NIVEAUX = 15, GEANT = 5, LONGMAX = 2200, DOS = 2, PAS = 14;
  const BASES = [{ x: 62, y: 200, r: 46 }, { x: LX - 62, y: 200, r: 46 }], TOUR = { portee: 165, degats: 7, delai: 0.8 };
  // Chaque terrain change la façon de tracer. Zones : f < 1 ralentit (sables mouvants), f > 1 accélère (glace).
  const TERRAINS = [
    { id: 'terrain', nom: 'La prairie', rocs: [{ x: 385, y: 118, r: 50, d: 'rocher' }, { x: 615, y: 282, r: 50, d: 'rocher' }, { x: 525, y: 100, r: 32, d: 'arbre' }, { x: 475, y: 300, r: 32, d: 'arbre' }], zones: [] },
    { id: 'desert', nom: 'Le désert', rocs: [{ x: 500, y: 200, r: 56, d: 'roc' }, { x: 305, y: 105, r: 32, d: 'cactus' }, { x: 695, y: 295, r: 32, d: 'cactus' }, { x: 345, y: 305, r: 40, d: 'roc' }, { x: 655, y: 95, r: 40, d: 'roc' }], zones: [{ x: 480, y: 80, rx: 105, ry: 42, f: 0.5, d: 'sable' }, { x: 520, y: 320, rx: 105, ry: 42, f: 0.5, d: 'sable' }] },
    { id: 'neige', nom: 'La neige', rocs: [{ x: 405, y: 200, r: 44, d: 'glacon' }, { x: 595, y: 200, r: 44, d: 'glacon' }, { x: 500, y: 75, r: 34, d: 'sapin' }, { x: 500, y: 325, r: 34, d: 'sapin' }], zones: [{ x: 325, y: 85, rx: 110, ry: 44, f: 1.7, d: 'glace' }, { x: 675, y: 85, rx: 110, ry: 44, f: 1.7, d: 'glace' }, { x: 325, y: 318, rx: 110, ry: 44, f: 1.7, d: 'glace' }, { x: 675, y: 318, rx: 110, ry: 44, f: 1.7, d: 'glace' }] },
    // La lave brûle tout ce qui marche dessus : on trace autour, ou on y pousse les autres.
    { id: 'volcan', nom: 'Le volcan', rocs: [{ x: 360, y: 118, r: 42, d: 'basalte' }, { x: 640, y: 282, r: 42, d: 'basalte' }, { x: 500, y: 335, r: 32, d: 'calcine' }, { x: 500, y: 70, r: 32, d: 'calcine' }], zones: [{ x: 500, y: 200, rx: 118, ry: 50, f: 0.85, d: 'lave', brule: true }, { x: 325, y: 322, rx: 88, ry: 38, f: 0.85, d: 'lave', brule: true }, { x: 675, y: 78, rx: 88, ry: 38, f: 0.85, d: 'lave', brule: true }] },
    // Les trampolines projettent les troupes plus loin sur leur trait, par-dessus les rochers.
    { id: 'espace', nom: 'La Lune', rocs: [{ x: 500, y: 200, r: 54, d: 'gruyere' }, { x: 310, y: 105, r: 32, d: 'fusee' }, { x: 690, y: 295, r: 32, d: 'fusee' }, { x: 345, y: 318, r: 40, d: 'gruyere' }, { x: 655, y: 82, r: 40, d: 'gruyere' }], zones: [{ x: 385, y: 205, rx: 50, ry: 27, f: 1, d: 'ressort', saute: true }, { x: 615, y: 195, rx: 50, ry: 27, f: 1, d: 'ressort', saute: true }, { x: 500, y: 72, rx: 50, ry: 27, f: 1, d: 'ressort', saute: true }, { x: 500, y: 328, rx: 50, ry: 27, f: 1, d: 'ressort', saute: true }] },
  ], REBOND = { pas: 20, dur: 0.75, repos: 1.6, zone: 48, degats: 12 };
  // Terrain de la partie en cours. Le serveur en fait tourner plusieurs : chaque entrée publique commence par poser(j).
  let ROCS = TERRAINS[0].rocs, ZONES = [], RYTHME = 1;
  const poser = (j) => { ROCS = j.terrain.rocs; ZONES = j.terrain.zones; RYTHME = j.rythme; };
  // Hasard rejouable : la même graine redonne toujours le même terrain.
  const graineur = (g) => () => { g = (g + 0x6d2b79f5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // Terrain fabriqué : même chose vu des deux bases, et toujours la place de passer entre deux obstacles et le long des bords.
  function fabriquer(graine, avecLune = true) {
    const h = graineur(graine * 7919 + 13), q0 = Math.floor(h() * 3), feu = graineur(graine * 31 + 7)() < 0.25, lune = avecLune && !feu && graineur(graine * 53 + 5)() < 0.3, T = TERRAINS[feu ? 3 : lune ? 4 : q0], gros = T.rocs[0].d, petit = T.rocs.find((q) => q.d !== gros).d, rocs = [], zones = [], voulu = 1 + Math.floor(h() * 3), va = (a) => rocs.every((q) => Math.hypot(q.x - a.x, q.y - a.y) > q.r + a.r + 38);
    if (h() < 0.4) rocs.push({ x: 500, y: 200, r: 40 + Math.round(h() * 16), d: gros });
    for (let k = 0, n = 0; k < 60 && n < voulu; k++) { const g = h() < 0.5, q = g ? 38 + Math.round(h() * 14) : 30 + Math.round(h() * 4), a = { x: Math.round(270 + h() * 230), y: Math.round(q + 54 + h() * (LY - 108 - 2 * q)), r: q, d: g ? gros : petit }, b = { ...a, x: LX - a.x, y: LY - a.y }; if (va(a) && va(b) && Math.hypot(a.x - b.x, a.y - b.y) > 2 * q + 38) { rocs.push(a, b); n++; } }
    for (let k = 0, n = 0, m = Math.max(feu || lune ? 1 : 0, Math.floor(h() * 3)); k < (feu || lune ? 90 : 40) && n < m; k++) { const lent = T.id === 'desert' || (T.id === 'terrain' && h() < 0.5), z = { x: Math.round(290 + h() * 200), y: Math.round(75 + h() * 250), rx: 80 + Math.round(h() * 35), ry: 36 + Math.round(h() * 12), ...(feu ? { f: 0.85, d: 'lave', brule: true } : { f: lent ? 0.5 : 1.7, d: lent ? 'sable' : 'glace' }) }; if (lune) Object.assign(z, { rx: 50, ry: 27, f: 1, d: 'ressort', saute: true }); const large = feu ? 34 : lune ? 16 : 0, loin = (q) => ((q.x - z.x) / (z.rx + q.r * 0.8 + large)) ** 2 + ((q.y - z.y) / (z.ry + q.r * 0.8 + large)) ** 2 > 1, seul = (q) => ((q.x - z.x) / (z.rx + q.rx + large)) ** 2 + ((q.y - z.y) / (z.ry + q.ry + large)) ** 2 > 1, w = { ...z, x: LX - z.x, y: LY - z.y }; if (rocs.every(loin) && zones.every(seul) && seul(w)) { zones.push(z, w); n++; } }
    // Un volcan sans lave n'en est pas un : à défaut de place, une mare au milieu chasse les rochers gênants.
    if (feu && !zones.length) { const z = { x: 500, y: 200, rx: 112, ry: 48, f: 0.85, d: 'lave', brule: true }; return { id: T.id, nom: T.nom, rocs: rocs.filter((q) => ((q.x - z.x) / (z.rx + q.r + 28)) ** 2 + ((q.y - z.y) / (z.ry + q.r + 28)) ** 2 > 1), zones: [z] }; }
    if (lune && !zones.length) { const l = [[235, 120], [765, 280]].map(([x, y]) => ({ x, y, rx: 50, ry: 27, f: 1, d: 'ressort', saute: true })); return { id: T.id, nom: T.nom, rocs: rocs.filter((q) => l.every((z) => Math.hypot(q.x - z.x, q.y - z.y) > q.r + 66)), zones: l }; }
    return { id: T.id, nom: T.nom, rocs, zones };
  }
  // Règles spéciales : une seule par niveau.
  const REGLES = { cafe: { rythme: 1.55 }, or: {}, vaches: {}, sieste: {}, mines: {}, poules: {}, geants: {}, boss: {}, minus: { rythme: 1.2 }, greve: {}, buffet: {}, canards: {} }, NEUVES = { greve: 21, buffet: 26, canards: 31 }, FIXES = { 4: 'or', 7: 'vaches', 9: 'cafe', 12: 'sieste', 14: 'mines', 21: 'greve', 26: 'buffet', 31: 'canards' };
  const regleDe = (n) => FIXES[n] ?? (n <= NIVEAUX ? null : n % 10 === 0 ? 'boss' : n % GEANT === 0 ? 'geants' : tirer(n * 31, n));
  const COMMUNES = Object.keys(REGLES).filter((k) => k !== 'geants' && k !== 'boss'), tirer = (g, n) => { const l = COMMUNES.filter((k) => (NEUVES[k] ?? 0) <= n); return l[Math.floor(graineur(g)() * l.length)]; };
  // À partir du niveau 32, une deuxième règle s'ajoute un niveau sur trois, puis un sur deux après 60.
  const autreRegle = (n) => { if (n < 32 || n % (n < 60 ? 3 : 2)) return null; for (let k = 1; ; k++) { const a = tirer(n * 57 + k, n); if (a !== regleDe(n)) return a; } };
  const TROUPES = {
    tank: { nom: 'Costaud', prix: 3, nb: 1, vie: 115, degats: 14, delai: 0.8, siege: 0.6, vitesse: 56, portee: 44, vue: 85, h: 66 },
    canon: { nom: 'Canon', prix: 5, nb: 1, vie: 85, degats: 26, delai: 1.8, vitesse: 40, portee: 165, vue: 170, zone: 34, siege: 0.45, h: 72 },
    poule: { nom: 'Poules', prix: 3, nb: 3, vie: 32, degats: 8.5, delai: 0.6, vitesse: 122, portee: 34, vue: 95, fonce: true, h: 40 },
    // Prend de l'élan en ligne droite : le premier choc cogne selon l'élan et repousse.
    belier: { nom: 'Bélier', prix: 4, nb: 1, vie: 115, degats: 13, delai: 0.9, vitesse: 54, portee: 42, vue: 85, charge: 85, h: 62, ouvre: 2 },
    // Passe sous terre, rochers compris, sur le début du trait, puis surgit.
    taupe: { nom: 'Taupe', prix: 4, nb: 1, vie: 95, degats: 17, delai: 0.75, vitesse: 74, portee: 42, vue: 90, creuse: 520, surgit: 34, h: 62, ouvre: 4 },
    // Sème des mines le long du trait.
    raton: { nom: 'Raton', prix: 4, nb: 1, vie: 85, degats: 13, delai: 0.7, vitesse: 80, portee: 40, vue: 60, mines: 4, h: 64, ouvre: 6 },
    // Laisse de la bave sur tout son trait : l'ennemi y colle, les siens y glissent. Seulement en solo pour l'instant (voir DUELS).
    escargot: { nom: 'Escargot', prix: 4, nb: 1, vie: 135, degats: 13, delai: 0.9, vitesse: 58, portee: 42, vue: 85, bave: true, h: 66, ouvre: 17 },
    geant: { nom: 'Géant', prix: 0, nb: 1, vie: 460, degats: 24, delai: 1.2, vitesse: 30, portee: 58, vue: 100, h: 118, img: 'tank' },
  };
  // Un boss tous les 10 niveaux de l'infini : un géant avec son tour à lui, toutes les 10 secondes.
  const BOSS = [{ k: 'tank', chapeau: 'casserole', tour: 'seisme' }, { k: 'poule', chapeau: 'couronne', tour: 'ponte' }, { k: 'canon', chapeau: 'fete', tour: 'piano' }, { k: 'taupe', chapeau: 'afro', tour: 'berceuse' }, { k: 'raton', chapeau: 'sombrero', tour: 'mines' }, { k: 'belier', chapeau: 'viking', tour: 'cafe' }, { k: 'escargot', chapeau: 'cone', tour: 'bave' }], bossDe = (n) => (Math.floor(n / 10) + 5) % BOSS.length;
  const JOUABLES = Object.keys(TROUPES).filter((k) => k !== 'geant'), DUELS = JOUABLES.filter((k) => k !== 'escargot'), BAVE = { ecart: 22, zone: 27, duree: 14, colle: 0.45, glisse: 1.35 }, dispo = (n) => JOUABLES.filter((k) => (TROUPES[k].ouvre ?? 1) <= n), MINE = { ecart: 105, declenche: 27, zone: 50, degats: 44, duree: 45 };
  // Pouvoirs payés en énergie, avec un temps de recharge. Le canard suit le trait du doigt et passe par-dessus les rochers.
  const POUVOIRS = {
    cafe: { prix: 3, ouvre: 3, attente: 16, duree: 6 },
    piano: { prix: 5, ouvre: 5, attente: 12, zone: 76, degats: 150, base: 45, delai: 1.1, vise: true },
    berceuse: { prix: 4, ouvre: 8, attente: 16, zone: 115, duree: 3.6, delai: 0.35, vise: true },
    canard: { prix: 8, ouvre: 12, attente: 26, zone: 50, degats: 130, base: 90, vitesse: 250, trace: true },
  };
  // L'ovni aspire un groupe et le recrache devant sa propre base, sonné. Trop lourds : les géants retombent sur place. Solo seulement (SORTSDUEL).
  POUVOIRS.ovni = { prix: 6, ouvre: 24, attente: 24, zone: 70, delai: 0.8, vol: 2.1, reste: 3.6, degats: 45, vise: true };
  const SORTSDUEL = Object.keys(POUVOIRS).filter((k) => k !== 'ovni'), pouvoirs = (n) => Object.keys(POUVOIRS).filter((k) => POUVOIRS[k].ouvre <= n);
  // Une bourse par joueur : le premier du camp utilise celle du camp, son équipier (2 contre 2) celle de « amis ».
  const bourse = (j, n, par = 0) => (par ? j.camps[n].amis[par - 1] : j.camps[n]), bourses = (c) => [c, ...c.amis];
  const camp = () => ({ amis: [], par: 0, rech: {}, cafe: 0, vie: VIE, max: VIE, en: 5, attend: null, tour: 0, tues: 0, envois: 0, dos: 0 }), VIEDUO = 1600, VIECOOP = 1500, BOSSCOOP = 3;
  // Alliance (coop = étage, dès 1) : deux joueurs dans le camp 0, trois boss à la suite, pas de limite de temps mais l'ennemi s'énerve.
  const forceCoop = (j) => 0.72 + 0.028 * Math.min(20, j.coop - 1) + Math.max(0, j.t - 120) / 500, debit = (j, n) => (j.R('buffet') ? 2 : 1) * (j.duo || (j.coop && !n) ? 0.5 : 0.62) * (!n || j.duel ? 1 : j.coop ? forceCoop(j) : force(j) * (1 - 0.08 * (j.doux ?? 0)));
  const terrain = (niveau) => (niveau <= TERRAINS.length * 5 ? TERRAINS[Math.floor((niveau - 1) / 5)] : fabriquer(niveau));
  // Options : graine et regle (défi du jour), forces (améliorations du joueur, par troupe et « base »).
  const neuf = (niveau = 1, alea = Math.random, { graine, regle = regleDe(niveau), regle2 = graine ? null : autreRegle(niveau), forces = {}, carte, doux = 0, duel = false, duo = false, coop = 0, robots = [], survie = false } = {}) => {
    if (survie) { niveau = 3; regle = regle2 = null; doux = 0; carte ??= TERRAINS[Math.floor(alea() * TERRAINS.length)]; }
    const T = carte ?? (graine ? fabriquer(graine) : terrain(niveau)); ROCS = T.rocs; ZONES = T.zones; RYTHME = Math.min(1.7, (REGLES[regle]?.rythme ?? 1) * (REGLES[regle2]?.rythme ?? 1));
    const R = (k) => regle === k || regle2 === k, j = { niveau, regle, regle2, R, sorts: [], terrain: T, camps: [camp(), camp()], u: [], tirs: [], pieces: [], mines: [], bave: [], vaches: [], tv: 9, tc: 7, ts: 24, dodo: 0, tp: 3, tg: R('boss') ? 12 : R('geants') ? 20 : niveau <= NIVEAUX && niveau % GEANT === 0 ? 28 : Infinity, t: 0, id: 0, fin: null, ia: { t: 3 }, alea, rythme: RYTHME, duel: !coop && (duel || duo), duo, coop, robots, bossBattus: 0, survie: survie ? 1 : 0 }; if (survie) { j.tg = Infinity; j.camps[1].vie = j.camps[1].max = VIECHATEAU(1); }
    if (duo || coop) for (const c of coop ? [j.camps[0]] : j.camps) c.amis.push({ par: 1, en: 5, attend: null, rech: {}, envois: 0 });
    j.camps[0].forces = forces; j.camps[0].vie = j.camps[0].max = Math.round(VIE * (1 + 0.06 * (forces.base ?? 0))); if (duo) for (const c of j.camps) c.vie = c.max = VIEDUO; if (coop) { for (const c of j.camps) c.vie = c.max = VIECOOP; j.tg = 10; } j.doux = Math.min(DOUXMAX, doux); j.camps[1].puissance = puissance(niveau) * (1 - 0.07 * j.doux);
    if (R('mines')) for (let k = 0; k < 7; k++) { const p = libre({ x: 250 + alea() * 500, y: 50 + alea() * 310 }); j.mines.push({ id: ++j.id, camp: 2, ...p, t: 0 }); }
    return j;
  };
  // Une amélioration ajoute 6 % de vie et de dégâts. L'ennemi grandit aussi, moins vite que ce qu'un joueur régulier achète.
  // Sans plafond des deux côtés : l'ennemi finit toujours par rattraper, l'infini est de plus en plus dur.
  // Coup de main : après des défaites de suite sur un niveau, l'ennemi tape et récolte un peu moins.
  const VIECHATEAU = (k) => Math.min(1600, 500 + 100 * k), DOUXMAX = 5, puissance = (n) => 1 + Math.max(0, n - 14) * 0.0038, partChefs = (n) => borne((n - 11) * 0.004, 0, 0.4), muscle = (j, n, type) => (n ? j.camps[1].puissance ?? 1 : 1 + 0.06 * (j.camps[0].forces?.[type] ?? 0));
  const prixDe = (j, type) => (type === 'poule' && j.R('poules') ? 1 : TROUPES[type].prix);  const etoiles = (j) => { const v = j.camps[0].vie / j.camps[0].max; return v >= 0.7 ? 3 : v >= 0.35 ? 2 : 1; };
  const sol = (p) => ZONES.find((z) => ((p.x - z.x) / z.rx) ** 2 + ((p.y - z.y) / z.ry) ** 2 < 1)?.f ?? 1;
  const brule = (p) => ZONES.some((z) => z.brule && ((p.x - z.x) / z.rx) ** 2 + ((p.y - z.y) / z.ry) ** 2 < 0.9);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), borne = (v, a, b) => Math.max(a, Math.min(b, v));
  const bord = (p) => ({ x: borne(p.x, 16, LX - 16), y: borne(p.y, 26, LY - 12) });
  const libre = (p) => { let x = borne(p.x, 16, LX - 16), y = borne(p.y, 26, LY - 12); for (const r of ROCS) { const d = Math.hypot(x - r.x, y - r.y), m = r.r + 12; if (d < m) { const a = d > 0.01 ? Math.atan2(y - r.y, x - r.x) : 1.5; x = r.x + Math.cos(a) * m; y = r.y + Math.sin(a) * m; } } return { x: borne(x, 16, LX - 16), y: borne(y, 26, LY - 12) }; };
  // Un trait qui coupe un rocher en deux passe d'un bord à l'autre : on ajoute l'arc qui en fait le tour.
  function ajouter(l, p) {
    const a = l.at(-1); if (a && dist(a, p) > PAS * 2.2) { const r = ROCS.reduce((m, o) => (dist(o, a) + dist(o, p) < dist(m, a) + dist(m, p) ? o : m)), R = r.r + 13, u = Math.atan2(a.y - r.y, a.x - r.x), d = ecart(u, Math.atan2(p.y - r.y, p.x - r.x)), n = Math.ceil((Math.abs(d) * R) / PAS); for (let i = 1; i < n; i++) l.push(libre({ x: r.x + Math.cos(u + (d * i) / n) * R, y: r.y + Math.sin(u + (d * i) / n) * R })); }
    l.push(p);
  }
  // Trait du doigt -> points réguliers, hors des rochers (sauf les premiers « trou » : sous terre), longueur limitée.
  function chemin(depart, pts, trou = 0) { const l = []; let q = { x: depart.x, y: depart.y }, tot = 0; for (const p of pts) { for (let d = dist(q, p); d >= PAS && tot < LONGMAX; d = dist(q, p)) { q = { x: q.x + ((p.x - q.x) / d) * PAS, y: q.y + ((p.y - q.y) / d) * PAS }; if (tot < trou) l.push(bord(q)); else ajouter(l, libre(q)); tot += PAS; } } if (trou && l.length) l.push(libre(l.at(-1))); return l; }
  // L'ordi, lui, contourne la lave : chaque point du trait qui tombe dedans est repoussé au bord, toujours du même côté.
  function eviter(dep, pts) { const F = ZONES.filter((z) => z.brule); if (!F.length) return pts; const l = []; let q = dep; for (const p of pts) { const n = Math.max(1, Math.ceil(dist(q, p) / PAS)); for (let i = 1; i <= n; i++) l.push({ x: q.x + ((p.x - q.x) * i) / n, y: q.y + ((p.y - q.y) * i) / n }); q = p; } for (const z of F) { const X = z.rx + 24, Y = z.ry + 24, dans = l.filter((p) => ((p.x - z.x) / X) ** 2 + ((p.y - z.y) / Y) ** 2 < 1); if (!dans.length) continue; const m = dans.reduce((t, p) => t + p.y - z.y, 0) / dans.length, c = z.y - Y < 40 ? 1 : z.y + Y > LY - 25 ? -1 : m < 0 ? -1 : 1; for (const p of dans) { const u = (p.x - z.x) / X; p.y = z.y + c * Y * Math.sqrt(Math.max(0, 1 - u * u)); } } return l; }
  // Il aime les trampolines : un trait qui passe tout près d'un trampoline est tiré dessus.
  function attirer(dep, pts, n) { const l = [dep, ...pts]; for (const z of ZONES) if (z.saute) { let m = null, d = 75; for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], L = dist(a, b) || 1, q = borne(((z.x - a.x) * (b.x - a.x) + (z.y - a.y) * (b.y - a.y)) / (L * L), 0, 1), e = Math.hypot(a.x + (b.x - a.x) * q - z.x, a.y + (b.y - a.y) * q - z.y); if (e < d && (b.x - a.x) * (n ? -1 : 1) > 0) { d = e; m = i; } } if (m) l.splice(m, 0, { x: z.x, y: z.y }); } return l.slice(1); }
  // Le chemin qu'aurait ce trait, pour une troupe déjà partie (v) ou à envoyer.
  const prevoir = (type, v, pts, n = 0) => chemin(v?.vol ? { x: v.vol.x1, y: v.vol.y1 } : v ?? porte(n), pts, v ? (v.sous ? v.reste : 0) : TROUPES[type].creuse ?? 0);
  const longueur = (l) => l.length * PAS, porte = (n) => ({ x: BASES[n].x + (n ? -44 : 44), y: BASES[n].y + 14 });
  // Envoi : part tout de suite si l'énergie suffit, sinon l'ordre attend (un seul à la fois, le dernier donné).
  function envoyer(j, n, type, pts, par = 0) { poser(j); const c = bourse(j, n, par), l = prevoir(type, null, pts, n); if (j.fin || l.length < 4) return null; if (c.en < prixDe(j, type)) { c.attend = { type, l }; return 'attend'; } sortir(j, n, type, l, c); return 'part'; }
  function sortir(j, n, type, l, c = j.camps[n]) { const T = TROUPES[type], p = porte(n), g = ++j.id; c.en -= prixDe(j, type); const chef = n === 1 && type !== 'geant' && j.alea() < partChefs(j.niveau), m = muscle(j, n, type) * (chef ? 1.3 : 1), vie = T.vie * m * (chef ? 1.3 : 1); c.envois++; c.attend = null; for (let i = 0; i < T.nb; i++) { const e = T.nb > 1 ? [[0, 0], [-16, 15], [-16, -15]][i] : [0, 0]; j.u.push({ id: ++j.id, g, camp: n, par: c.par, type, x: p.x + e[0] * (n ? -1 : 1), y: p.y + e[1], ey: e[1], vie, max: vie, m, chef, dodo: 0, l, k: 0, dir: n ? Math.PI : 0, attente: 0, coup: 0, touche: 0, marche: 0, etat: 'marche', elan: 0, cap: n ? Math.PI : 0, sous: !!T.creuse, reste: T.creuse ?? 0, seme: 0, poses: 0 }); } j.trace = { camp: n, l, t: j.t }; }
  function devier(j, n, g, pts, par) { poser(j); const l = j.u.filter((v) => v.g === g && v.camp === n && (par === undefined || v.par === par)); if (j.fin || !l.length) return false; const q = prevoir(l[0].type, l[0], pts); if (q.length < 3) return false; for (const v of l) { v.l = q; v.k = 0; v.pres = Infinity; v.bloc = 0; v.ordre = 0.5; } return true; }
  const ecart = (a, b) => { let d = (b - a) % 6.283185; if (d > Math.PI) d -= 6.283185; if (d < -Math.PI) d += 6.283185; return d; };
  const tourner = (v, x, y, dt) => { const d = ecart(v.dir, Math.atan2(y - v.y, x - v.x)); v.dir += borne(d, -5 * dt, 5 * dt); return Math.abs(d); };
  // Une troupe endormie ne voit rien venir : c'est comme un coup dans le dos.
  // Dans le dos : le coup vient de derrière là où la victime regarde.
  const dansLeDos = (v, x, y) => Math.abs(ecart(v.dir, Math.atan2(y - v.y, x - v.x))) > 1.9;
  function blesser(j, v, d, x, y, ev) { if (v.mort || v.sous || v.enleve || v.vol) return; const dos = v.dodo > 0 || dansLeDos(v, x, y); if (dos) j.camps[1 - v.camp].dos++; v.vie -= d * (dos ? DOS : 1); v.touche = 0.14; ev.push({ e: 'touche', x: v.x, y: v.y, camp: v.camp, dos }); if (v.vie <= 0) { v.mort = true; j.camps[1 - v.camp].tues++; ev.push({ e: 'mort', x: v.x, y: v.y, camp: v.camp, type: v.type, dir: v.dir, boss: v.boss, par: v.par }); if (v.boss !== undefined) { j.boss = null; j.bossBattus = (j.bossBattus ?? 0) + 1; if (j.coop) j.tg = 6; for (let i = 0; i < 5; i++) j.pieces.push({ id: ++j.id, ...libre({ x: v.x + Math.cos(i * 1.26) * 45, y: v.y + Math.sin(i * 1.26) * 38 }) }); } } }
  const perdu = (j, n, ev) => { if (j.fin) return; j.fin = n ? 'gagne' : 'perdu'; ev.push({ e: j.fin }); };
  function base(j, n, d, ev) { const c = j.camps[n]; if (j.fin) return; c.vie = Math.max(0, c.vie - d); ev.push({ e: 'base', camp: n }); if (n && !c.vie && j.survie) { rebatir(j, ev); return; } if (!c.vie || (j.t >= DUREE && !j.coop && !j.survie)) perdu(j, n, ev); }
  // Survie : le château cassé est remplacé par un plus solide, ailleurs. Les ennemis s'enfuient, les nôtres volent jusque chez eux et repartent tout droit.
  function rebatir(j, ev) {
    const k = ++j.survie, [a, b] = j.camps, fuient = j.u.filter((v) => v.camp && !v.mort); j.niveau = 3 * k; b.vie = b.max = VIECHATEAU(k); b.puissance = 1 + 0.07 * (k - 1) + 0.006 * (k - 1) ** 2; b.en = 3; b.attend = null; b.rech = {}; b.cafe = 0; a.vie = Math.min(a.max, a.vie + a.max * 0.15); j.boss = null; j.tg = k % 3 ? Infinity : 14; j.dodo = 0;
    let T; do T = k < 6 || j.alea() < 0.4 ? TERRAINS[Math.floor(j.alea() * TERRAINS.length)] : fabriquer(Math.floor(j.alea() * 1e6)); while (T.id === j.terrain.id); j.terrain = T; poser(j); j.mines = []; j.bave = []; j.vaches = []; j.sorts = []; j.tirs = []; j.pieces = [];
    for (const v of j.u) if (v.camp) v.mort = true; else { v.sous = false; v.reste = 0; v.fige = 0; v.dodo = 0; v.elan = 0; v.bloc = 0; v.ordre = 0; const p = libre({ x: 130 + (v.id % 5) * 26, y: 90 + (v.id % 7) * 38 }); v.l = chemin(p, eviter(p, [{ x: LX - 150, y: p.y }, { x: LX - 110, y: 214 }])); v.k = 0; v.vol = { x0: v.x, y0: v.y, x1: p.x, y1: p.y, t: 0, dur: 1.1, k: 0, l: v.l }; }
    ev.push({ e: 'chateau', n: k, fuient, x: BASES[1].x, y: BASES[1].y });
  }
  const vitesse = (T, v, dt) => T.vitesse * RYTHME * dt * (v.sous ? 1 : sol(v)) * (v.vif ? 1.6 : 1) * (v.glu ?? 1) * (1 + (v.elan ?? 0) * 1.4) * (v.etat === 'approche' ? 1.05 : 1);
  function aller(v, x, y, d) { const e = Math.hypot(x - v.x, y - v.y); if (e < 0.01) return; if (v.sous) { const m = Math.min(d, e) / e; v.x += (x - v.x) * m; v.y += (y - v.y) * m; v.reste -= m * e; v.marche += m * e; return; } const p = libre({ x: v.x + ((x - v.x) / e) * Math.min(d, e), y: v.y + ((y - v.y) / e) * Math.min(d, e) });
    // Bloqué par un rocher : on glisse autour, du côté le plus court, sans changer d'avis en route.
    if (Math.hypot(p.x - v.x, p.y - v.y) < Math.min(d, e) * 0.6) { const r = ROCS.find((o) => dist(o, v) < o.r + 14); if (r) { const a = Math.atan2(v.y - r.y, v.x - r.x); if (!v.cote || v.roc !== r) { v.cote = ecart(a, Math.atan2(y - r.y, x - r.x)) >= 0 ? 1 : -1; v.roc = r; } const b = a + (v.cote * d) / (r.r + 13), q = libre({ x: r.x + Math.cos(b) * (r.r + 13), y: r.y + Math.sin(b) * (r.r + 13) }); p.x = q.x; p.y = q.y; } } else v.cote = 0;
    v.marche += Math.min(d, e); v.x = p.x; v.y = p.y; }
  // La taupe sort de terre et cogne tout autour, dans le dos si on ne la regardait pas.
  function surgir(j, v, ev) { v.sous = false; v.reste = 0; const p = libre(v); v.x = p.x; v.y = p.y; ev.push({ e: 'surgit', x: v.x, y: v.y, camp: v.camp }); for (const a of j.u) if (a.camp !== v.camp && dist(a, v) < 58) blesser(j, a, TROUPES[v.type].surgit * (v.m ?? 1), v.x, v.y, ev); }
  const pousser = (a, x, y, d) => { const e = Math.hypot(a.x - x, a.y - y) || 1, p = libre({ x: a.x + ((a.x - x) / e) * d, y: a.y + ((a.y - y) / e) * d }); a.x = p.x; a.y = p.y; };
  // Bélier : l'élan monte en ligne droite, tombe dans les virages, et se dépense dans le premier choc.
  function charger(j, v, T, dt, ev) { v.cap += ecart(v.cap, v.dir) * Math.min(1, dt * 2.5); v.elan = borne(v.elan + (Math.abs(ecart(v.cap, v.dir)) > 0.45 ? -2.2 : 0.42) * dt, 0, 1); if (v.elan < 0.35) return; const a = j.u.find((o) => o.camp !== v.camp && !o.mort && !o.sous && dist(o, v) < 36); if (!a) return; const e = v.elan; v.elan = 0; v.coup = 1; v.attente = 0.5; blesser(j, a, T.charge * e * (v.m ?? 1), v.x, v.y, ev); if (a.type !== 'geant') pousser(a, v.x, v.y, 55 * e); ev.push({ e: 'choc', x: a.x, y: a.y, camp: v.camp, elan: e }); }
  function semer(j, v, T, d) { v.seme += d; if (v.seme < MINE.ecart || v.poses >= T.mines || dist(v, BASES[v.camp]) < 130) return; v.seme = 0; v.poses++; j.mines.push({ id: ++j.id, camp: v.camp, x: v.x, y: v.y, t: 0 }); }
  // La bave : une flaque tous les 22 pas. On marche dans la plus proche ; celle d'en face colle, la sienne fait glisser.
  function baver(j, v, d) { v.seme += d; if (v.seme < BAVE.ecart || dist(v, BASES[v.camp]) < 95) return; v.seme = 0; j.bave.push({ camp: v.camp, x: v.x, y: v.y, t: 0 }); }
  // Trampoline : la troupe saute droit vers un point plus loin de son propre trait. En l'air, rien ne la touche ; elle s'écrase sur ceux d'en dessous.
  function rebondir(j, v, dt, ev) {
    if (v.vol) { const f = v.vol, q = Math.min(1, (f.t += dt) / f.dur); v.x = f.x0 + (f.x1 - f.x0) * q; v.y = f.y0 + (f.y1 - f.y0) * q; v.etat = 'marche'; if (q < 1) return true; if (v.l === f.l) v.k = Math.max(v.k, f.k); v.vol = null; v.pres = Infinity; v.bloc = 0; v.repos = REBOND.repos; let n = 0; for (const a of j.u) if (a.camp !== v.camp && dist(a, v) < REBOND.zone) { blesser(j, a, REBOND.degats * (v.m ?? 1), v.x, v.y, ev); n++; } ev.push({ e: 'atterrit', x: v.x, y: v.y, camp: v.camp, n }); return true; }
    v.repos = Math.max(0, (v.repos ?? 0) - dt); if (v.repos || v.sous || v.type === 'geant' || v.boss !== undefined || v.etat !== 'marche') return false; const z = ZONES.find((a) => a.saute && ((v.x - a.x) / a.rx) ** 2 + ((v.y - a.y) / a.ry) ** 2 < 0.7); if (!z) return false;
    let k = Math.min(v.l.length - 1, v.k + REBOND.pas); while (k > v.k && dist(v.l[k], BASES[1 - v.camp]) < 95) k--; if (k - v.k < 5) return false; const p = libre({ x: v.l[k].x, y: v.l[k].y + v.ey }); v.vol = { x0: v.x, y0: v.y, x1: p.x, y1: p.y, t: 0, dur: REBOND.dur, k, l: v.l }; v.dir = Math.atan2(p.y - v.y, p.x - v.x); v.cap = v.dir; ev.push({ e: 'rebond', x: z.x, y: z.y, camp: v.camp }); return true;
  }
  function engluer(j, v, ev) { const avant = v.glu ?? 1; v.glu = 1; if (v.sous || !j.bave.length) return; let m = null, d = BAVE.zone; for (const b of j.bave) { const e = dist(b, v); if (e < d) { d = e; m = b; } } if (!m) return; if (m.camp !== v.camp) { v.glu = BAVE.colle; v.elan = 0; if (avant >= 1) ev.push({ e: 'colle', x: v.x, y: v.y, camp: v.camp }); } else if (v.type !== 'escargot') v.glu = BAVE.glisse; }
  function sauter(j, dt, ev) { for (const m of j.mines) { m.t += dt; if (m.camp < 2 && m.t > MINE.duree) { m.mort = true; continue; } if (m.t < 0.4 || !j.u.some((v) => v.camp !== m.camp && !v.sous && !v.vol && !v.mort && dist(v, m) < MINE.declenche)) continue; m.mort = true; ev.push({ e: 'mine', x: m.x, y: m.y, camp: m.camp }); for (const v of j.u) if (v.camp !== m.camp && dist(v, m) < MINE.zone) blesser(j, v, MINE.degats, v.x + Math.cos(v.dir), v.y + Math.sin(v.dir), ev); } j.mines = j.mines.filter((m) => !m.mort); }
  // Lance un pouvoir : pts = le point visé, ou le trait pour le canard. Répond faux si ce n'est pas possible.
  function invoquer(j, n, k, pts, par = 0) {
    poser(j); const c = bourse(j, n, par), P = POUVOIRS[k]; if (j.fin || c.en < P.prix || (c.rech[k] ?? 0) > 0) return false; let s = null;
    if (P.vise) { const p = pts?.at(-1); if (!p) return false; s = { ...bord(p) }; } else if (P.trace) { const l = [], a = porte(n); let q = { ...a }; for (const p of pts ?? []) for (let d = dist(q, p); d >= PAS && l.length * PAS < LONGMAX; d = dist(q, p)) { q = { x: q.x + ((p.x - q.x) / d) * PAS, y: q.y + ((p.y - q.y) / d) * PAS }; l.push(bord(q)); } if (l.length < 6) return false; s = { ...a, l, vus: [], dir: 0 }; }
    c.en -= P.prix; c.rech[k] = P.attente; c.sorts = (c.sorts ?? 0) + 1; if (k === 'cafe') j.camps[n].cafe = P.duree; else j.sorts.push({ id: ++j.id, k, camp: n, t: 0, ...s }); (j.annonces ??= []).push({ e: 'sort', k, camp: n, x: s?.x, y: s?.y }); return true;
  }
  function agirSorts(j, dt, ev) {
    if (j.annonces) { ev.push(...j.annonces); j.annonces = null; } for (const c of j.camps) { c.cafe = Math.max(0, c.cafe - dt); for (const b of bourses(c)) for (const k in b.rech) b.rech[k] = Math.max(0, b.rech[k] - dt); }
    for (const q of j.sorts) {
      const libre2 = q.camp === 2, P = libre2 ? { ...POUVOIRS.canard, ...COUPCANARD } : POUVOIRS[q.k], m = libre2 ? 1 : muscle(j, q.camp, 'magie'), eux = j.u.filter((v) => v.camp !== q.camp && !v.sous && !v.vol && !v.mort), B = BASES[1 - q.camp]; q.t += dt; if (q.fait || (libre2 && q.t < P.attente)) continue; if (libre2 && !q.parti) { q.parti = true; ev.push({ e: 'coin' }); }
      if (q.k === 'canard') { let d = P.vitesse * dt; while (d > 0 && q.k2 !== true) { const p = q.l[q.i ?? 0]; if (!p) { q.k2 = true; break; } const e = dist(q, p); if (e > 0.01) q.dir = Math.atan2(p.y - q.y, p.x - q.x); if (e > d) { q.x += ((p.x - q.x) / e) * d; q.y += ((p.y - q.y) / e) * d; d = 0; } else { q.x = p.x; q.y = p.y; d -= e; q.i = (q.i ?? 0) + 1; } } for (const v of eux) if (!q.vus.includes(v.id) && dist(v, q) < P.zone) { q.vus.push(v.id); blesser(j, v, P.degats * m, v.x + Math.cos(v.dir), v.y + Math.sin(v.dir), ev); if (v.type !== 'geant') pousser(v, q.x, q.y, 46); ev.push({ e: 'ecrase', x: v.x, y: v.y, camp: q.camp }); } if (B && dist(q, B) < B.r + 34) { q.k2 = true; base(j, 1 - q.camp, P.base * m, ev); } if (q.k2) { q.fait = true; q.t = 9; if (!libre2) ev.push({ e: 'pof', x: q.x, y: q.y, camp: q.camp }); } continue; }
      if (q.k === 'ovni') {
        if (!q.pris && q.t >= P.delai) { q.pris = eux.filter((v) => dist(v, q) < P.zone && v.type !== 'geant').map((v) => Object.assign(v, { enleve: true, px: v.x, py: v.y })); for (const v of eux) if (v.type === 'geant' && dist(v, q) < P.zone) { blesser(j, v, P.degats * m, v.x + Math.cos(v.dir), v.y + Math.sin(v.dir), ev); v.dodo = 1.2; ev.push({ e: 'lourd', x: v.x, y: v.y, camp: q.camp }); } j.u = j.u.filter((v) => !v.enleve); ev.push({ e: 'enleve', x: q.x, y: q.y, camp: q.camp, n: q.pris.length }); }
        if (q.pris && q.t >= P.delai + P.vol) { q.fait = true; const p = porte(1 - q.camp), s = q.camp ? 1 : -1; q.pris.forEach((v, i) => { v.enleve = false; Object.assign(v, libre({ x: p.x + s * (30 + 26 * (i % 3)), y: p.y + 40 + 24 * Math.floor(i / 3) - 30 * (i % 2) }), { k: 0, elan: 0, dodo: 1.6, bloc: 0, pres: Infinity, ordre: 0 }); j.u.push(v); }); if (q.pris.length) ev.push({ e: 'recrache', x: p.x + s * 45, y: p.y + 20, camp: q.camp, n: q.pris.length }); }
        continue;
      }
      if (q.t < P.delai) continue; q.fait = true;
      if (q.k === 'piano') { ev.push({ e: 'piano', x: q.x, y: q.y, camp: q.camp }); for (const v of eux) if (dist(v, q) < P.zone) { blesser(j, v, P.degats * m, v.x + Math.cos(v.dir), v.y + Math.sin(v.dir), ev); } if (dist(q, B) < P.zone + B.r * 0.6) base(j, 1 - q.camp, P.base * m, ev); }
      else { ev.push({ e: 'berceuse', x: q.x, y: q.y, camp: q.camp }); for (const v of eux) if (dist(v, q) < P.zone) { v.dodo = P.duree * (v.type === 'geant' ? 0.6 : 1); v.elan = 0; } }
    }
    j.sorts = j.sorts.filter((q) => (q.k === 'canard' ? !q.fait : q.t < (POUVOIRS[q.k].reste ?? 2.4)));
  }
  // Seconde chance : la base revient à moitié, les ennemis proches s'envolent, et il reste au moins 40 secondes.
  function sauver(j) { if (j.fin !== 'perdu' || j.sauve) return false; j.fin = null; j.sauve = true; const c = j.camps[0]; c.vie = Math.max(c.vie, c.max / 2); c.en = PLEIN; j.t = Math.min(j.t, DUREE - 40); j.prolonge = false; j.u = j.u.filter((v) => !v.camp || dist(v, BASES[0]) > 330); return true; }
  // Vaches : une ombre prévient, puis la vache écrase tout le monde dessous, amis compris.
  function tomber(j, dt, ev) { j.tv -= dt; if (j.tv <= 0) { j.tv = 5.5 + j.alea() * 3; const u = j.u.filter((v) => !v.sous), c = u.length && j.alea() < 0.6 ? u[Math.floor(j.alea() * u.length)] : { x: 250 + j.alea() * 500, y: 60 + j.alea() * 290 }; j.vaches.push({ id: ++j.id, x: c.x, y: c.y, t: 0 }); ev.push({ e: 'meuh' }); } for (const a of j.vaches) { a.t += dt; if (a.t < 1.7 || a.pose) continue; a.pose = true; ev.push({ e: 'vache', x: a.x, y: a.y }); for (const v of j.u) if (dist(v, a) < 58) blesser(j, v, 60, v.x + Math.cos(v.dir), v.y + Math.sin(v.dir), ev); } j.vaches = j.vaches.filter((a) => a.t < 4.2); }
  // Canards sauvages (camp 2) : la bande au sol prévient, puis le canard traverse tout droit et renverse les deux camps.
  const COUPCANARD = { attente: 1.7, vitesse: 330, degats: 85 };
  function traverser(j, dt, ev) { j.tc -= dt; if (j.tc > 0) return; j.tc = 7.5 + j.alea() * 3; const u = j.u.filter((v) => !v.sous), c = u.length && j.alea() < 0.65 ? u[Math.floor(j.alea() * u.length)] : { x: 300 + j.alea() * 400, y: 200 }, x = borne(c.x, 230, 770), d = (j.alea() - 0.5) * 220, s = j.alea() < 0.5 ? 1 : -1, l = [], de = { x: x - d * (c.y / LY), y: -30 }, a = { x: x + d * (1 - c.y / LY), y: LY + 40 }; for (let i = 0; i <= 20; i++) l.push({ x: de.x + ((a.x - de.x) * i) / 20, y: de.y + ((a.y - de.y) * i) / 20 }); if (s < 0) l.reverse(); j.sorts.push({ id: ++j.id, k: 'canard', camp: 2, t: 0, x: l[0].x, y: l[0].y, l, i: 0, vus: [], dir: s * 1.57 }); ev.push({ e: 'meuh' }); }
  function tourDeBoss(j, v, dt, ev) {
    v.tb -= dt; if (v.tb > 0 || j.dodo || v.dodo > 0) return; const q = BOSS[v.boss].tour; v.tb = { ponte: 14, piano: 14 }[q] ?? 11; const eux = j.u.filter((a) => !a.camp && !a.sous && !a.vol && !a.mort), cible = eux.sort((a, b) => dist(a, v) - dist(b, v))[0]; ev.push({ e: 'tour', q, x: v.x, y: v.y }); v.coup = 1;
    if (q === 'seisme') for (const a of eux) { if (dist(a, v) < 105) { blesser(j, a, 28 * v.m, v.x, v.y, ev); pousser(a, v.x, v.y, 46); } }
    else if (q === 'ponte') { const n = j.camps[1].en, a = j.camps[1].attend; sortir(j, 1, 'poule', chemin(v, eviter(v, [{ x: 105, y: 210 }]))); j.camps[1].en = n; j.camps[1].attend = a; for (const w of j.u.slice(-3)) { w.x = v.x - 20 + (w.x - porte(1).x); w.y = v.y + w.ey; } }
    else if (q === 'mines') for (let i = 0; i < 4; i++) j.mines.push({ id: ++j.id, camp: 1, ...libre({ x: v.x - 55 + Math.cos(i * 1.57) * 48, y: v.y + Math.sin(i * 1.57) * 48 }), t: 0 });
    // Une grande flaque autour de lui : elle colle les nôtres et fait glisser les siens.
    else if (q === 'bave') for (let r = 1; r <= 4; r++) for (let i = 0; i < r * 7; i++) { const a = (i / (r * 7)) * 6.283, x = v.x + Math.cos(a) * r * 34, y = v.y + Math.sin(a) * r * 26; if (x > 20 && x < LX - 20 && y > 30 && y < LY - 10 && dist({ x, y }, BASES[0]) > 95) j.bave.push({ camp: 1, x, y, t: r * 0.08 - 0.3 }); }
    else if (q === 'cafe') { j.camps[1].cafe = 5; (j.annonces ??= []).push({ e: 'sort', k: 'cafe', camp: 1 }); }
    else if (cible) { j.sorts.push({ id: ++j.id, k: q, camp: 1, t: 0, x: cible.x, y: cible.y }); (j.annonces ??= []).push({ e: 'sort', k: q, camp: 1, x: cible.x, y: cible.y }); }
  }
  function avancer(j, dt) {
    const ev = []; if (j.fin) return ev; poser(j); j.t += dt;
    if (j.coop && j.bossBattus >= BOSSCOOP) { perdu(j, 1, ev); return ev; }
    if (j.t >= DUREE && !j.prolonge && !j.coop && !j.survie) { const [a, b] = j.camps.map((c) => c.vie); if (Math.abs(a - b) > 0.5) { perdu(j, a > b ? 1 : 0, ev); return ev; } j.prolonge = true; ev.push({ e: 'prolonge' }); }
    if (j.R('vaches')) tomber(j, dt, ev); if (j.R('canards')) traverser(j, dt, ev);
    if (j.R('sieste')) { j.ts -= dt; if (j.ts <= 0) { j.ts = 24; j.dodo = 3.2; ev.push({ e: 'sieste' }); } j.dodo = Math.max(0, j.dodo - dt); }
    agirSorts(j, dt, ev);
    ordi(j, dt); j.tg -= dt; if (j.tg <= 0) { j.tg = j.coop || j.survie ? Infinity : j.R('boss') ? 60 : j.R('geants') ? 40 : 60; const roi = j.coop ? (j.coop - 1 + j.bossBattus) % BOSS.length : j.survie ? (j.survie / 3 - 1) % BOSS.length : j.R('boss') ? bossDe(j.niveau) : undefined; ev.push({ e: 'geant', boss: roi }); const y = j.alea() < 0.5 ? 120 : 280; sortir(j, 1, 'geant', chemin(porte(1), eviter(porte(1), [{ x: 780, y }, { x: 500, y: y < 200 ? 140 : 260 }, { x: 220, y }, { x: 100, y: 200 }]))); if (roi !== undefined) { const v = j.u.at(-1); v.boss = roi; v.tb = 7; v.vie = v.max *= j.coop ? 1.2 + 0.04 * Math.min(20, j.coop - 1) : 1.35; j.boss = v; } }
    j.tp -= dt; if (j.tp <= 0) { j.tp = j.R('or') ? 1.8 : 6; if (j.pieces.length < (j.R('or') ? 8 : 3)) { const y = 45 + j.alea() * (LY - 80), p = libre({ x: (j.R('or') ? 250 : 380) + j.alea() * (j.R('or') ? 500 : 240), y }); j.pieces.push({ ...p, id: ++j.id }); ev.push({ e: 'piece' }); } }
    j.camps.forEach((c, n) => {
      for (const b of bourses(c)) { b.en = Math.min(PLEIN, b.en + dt * debit(j, n)); if (b.attend && b.en >= prixDe(j, b.attend.type)) { ev.push({ e: 'part', camp: n, par: b.par }); sortir(j, n, b.attend.type, b.attend.l, b); } }
      c.tour -= dt; if (c.tour <= 0 && !j.dodo && !j.R('greve')) { let m = null, d = TOUR.portee; for (const v of j.u) if (v.camp !== n && !v.sous) { const e = dist(v, BASES[n]); if (e < d) { d = e; m = v; } } if (m) { c.tour = TOUR.delai; j.tirs.push({ camp: n, x: BASES[n].x, y: BASES[n].y - 62, c: m, cx: m.x, cy: m.y, d: TOUR.degats, t: 0, dur: 0.25 }); ev.push({ e: 'fleche' }); } }
    });
    for (const v of [...j.u]) {
      if (v.mort) continue; if (v.fige) { v.touche = Math.max(0, v.touche - dt); v.etat = 'garde'; continue; } if (v.vol && rebondir(j, v, dt, ev)) continue; v.vif = j.camps[v.camp].cafe > 0; if (v.dodo > 0) v.dodo = Math.max(0, v.dodo - dt); if ((j.dodo || v.dodo > 0) && !v.sous) { v.etat = 'dodo'; v.elan = 0; continue; } const T = TROUPES[v.type]; v.attente -= dt * (v.vif ? 1.6 : 1); v.coup = Math.max(0, v.coup - dt * 4); v.touche = Math.max(0, v.touche - dt); v.ordre = Math.max(0, (v.ordre ?? 0) - dt);
      if (rebondir(j, v, dt, ev)) continue; engluer(j, v, ev); if (v.boss !== undefined) tourDeBoss(j, v, dt, ev);
      if (!v.sous && brule(v)) { v.feu = (v.feu ?? 0.25) + dt; if (v.feu >= 0.4) { v.feu = 0; ev.push({ e: 'brule', x: v.x, y: v.y }); blesser(j, v, 9, v.x + Math.cos(v.dir) * 9, v.y + Math.sin(v.dir) * 9, ev); if (v.mort) continue; } }
      const court = v.k < v.l.length, B = BASES[1 - v.camp], db = dist(v, B) - B.r; let c = null, d = T.vue;
      // Les poules foncent tant que leur chemin n'est pas fini ; un nouvel ordre laisse aussi le temps de se dégager.
      if (!v.sous && !(court && (T.fonce || v.ordre > 0 || v.elan > 0.35))) for (const a of j.u) if (a.camp !== v.camp && !a.mort && !a.sous && !a.vol) { const e = dist(a, v); if (e < d) { d = e; c = a; } }
      const surBase = !c && !v.sous && db < T.portee + (court ? -8 : 60) && !v.ordre;
      if (c || surBase) {
        const x = c ? c.x : B.x, y = c ? c.y : B.y, loin = c ? d : db, a = tourner(v, x, y, dt); if (loin > T.portee) { v.etat = 'approche'; aller(v, x, y, vitesse(T, v, dt)); } else { v.etat = 'combat'; if (v.attente <= 0 && a < 1) { v.attente = T.delai; v.coup = 1; if (T.zone) { j.tirs.push({ camp: v.camp, x: v.x, y: v.y - 40, ox: v.x, oy: v.y, c, cx: x, cy: y, base: c ? null : 1 - v.camp, d: T.degats * (v.m ?? 1) * (c ? 1 : T.siege ?? 1), zone: T.zone, t: 0, dur: 0.4 }); ev.push({ e: 'tir' }); } else { ev.push({ e: 'coup', x: v.x, y: v.y }); if (c) blesser(j, c, T.degats * (v.m ?? 1), v.x, v.y, ev); else { base(j, 1 - v.camp, (T.degats * (T.siege ?? 1) + (v.elan > 0.35 ? T.charge * v.elan : 0)) * (v.m ?? 1), ev); if (v.elan > 0.35) ev.push({ e: 'choc', x: v.x, y: v.y, camp: v.camp, elan: v.elan }); } v.elan = 0; } } }
      } else if (court) { v.etat = 'marche'; const p = v.l[v.k], x = p.x, y = borne(p.y + v.ey, 26, LY - 12); tourner(v, x, y, dt * 2); const pas = v.marche; aller(v, x, y, vitesse(T, v, dt)); if (T.mines) semer(j, v, T, v.marche - pas); if (T.bave) baver(j, v, v.marche - pas); if (T.charge) charger(j, v, T, dt, ev); if (Math.hypot(x - v.x, y - v.y) < 9 || (v.ey && dist(v, p) < 26)) { v.k++; v.bloc = 0; v.pres = Infinity; } else { const q = Math.hypot(x - v.x, y - v.y); if (q < (v.pres ?? Infinity) - 0.5) { v.pres = q; v.bloc = 0; } else if ((v.bloc = (v.bloc ?? 0) + dt) > (v.cote ? 3 : 0.35)) { v.k++; v.bloc = 0; v.pres = Infinity; } } } else { v.etat = 'garde'; v.elan = 0; }
      if (v.sous) { if (v.reste <= 0 || v.k >= v.l.length) surgir(j, v, ev); continue; }
      for (const a of j.u) if (a !== v && a.camp === v.camp && !a.mort && !a.sous && !a.vol) { const e = dist(a, v), m = v.type === 'poule' && a.type === 'poule' ? 20 : 28; if (e < m && e > 0.01 && a.id < v.id) { const p = libre({ x: v.x + ((v.x - a.x) / e) * 40 * dt, y: v.y + ((v.y - a.y) / e) * 40 * dt }); v.x = p.x; v.y = p.y; } }
      for (const p of j.pieces) if (!p.pris && dist(p, v) < 30) { p.pris = true; const q = bourse(j, v.camp, v.par); q.en = Math.min(PLEIN, q.en + 1.5); ev.push({ e: 'pris', x: p.x, y: p.y, camp: v.camp, par: v.par }); }
    }
    sauter(j, dt, ev); if (j.bave.length) { for (const b of j.bave) b.t += dt; j.bave = j.bave.filter((b) => b.t < BAVE.duree); }
    for (const q of j.tirs) { q.t += dt; if (q.t < q.dur) continue; q.mort = true; if (q.base !== null && q.base !== undefined) { base(j, q.base, q.d, ev); continue; } if (!q.zone) { if (!q.c.mort) blesser(j, q.c, q.d, q.c.x + Math.cos(q.c.dir), q.c.y + Math.sin(q.c.dir), ev); continue; } ev.push({ e: 'boum', x: q.cx, y: q.cy }); for (const v of j.u) if (v.camp !== q.camp && !v.mort && Math.hypot(v.x - q.cx, v.y - q.cy) < q.zone) blesser(j, v, q.d, q.ox, q.oy, ev); }
    j.u = j.u.filter((v) => !v.mort); j.tirs = j.tirs.filter((q) => !q.mort); j.pieces = j.pieces.filter((p) => !p.pris); return ev;
  }
  // L'ordi trace aussi ses chemins. Le niveau change son énergie, sa vitesse et la part de choix réfléchis.
  const force = (j) => (j.survie ? 0.6 + 0.08 * Math.min(18, j.survie - 1) : null) ?? FORCE[j.niveau - 1] ?? (j.regle === 'geants' ? 0.6 : j.regle === 'boss' ? 0.46 : 0.82 + ((j.niveau * 7) % 5) * 0.025) + 0.12 * (1 - Math.exp(-Math.max(0, j.niveau - 15) / 120)), dur = (j) => Math.min(1, (j.niveau - 1) / (NIVEAUX - 1)), FORCE = [0.4, 0.48, 0.57, 0.66, 0.5, 0.7, 0.77, 0.84, 0.88, 0.66, 0.86, 0.9, 0.93, 0.95, 0.74];
  // En duel, un robot par place vide : { camp, par, dur, t }.
  function ordi(j, dt) { for (const b of j.robots) decider(j, b, b.camp, b.par, b.dur, dt); if (!j.duel) decider(j, j.ia, 1, 0, dur(j), dt); }
  function decider(j, I, n, par, dur, dt) { I.t -= dt; if (I.t > 0) return; I.t = (3.5 - 2.7 * Math.sqrt(dur)) * (0.7 + j.alea() * 0.6); const p = penser(j, n, j.alea() < Math.min(1, dur * 1.2), par); if (!p) return; if (p.sort) invoquer(j, n, p.sort, p.pts, par); else if (p.g) devier(j, n, p.g, p.pts, par); else envoyer(j, n, p.type, p.pts, par); }
  const penser = (j, n, malin, par = 0) => { poser(j); const p = reflechir(j, n, malin, par); if (p && !p.sort) { const d = p.g ? j.u.find((v) => v.g === p.g) ?? porte(n) : porte(n); p.pts = eviter(d, p.pts); if (malin && p.type && p.type !== 'taupe') p.pts = attirer(d, p.pts, n); } return p; };
  function reflechir(j, n, malin, par) {
    const c = bourse(j, n, par), moi = BASES[n], lui = BASES[1 - n], s = n ? -1 : 1, ok = j.duel ? DUELS : j.coop && !n ? dispo(j.niveau).filter((k) => DUELS.includes(k)) : dispo(j.niveau), eux = j.u.filter((v) => v.camp !== n && !v.sous), nous = j.u.filter((v) => v.camp === n && v.par === par), h = (a) => a[Math.floor(j.alea() * a.length)], voie = (y) => [{ x: moi.x + s * 190, y }, { x: LX / 2, y }, { x: lui.x - s * 190, y }, { x: lui.x - s * 40, y: lui.y + (y - 200) * 0.2 }];
    if (!malin) return c.en < 4 ? null : { type: h(['tank', ...ok]), pts: voie(45 + j.alea() * (LY - 80)) };
    // Pouvoirs : sur un paquet d'ennemis ou un géant. L'ordi n'en a qu'à partir du niveau 16 et s'en sert de plus en plus souvent.
    if (j.duel ? j.alea() < 0.5 : n === 0 || (j.niveau >= 16 && j.alea() < Math.min(0.75, 0.2 + (j.niveau - 16) * 0.012))) {
      const dispos = (j.duel ? SORTSDUEL : pouvoirs(n ? j.niveau - 8 : j.niveau).filter((k) => !j.coop || n || SORTSDUEL.includes(k))).filter((k) => c.en >= POUVOIRS[k].prix && !(c.rech[k] > 0)), poids = (v, z) => eux.filter((a) => dist(a, v) < z).reduce((t, a) => t + (a.type === 'geant' ? 2 : a.type === 'poule' ? 0.5 : 1), 0), cible = eux.map((v) => [v, poids(v, 76)]).sort((a, b) => b[1] - a[1])[0];
      if (cible && cible[1] >= 2.5) { const v = cible[0], avance = v.etat === 'marche' ? TROUPES[v.type].vitesse * 0.9 : 0, p = { x: v.x + Math.cos(v.dir) * avance, y: v.y + Math.sin(v.dir) * avance }; if (dispos.includes('ovni') && dist(v, moi) < 420 && v.type !== 'geant') return { sort: 'ovni', pts: [p] }; for (const k of ['piano', 'berceuse']) if (dispos.includes(k)) return { sort: k, pts: [p] }; if (dispos.includes('canard')) return { sort: 'canard', pts: [{ x: v.x, y: v.y }, { x: lui.x, y: lui.y }] }; }
      if (dispos.includes('cafe') && nous.length > 3 && c.en > 5) return { sort: 'cafe' };
    }
    // Une troupe inactive repart vers la base d'en face.
    const oisif = nous.find((v) => v.etat === 'garde'); if (oisif) return { g: oisif.g, pts: [{ x: lui.x - s * 60, y: lui.y + 20 }] };
    const menace = eux.filter((v) => dist(v, moi) < 420).sort((a, b) => dist(a, moi) - dist(b, moi))[0];
    if (menace) { const dos = { x: menace.x - Math.cos(menace.dir) * 55, y: menace.y - Math.sin(menace.dir) * 55 }, cote = menace.y > 200 ? -1 : 1, contour = [{ x: menace.x + s * -40, y: borne(menace.y + cote * 75, 30, 385) }, dos]; const type = h((menace.type === 'canon' ? ['poule', 'taupe', 'belier'] : menace.type === 'poule' ? ['tank'] : menace.type === 'geant' ? ['canon', 'canon', 'taupe', 'raton'] : ['canon', 'tank', 'taupe', 'belier', 'raton']).filter((k) => ok.includes(k))); if (c.en < prixDe(j, type)) return null; return { type, pts: type === 'canon' ? [{ x: moi.x + s * 90, y: menace.y }] : contour }; }
    if (c.en < 6) return null; const proche = j.pieces[0], y = [55, 200, 350].sort((a, b) => eux.filter((v) => Math.abs(v.y - a) < 80).length - eux.filter((v) => Math.abs(v.y - b) < 80).length + (j.alea() - 0.5))[0], l = voie(y); if (proche) l.splice(1, 1, { x: proche.x, y: proche.y });
    return { type: nous.some((v) => v.type === 'tank') ? h(ok) : h(['tank', 'tank', 'poule', ...ok.slice(3)]), pts: l };
  }
  return { REBOND, BOSSCOOP, poser, bourse, LX, LY, PAS, BASES, get ROCS() { return ROCS; }, get ZONES() { return ZONES; }, TERRAINS, terrain, fabriquer, REGLES, regleDe, autreRegle, BOSS, bossDe, brule, POUVOIRS, SORTSDUEL, pouvoirs, invoquer, partChefs, puissance, prixDe, etoiles, JOUABLES, DUELS, BAVE, dispo, prevoir, sol, MINE, TROUPES, PLEIN, DUREE, NIVEAUX, DOS, TOUR, neuf, chemin, longueur, porte, envoyer, devier, dansLeDos, avancer, sauver, penser, dist, libre };
})();
