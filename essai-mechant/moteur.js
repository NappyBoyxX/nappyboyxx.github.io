// Règles de « C'est toi le méchant », sans affichage. L'état est un objet simple, qu'un robot peut copier.
(function (racine) {
  const LARGEUR = 360, OR = 3;
  // x, l : centre et largeur de la zone ; delai avant de frapper ; actif : durée du coup ; recharge depuis l'appui.
  const PIEGES = [
    { nom: 'pics', x: 195, l: 78, delai: 0.08, actif: 0.28, recharge: 0.7 },
    { nom: 'presse', x: 165, l: 84, delai: 0.2, actif: 0.16, recharge: 0.7 },
    { nom: 'feu', x: 200, l: 112, delai: 0.28, actif: 0.4, recharge: 1.05 },
  ];
  // pv : coups à encaisser ; allure ; pause : hésite toujours devant un piège ; des : niveau de savoir à partir duquel il esquive.
  const HEROS = {
    naif: { nom: 'Le naïf', pv: 1, allure: 1, des: 2, repos: 0.7, marge: 60 },
    trouillard: { nom: 'Le trouillard', pv: 1, allure: 0.95, des: 1, repos: 1.1, marge: 70, pause: true },
    fonceur: { nom: 'Le fonceur', pv: 1, allure: 1.35, des: 2, repos: 0.7, marge: 45, fonce: true },
    costaud: { nom: 'Le costaud', pv: 2, allure: 0.82, des: 3, repos: 0.7, marge: 45 },
    chef: { nom: 'Le chevalier doré', pv: 3, allure: 0.95, des: 2, repos: 0.65, marge: 55 },
  };
  // Une troupe = un héros à vaincre par lettre. savoir : ce que les héros savent déjà en arrivant.
  const L = { n: 'naif', t: 'trouillard', f: 'fonceur', c: 'costaud', C: 'chef' };
  const NUITS = [
    { nom: 'Les touristes', troupe: 'nnnn', savoir: 0, v: 78 },
    { nom: 'Les peureux', troupe: 'nntnt', savoir: 0, v: 84 },
    { nom: 'Les pressés', troupe: 'nftnff', savoir: 0.5, v: 92 },
    { nom: 'Les armures', troupe: 'ncftcn', savoir: 1, v: 97 },
    { nom: 'Le chevalier doré', troupe: 'nftcfC', savoir: 1, v: 101 },
    { nom: 'Les bavards', troupe: 'tnftncf', savoir: 1.5, v: 107 },
    { nom: 'La course', troupe: 'ffnftffc', savoir: 2, v: 113 },
    { nom: 'Les gros bras', troupe: 'cntccfct', savoir: 2.5, v: 117 },
    { nom: 'La grande troupe', troupe: 'ftcnfctfc', savoir: 3, v: 122 },
    { nom: 'Le retour du doré', troupe: 'fctCfctfC', savoir: 3, v: 127 },
  ];
  // Une amélioration par nuit gagnée. max : combien de fois on peut la prendre.
  const AMELIOS = {
    pics_vite: { nom: 'Pics nerveux', texte: 'Les pics se rechargent plus vite.', max: 2, i: 0, f: (d) => { d.recharge *= 0.78; } },
    pics_large: { nom: 'Tapis de pics', texte: 'La zone des pics est plus large.', max: 2, i: 0, f: (d) => { d.l += 14; } },
    presse_vite: { nom: 'Presse huilée', texte: 'La presse tombe et remonte plus vite.', max: 2, i: 1, f: (d) => { d.delai *= 0.75; d.recharge *= 0.8; } },
    presse_large: { nom: 'Grosse tête', texte: 'La presse écrase plus large.', max: 2, i: 1, f: (d) => { d.l += 14; } },
    feu_vite: { nom: 'Piment fort', texte: 'La gargouille recharge plus vite.', max: 2, i: 2, f: (d) => { d.recharge *= 0.78; } },
    feu_long: { nom: 'Grand souffle', texte: 'Le feu brûle plus longtemps.', max: 2, i: 2, f: (d) => { d.actif += 0.14; d.recharge = Math.max(d.recharge, d.delai + d.actif + 0.1); } },
    oubli: { nom: 'Potion d’oubli', texte: 'Les héros apprennent moins vite.', max: 2 },
    grince: { nom: 'Vieux gonds', texte: 'La fausse alerte revient deux fois plus vite.', max: 1 },
    coffre: { nom: 'Coffre secret', texte: 'Un coffre de plus chaque nuit.', max: 1 },
  };
  const FAUSSE = 2.4; // secondes entre deux fausses alertes
  const alea = (p) => { p.graine = (p.graine * 1664525 + 1013904223) >>> 0; return p.graine / 4294967296; };
  const niveau = (p, i) => Math.min(4, Math.floor(p.savoir[i]));

  /** nuit : 1 à 10, ou 0 pour le mode sans fin. amelios : { pics_vite: 1, … } */
  function creer({ graine = Date.now() >>> 0, nuit = 1, amelios = {} } = {}) {
    const defs = PIEGES.map((d) => ({ ...d })), N = NUITS[nuit - 1];
    for (const [k, n] of Object.entries(amelios)) if (AMELIOS[k]?.f) for (let j = 0; j < n; j++) AMELIOS[k].f(defs[AMELIOS[k].i]);
    const or = OR + (amelios.coffre ? 1 : 0), s = N ? N.savoir : 0;
    const p = { graine, nuit, defs, morts: 0, quota: N ? N.troupe.length : Infinity, or, orMax: or, savoir: [s, s, s], lecon: 1 - 0.25 * (amelios.oubli ?? 0), attente: FAUSSE * (amelios.grince ? 0.5 : 1), fausse: 9, serie: [], trios: 0, pieges: [9, 9, 9], evts: [] };
    placer(p); return p;
  }
  const typeDe = (p) => {
    const N = NUITS[p.nuit - 1]; if (N) return L[N.troupe[Math.min(p.morts, N.troupe.length - 1)]];
    if (p.morts && p.morts % 12 === 0) return 'chef';
    return ['naif', 'trouillard', 'fonceur', 'costaud'][Math.floor(alea(p) * Math.min(4, 1 + p.morts / 3))];
  };
  function placer(p) {
    const type = typeDe(p), pv = HEROS[type].pv;
    Object.assign(p, { heros: { type, pv, pvMax: pv }, etat: 'entre', t: 0, etage: 0, x: -10, pause: null, elan: false, esquive: 0, repos: 0, cause: -1 }); p.evts.push(['entre']);
  }
  const vitesse = (p) => (NUITS[p.nuit - 1]?.v ?? 80 + Math.min(26, p.morts)) * HEROS[p.heros.type].allure;

  /** Il entend un piège : esquive-t-il ? */
  function reagir(p, i, duree) {
    const h = HEROS[p.heros.type], n = niveau(p, i), P = p.defs[i];
    if (p.etat !== 'marche' || p.etage !== i || n < h.des || p.repos > 0) return false;
    const marge = n >= 3 ? h.marge * 0.57 : h.marge;
    if (Math.abs(p.x - P.x) >= P.l / 2 + marge || p.x >= P.x + P.l / 2) return false;
    p.esquive = duree; p.repos = duree + (n >= 4 ? h.repos * 0.65 : h.repos); if (p.pause) p.pause = 0; if (h.fonce) p.elan = true;
    p.evts.push(['esquive', i]); return true;
  }
  /** Déclenche le piège i. Rend false s'il recharge encore. */
  function tirer(p, i) {
    const P = p.defs[i]; if (p.etat === 'fini' || p.etat === 'gagne' || p.pieges[i] < P.recharge) return false;
    p.pieges[i] = 0; p.evts.push(['tir', i]); reagir(p, i, P.delai + P.actif + 0.04); return true;
  }
  /** Fausse alerte : le piège grince sans partir. */
  function feinter(p, i) {
    if (p.etat === 'fini' || p.etat === 'gagne' || p.fausse < p.attente) return false;
    p.fausse = 0; p.evts.push(['feinte', i]); reagir(p, i, 0.42); return true;
  }

  function avancer(p, dt) {
    p.t += dt; p.fausse += dt;
    for (let i = 0; i < 3; i++) p.pieges[i] += dt;
    if (p.etat === 'fini' || p.etat === 'gagne') return;
    if (p.etat === 'entre') { if (p.t > 0.5) { p.etat = 'marche'; p.t = 0; } return; }
    if (p.etat === 'mort' || p.etat === 'vole') {
      if (p.t > (p.etat === 'mort' ? 1.4 : 1.7)) {
        if (p.or <= 0) { p.etat = 'fini'; p.t = 0; p.evts.push(['fini']); } else if (p.morts >= p.quota) { p.etat = 'gagne'; p.t = 0; p.evts.push(['gagne']); } else placer(p);
      }
      return;
    }
    p.esquive = Math.max(0, p.esquive - dt); p.repos = Math.max(0, p.repos - dt);
    const h = HEROS[p.heros.type], i = p.etage, P = p.defs[i], n = niveau(p, i), debut = P.x - P.l / 2, fin = P.x + P.l / 2;
    if (p.pause == null && p.x >= debut - 20) { // il se méfie : il s'arrête devant, puis file
      p.pause = h.pause || (!h.fonce && (n === 1 || (n >= 3 && alea(p) < 0.5))) ? 0.35 + alea(p) * 0.8 : 0;
      if (p.pause) { p.elan = true; p.evts.push(['doute', i]); }
    }
    if (p.pause > 0) p.pause = Math.max(0, p.pause - dt);
    else p.x += vitesse(p) * (p.elan && p.x < fin ? (h.fonce ? 1.15 : n === 1 ? 1.5 : 1.15) : 1) * dt;
    const t = p.pieges[i];
    if (p.esquive <= 0 && t >= P.delai && t < P.delai + P.actif && p.x > debut && p.x < fin) {
      p.heros.pv--;
      // Il retient ce qui l'a touché et oublie un peu le reste, de moins en moins.
      const oubli = Math.max(0, 0.3 - p.morts * 0.04 - p.nuit * 0.02);
      p.savoir = p.savoir.map((s, k) => (k === i ? Math.min(4, (p.lecon === 1 ? Math.floor(s) : s) + p.lecon) : Math.max(0, s - oubli)));
      if (p.heros.pv > 0) { p.esquive = 0.9; p.pause = 0; p.evts.push(['touche', i]); return; }
      p.etat = 'mort'; p.t = 0; p.cause = i; p.morts++; p.evts.push(['mort', i]);
      // Trio : trois victimes de suite avec trois pièges différents, et toute la troupe panique et oublie.
      p.serie = [...p.serie, i].slice(-3);
      if (new Set(p.serie).size === 3) { p.serie = []; p.trios++; p.savoir = p.savoir.map((s) => Math.max(0, s - 0.7)); p.evts.push(['trio']); }
      return;
    }
    if (p.x > LARGEUR + 10) {
      if (p.etage === 2) { p.etat = 'vole'; p.t = 0; p.or--; p.evts.push(['vole']); } else { p.etage++; p.x = -10; p.pause = null; p.elan = false; p.evts.push(['etage']); }
    }
  }
  /** Étoiles d'une nuit gagnée : une par coffre gardé, trois au plus. Le coffre secret donne droit à une erreur. */
  const etoiles = (p) => Math.max(1, Math.min(3, p.or));
  /** Trois améliorations au choix, parmi celles qu'on peut encore prendre. */
  function choix(amelios, hasard = Math.random) {
    return Object.keys(AMELIOS).filter((k) => (amelios[k] ?? 0) < AMELIOS[k].max).map((k) => [hasard(), k]).sort((a, b) => a[0] - b[0]).slice(0, 3).map((x) => x[1]);
  }
  racine.Mechant = { LARGEUR, PIEGES, OR, HEROS, NUITS, AMELIOS, FAUSSE, creer, tirer, feinter, avancer, niveau, vitesse, etoiles, choix };
})(globalThis);
