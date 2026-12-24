// Règles de « C'est toi le méchant », essai à un seul couloir. Sans affichage.
// Les héros vont de gauche à droite vers l'or. Deux pièges : 0 à gauche, 1 à droite. On touche le côté qu'on veut déclencher.
(function (racine) {
  const LARGEUR = 360, OR = 3, RAYON = 34, XG = 112, XD = 248;
  // l : largeur de la zone ; delai avant l'effet ; actif : durée ; recharge depuis l'appui.
  const TYPES = {
    pics: { nom: 'Pics', l: 96, delai: 0.08, actif: 0.25, recharge: 2.2, tue: true },
    presse: { nom: 'Presse', l: 100, delai: 0.2, actif: 0.16, recharge: 2.2, tue: true },
    feu: { nom: 'Gargouille', l: 112, delai: 0.25, actif: 0.45, recharge: 2.1, tue: true },
    trappe: { nom: 'Trappe', l: 100, delai: 0.05, actif: 0.3, recharge: 2.4, tue: true },
    colle: { nom: 'Colle', l: 116, delai: 0.1, actif: 1.8, recharge: 3.6 }, // ralentit : ceux de derrière les rattrapent
    boulet: { nom: 'Boulet', l: 60, delai: 0.35, actif: 1.35, recharge: 6, tue: true, v: 270 }, // roule de la droite vers la gauche, sur tout le couloir
  };
  const HEROS = {
    naif: { nom: 'Le naïf', pv: 1, allure: 1 },
    trouillard: { nom: 'Le trouillard', pv: 1, allure: 0.95, pause: true }, // s'arrête un instant devant chaque piège
    fonceur: { nom: 'Le fonceur', pv: 1, allure: 1.6 }, // rattrape les autres
    costaud: { nom: 'Le costaud', pv: 2, allure: 0.75 }, // deux coups
  };
  // vagues : [secondes après l'arrivée précédente, héros].
  const NUITS = [
    { nom: 'Pics et presse', v: 62, pieges: ['pics', 'presse'], vagues: [] },
    { nom: 'Colle et feu', v: 54, pieges: ['colle', 'feu'], vagues: [] },
    { nom: 'Trappe et boulet', v: 88, pieges: ['trappe', 'boulet'], vagues: [] },
  ];
  const L = { n: 'naif', t: 'trouillard', f: 'fonceur', c: 'costaud' };
  // Une lettre = un héros ; une espace = un vrai répit ; sans espace, ils se suivent de près.
  const TROUPES = ['n nn nf nnn tn nnf c nnnn nfnf', 'nn nf nnn tn nff nnn nntf nnnf', 'nnn cnf nfnf ctn ffnf ccn tnfnf cnfcf nfnfnf'];
  const RYTHME = [[0.5, 3.1], [0.6, 3.1], [0.45, 2.8]];
  NUITS.forEach((N, k) => { let r = 0; for (const c of TROUPES[k]) if (c === ' ') r = RYTHME[k][1]; else { N.vagues.push([N.vagues.length ? r || RYTHME[k][0] : 0, L[c]]); r = 0; } });
  const alea = (p) => { p.graine = (p.graine * 1664525 + 1013904223) >>> 0; return p.graine / 4294967296; };
  const vitesse = (p, h) => NUITS[p.nuit - 1].v * HEROS[h.type].allure;
  /** Part de recharge, de 0 à 1. Un coup groupé rend le piège prêt dès qu'il a fini de frapper. */
  const jauge = (P) => Math.min(1, P.t / (P.victimes >= 2 ? P.delai + P.actif + 0.12 : P.recharge));
  const pret = (P) => jauge(P) >= 1;
  /** Centre du boulet à l'écran, ou null s'il ne roule pas. */
  const boulet = (P) => (P.type === 'boulet' && P.t >= P.delai && P.t < P.delai + P.actif ? LARGEUR + 5 - (P.t - P.delai) * P.v : null);

  function creer({ graine = Date.now() >>> 0, nuit = 1 } = {}) {
    const N = NUITS[nuit - 1];
    return { graine, nuit, etat: 'joue', t: 0, or: OR, orMax: OR, total: N.vagues.length, entres: 0, morts: 0, attente: 0.8, ids: 0, heros: [], evts: [],
      pieges: N.pieges.map((type, k) => ({ type, ...TYPES[type], x: k ? XD : XG, t: 99, victimes: 0 })) };
  }
  /** Déclenche le piège k (0 gauche, 1 droite). Rend false s'il recharge encore. */
  function tirer(p, k) {
    const P = p.pieges[k]; if (p.etat !== 'joue' || !P || !pret(P)) return false;
    P.t = 0; P.victimes = 0; p.evts.push(['tir', k]); return true;
  }
  function frapper(p, h, k) {
    const P = p.pieges[k]; h.pv--; h.touche = P.t; P.victimes++;
    if (h.pv > 0) { h.sonne = 0.5; h.abri = 0.7; p.evts.push(['touche', h.id, k]); } else { h.etat = 'mort'; h.t = 0; h.cause = P.type; p.morts++; p.evts.push(['mort', h.id, k]); }
    if (P.victimes >= 2) p.evts.push(['multi', P.victimes, k]);
  }
  function avancerHeros(p, h, dt) {
    h.t += dt; if (h.etat !== 'marche') return;
    for (const c of ['colle', 'sonne', 'abri', 'pause']) h[c] = Math.max(0, h[c] - dt);
    if (HEROS[h.type].pause) p.pieges.forEach((P, k) => { if (!h.vus.includes(k) && P.type !== 'boulet' && h.x > P.x - P.l / 2 - 14) { h.vus.push(k); h.pause = 0.5 + alea(p) * 0.6; p.evts.push(['doute', h.id, k]); } });
    if (h.sonne <= 0 && h.pause <= 0) h.x += vitesse(p, h) * (h.colle > 0 ? 0.25 : 1) * dt;
    for (let k = 0; k < 2 && h.etat === 'marche'; k++) {
      const P = p.pieges[k]; if (P.t < P.delai || P.t >= P.delai + P.actif) continue;
      const dedans = P.type === 'boulet' ? Math.abs(boulet(P) - h.x) < RAYON : Math.abs(h.x - P.x) < P.l / 2;
      if (!dedans) continue;
      if (P.type === 'colle') { if (h.colle <= 0) p.evts.push(['colle', h.id, k]); h.colle = 0.3; } else if (h.abri <= 0) frapper(p, h, k);
    }
    if (h.etat === 'marche' && h.x > LARGEUR + 12) { h.etat = 'vole'; h.t = 0; p.or = Math.max(0, p.or - 1); p.evts.push(['vole', h.id]); }
  }
  function avancer(p, dt) {
    p.t += dt; for (const P of p.pieges) P.t += dt;
    if (p.etat !== 'joue') return;
    const N = NUITS[p.nuit - 1]; p.attente -= dt;
    if (p.entres < p.total && !p.heros.length && p.entres) p.attente = Math.min(p.attente, 0.7); // couloir vide : on n'attend pas
    if (p.entres < p.total && p.attente <= 0) {
      const type = N.vagues[p.entres][1], pv = HEROS[type].pv, h = { id: ++p.ids, type, pv, pvMax: pv, etat: 'marche', t: 0, x: -24, pause: 0, colle: 0, sonne: 0, abri: 0, vus: [], cause: '' };
      p.heros.push(h); p.entres++; p.evts.push(['entre', h.id]); p.attente = p.entres < p.total ? N.vagues[p.entres][0] : 0;
    }
    for (const h of p.heros) avancerHeros(p, h, dt);
    p.heros = p.heros.filter((h) => !(h.etat === 'mort' && h.t > 1.2) && !(h.etat === 'vole' && h.t > 1.2));
    if (p.or <= 0) { p.etat = 'fini'; p.t = 0; p.evts.push(['fini']); } else if (p.entres === p.total && !p.heros.length) { p.etat = 'gagne'; p.t = 0; p.evts.push(['gagne']); }
  }
  const etoiles = (p) => Math.max(1, Math.min(3, p.or));
  racine.Mechant = { LARGEUR, OR, RAYON, TYPES, HEROS, NUITS, creer, tirer, avancer, vitesse, jauge, pret, boulet, etoiles };
})(globalThis);
