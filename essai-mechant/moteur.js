// Règles de « C'est toi le méchant », essai en trois nuits : plusieurs héros à la fois, un donjon par nuit. Sans affichage.
(function (racine) {
  const LARGEUR = 360, OR = 3, RAYON = 20; // rayon du boulet
  // l : largeur de la zone ; delai avant l'effet ; actif : durée ; recharge depuis l'appui.
  const TYPES = {
    pics: { nom: 'Pics', l: 78, delai: 0.08, actif: 0.28, recharge: 0.9, tue: true },
    presse: { nom: 'Presse', l: 84, delai: 0.2, actif: 0.16, recharge: 1, tue: true },
    feu: { nom: 'Gargouille', l: 112, delai: 0.28, actif: 0.45, recharge: 1.5, tue: true },
    trappe: { nom: 'Trappe', l: 70, delai: 0.05, actif: 0.35, recharge: 2.2 }, // fait tomber à l'étage du dessous, sonné
    colle: { nom: 'Colle', l: 100, delai: 0.1, actif: 1.6, recharge: 5 }, // ralentit et empêche d'esquiver
    boulet: { nom: 'Boulet', l: 40, delai: 0.35, actif: 1.65, recharge: 8, tue: true, v: 230 }, // roule vers les héros, sur tout l'étage
  };
  const HEROS = {
    naif: { nom: 'Le naïf', pv: 1, allure: 1, des: 2, repos: 0.8, marge: 55 },
    trouillard: { nom: 'Le trouillard', pv: 1, allure: 0.9, des: 1, repos: 1.1, marge: 65, pause: true },
    fonceur: { nom: 'Le fonceur', pv: 1, allure: 1.4, des: 2, repos: 0.8, marge: 45, fonce: true },
    costaud: { nom: 'Le costaud', pv: 2, allure: 0.8, des: 3, repos: 0.8, marge: 45 },
  };
  // pieges : [type, étage, x à l'écran]. vagues : [secondes après l'arrivée précédente, héros].
  const NUITS = [
    { nom: 'Les jumeaux', v: 95, pieges: [['pics', 0, 200], ['presse', 1, 150], ['feu', 2, 205]],
      vagues: [[0, 'naif'], [2.06, 'naif'], [0.87, 'fonceur'], [0.49, 'naif'], [2.6, 'trouillard'], [0.49, 'naif'], [2.06, 'naif'], [0.87, 'fonceur'], [0.49, 'naif'], [2.6, 'naif'], [0.49, 'fonceur'], [2.06, 'naif'], [0.87, 'trouillard'], [0.49, 'naif'], [2.6, 'fonceur'], [0.49, 'naif']] },
    { nom: 'Attention à la trappe', v: 82, pieges: [['trappe', 0, 215], ['pics', 1, 215], ['colle', 1, 95], ['presse', 2, 130]],
      vagues: [[0, 'naif'], [2.85, 'naif'], [1.2, 'naif'], [0.68, 'costaud'], [3.6, 'naif'], [0.68, 'trouillard'], [2.85, 'naif'], [1.2, 'fonceur'], [0.68, 'naif'], [3.6, 'naif'], [0.68, 'costaud'], [2.85, 'trouillard'], [1.2, 'naif'], [0.68, 'fonceur'], [3.6, 'naif'], [0.68, 'naif']] },
    { nom: 'Ça va rouler', v: 120, pieges: [['colle', 0, 110], ['feu', 0, 250], ['boulet', 1, 30], ['pics', 2, 100], ['presse', 2, 230]],
      vagues: [[0, 'naif'], [1.5, 'naif'], [0.63, 'fonceur'], [0.36, 'trouillard'], [1.9, 'costaud'], [0.36, 'naif'], [1.5, 'naif'], [0.63, 'fonceur'], [0.36, 'fonceur'], [1.9, 'costaud'], [0.36, 'trouillard'], [1.5, 'naif'], [0.63, 'fonceur'], [0.36, 'costaud'], [1.9, 'naif'], [0.36, 'naif'], [1.5, 'fonceur'], [0.63, 'trouillard'], [0.36, 'costaud'], [1.9, 'fonceur'], [0.36, 'fonceur'], [1.5, 'naif'], [0.63, 'naif'], [0.36, 'costaud']] },
  ];
  const alea = (p) => { p.graine = (p.graine * 1664525 + 1013904223) >>> 0; return p.graine / 4294967296; };
  /** Les héros avancent en zigzag : x est leur chemin parcouru dans l'étage ; ici, leur place à l'écran (et inversement). */
  const ecran = (etage, x) => (etage % 2 ? LARGEUR - x : x);
  const niveau = (p, type) => Math.min(4, Math.floor(p.savoir[type] ?? 0));
  const vitesse = (p, h) => NUITS[p.nuit - 1].v * HEROS[h.type].allure;

  function creer({ graine = Date.now() >>> 0, nuit = 1 } = {}) {
    const N = NUITS[nuit - 1];
    return { graine, nuit, etat: 'joue', t: 0, or: OR, orMax: OR, total: N.vagues.length, entres: 0, morts: 0, attente: 0.6, ids: 0, savoir: {}, heros: [], evts: [],
      pieges: N.pieges.map(([type, etage, x]) => ({ type, etage, x, chemin: ecran(etage, x), ...TYPES[type], t: 99, victimes: 0 })) };
  }
  /** Chemin parcouru par le boulet : il part de la sortie de l'étage et roule vers l'entrée. null s'il ne roule pas. */
  const boulet = (P) => (P.type === 'boulet' && P.t >= P.delai && P.t < P.delai + P.actif ? LARGEUR - 10 - (P.t - P.delai) * P.v : null);
  const esquiver = (p, h, k, duree) => {
    const H = HEROS[h.type], n = niveau(p, p.pieges[k].type);
    if (h.etat !== 'marche' || n < H.des || h.repos > 0 || h.colle > 0 || h.sonne > 0) return false;
    h.esquive = duree; h.repos = duree + (n >= 4 ? H.repos * 0.7 : H.repos); if (h.pause) h.pause = 0; if (H.fonce) h.elan = true; p.evts.push(['esquive', h.id, k]); return true;
  };
  /** Déclenche le piège k. Rend false s'il recharge encore. */
  function tirer(p, k) {
    const P = p.pieges[k]; if (p.etat !== 'joue' || !P || P.t < P.recharge) return false;
    P.t = 0; P.victimes = 0; p.evts.push(['tir', k]);
    if (P.type !== 'boulet' && P.type !== 'colle') for (const h of p.heros) if (h.etage === P.etage) {
      const marge = HEROS[h.type].marge * (niveau(p, P.type) >= 3 ? 0.6 : 1);
      if (Math.abs(h.x - P.chemin) < P.l / 2 + marge && h.x < P.chemin + P.l / 2) esquiver(p, h, k, P.delai + P.actif + 0.04);
    }
    return true;
  }
  function apprendre(p, type) { for (const k of Object.keys(p.savoir)) if (k !== type) p.savoir[k] = Math.max(0, p.savoir[k] - 0.15); p.savoir[type] = Math.min(4, (p.savoir[type] ?? 0) + 0.6); }
  function frapper(p, h, k) {
    const P = p.pieges[k]; h.pv--; apprendre(p, P.type);
    if (h.pv > 0) { h.esquive = 0.9; h.pause = 0; p.evts.push(['touche', h.id, k]); return; }
    h.etat = 'mort'; h.t = 0; h.cause = P.type; p.morts++; P.victimes++; p.evts.push(['mort', h.id, k]);
    if (P.victimes >= 2) { // coup multiple : les autres se figent de peur
      p.evts.push(['multi', P.victimes, k]); for (const o of p.heros) if (o.etat === 'marche') { o.sonne = Math.max(o.sonne, 1); }
    }
  }
  function avancerHeros(p, h, dt) {
    h.t += dt;
    if (h.etat === 'mort' || h.etat === 'vole') return;
    if (h.etat === 'tombe') { if (h.t >= 0.45) { h.etat = 'marche'; h.t = 0; h.x = LARGEUR - h.x; h.etage++; h.pause = 0; h.elan = false; h.sonne = 1.1; p.evts.push(['atterrit', h.id]); } return; }
    for (const c of ['esquive', 'repos', 'colle', 'sonne']) h[c] = Math.max(0, h[c] - dt);
    const H = HEROS[h.type];
    p.pieges.forEach((P, k) => { // il se méfie : il s'arrête devant un piège qu'il commence à connaître
      if (P.etage !== h.etage || P.type === 'boulet' || h.vus.includes(k) || h.x < P.chemin - P.l / 2 - 20) return;
      h.vus.push(k); if (h.x > P.chemin) return; const n = niveau(p, P.type);
      if (H.pause || (!H.fonce && n >= 1 && alea(p) < 0.5)) { h.pause = 0.3 + alea(p) * 0.7; h.elan = true; p.evts.push(['doute', h.id, k]); } else h.elan = false;
    });
    if (h.sonne <= 0) { if (h.pause > 0) h.pause = Math.max(0, h.pause - dt); else h.x += vitesse(p, h) * (h.colle > 0 ? 0.3 : h.elan ? 1.2 : 1) * dt; }
    for (let k = 0; k < p.pieges.length; k++) {
      const P = p.pieges[k]; if (P.etage !== h.etage || P.t < P.delai || P.t >= P.delai + P.actif) continue;
      if (P.type === 'boulet') {
        const b = boulet(P); if (h.esquive <= 0 && b > h.x && b - h.x < 60) esquiver(p, h, k, 0.5);
        if (h.esquive <= 0 && Math.abs(b - h.x) < RAYON) frapper(p, h, k);
      } else if (Math.abs(h.x - P.chemin) < P.l / 2) {
        if (P.type === 'colle') { if (h.colle <= 0 && h.esquive <= 0) p.evts.push(['colle', h.id, k]); if (h.esquive <= 0) h.colle = 0.35; } else if (h.esquive <= 0) {
          if (P.type === 'trappe') { h.etat = 'tombe'; h.t = 0; h.x = P.chemin; apprendre(p, 'trappe'); p.evts.push(['tombe', h.id, k]); return; }
          frapper(p, h, k);
        }
      }
      if (h.etat !== 'marche') return;
    }
    if (h.x > LARGEUR + 10) {
      if (h.etage === 2) { h.etat = 'vole'; h.t = 0; p.or = Math.max(0, p.or - 1); p.evts.push(['vole', h.id]); } else { h.etage++; h.x = -10; h.pause = 0; h.elan = false; p.evts.push(['etage', h.id]); }
    }
  }
  function avancer(p, dt) {
    p.t += dt; for (const P of p.pieges) P.t += dt;
    if (p.etat !== 'joue') return;
    const N = NUITS[p.nuit - 1]; p.attente -= dt;
    // Donjon vide : on n'attend pas la vague suivante.
    if (p.entres < p.total && (p.attente <= 0 || !p.heros.length && p.entres && p.attente > 0.8)) {
      if (p.attente > 0) p.attente = 0.8; else {
        const type = N.vagues[p.entres][1], pv = HEROS[type].pv, h = { id: ++p.ids, type, pv, pvMax: pv, etat: 'marche', t: 0, etage: 0, x: -10, pause: 0, elan: false, esquive: 0, repos: 0, colle: 0, sonne: 0, vus: [], cause: '' };
        p.heros.push(h); p.entres++; p.evts.push(['entre', h.id]); p.attente = p.entres < p.total ? N.vagues[p.entres][0] : 0;
      }
    }
    for (const h of p.heros) avancerHeros(p, h, dt);
    p.heros = p.heros.filter((h) => !(h.etat === 'mort' && h.t > 1.4) && !(h.etat === 'vole' && h.t > 1.6));
    if (p.or <= 0) { p.etat = 'fini'; p.t = 0; p.evts.push(['fini']); } else if (p.entres === p.total && !p.heros.length) { p.etat = 'gagne'; p.t = 0; p.evts.push(['gagne']); }
  }
  const etoiles = (p) => Math.max(1, Math.min(3, p.or));
  racine.Mechant = { LARGEUR, OR, RAYON, TYPES, HEROS, NUITS, creer, tirer, avancer, niveau, vitesse, ecran, boulet, etoiles };
})(globalThis);
