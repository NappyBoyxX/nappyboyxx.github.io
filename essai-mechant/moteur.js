// Règles de l'essai « C'est toi le méchant », sans affichage. L'état est un objet simple, qu'un robot peut copier.
(function (racine) {
  const LARGEUR = 360;
  // x, l : centre et largeur de la zone ; delai avant de frapper ; actif : durée du coup ; recharge depuis l'appui.
  const PIEGES = [
    { nom: 'pics', x: 195, l: 78, delai: 0.08, actif: 0.28, recharge: 0.7 },
    { nom: 'presse', x: 165, l: 84, delai: 0.2, actif: 0.16, recharge: 0.7 },
    { nom: 'feu', x: 200, l: 112, delai: 0.28, actif: 0.4, recharge: 1.05 },
  ];
  const OR = 3;
  const alea = (p) => { p.graine = (p.graine * 1664525 + 1013904223) >>> 0; return p.graine / 4294967296; };
  const vitesse = (p) => 80 + Math.min(30, p.morts * 1.5);
  const niveau = (p, i) => Math.floor(p.savoir[i]);

  function creer(graine = Date.now() >>> 0) {
    const p = { graine, morts: 0, or: OR, savoir: [0, 0, 0], pieges: [9, 9, 9], etat: 'entre', t: 0, etage: 0, x: -10, pause: null, elan: false, esquive: 0, repos: 0, cause: -1, evts: [] };
    return p;
  }
  function entrer(p) { Object.assign(p, { etat: 'entre', t: 0, etage: 0, x: -10, pause: null, elan: false, esquive: 0, repos: 0, cause: -1 }); p.evts.push(['entre']); }

  /** Déclenche le piège i. Rend false s'il recharge encore. */
  function tirer(p, i) {
    if (p.etat === 'fini' || p.pieges[i] < PIEGES[i].recharge) return false;
    p.pieges[i] = 0; p.evts.push(['tir', i]);
    const n = niveau(p, i), P = PIEGES[i];
    // À partir de deux leçons, il réagit au déclic… mais il lui faut un instant avant de pouvoir recommencer.
    if (p.etat === 'marche' && p.etage === i && n >= 2 && p.repos <= 0) {
      const marge = n >= 3 ? 34 : 60;
      if (Math.abs(p.x - P.x) < P.l / 2 + marge && p.x < P.x + P.l / 2) {
        p.esquive = P.delai + P.actif + 0.04; p.repos = p.esquive + (n >= 4 ? 0.45 : 0.7); p.evts.push(['esquive', i]);
      }
    }
    return true;
  }

  function avancer(p, dt) {
    p.t += dt;
    for (let i = 0; i < 3; i++) p.pieges[i] += dt;
    if (p.etat === 'fini') return;
    if (p.etat === 'entre') { if (p.t > 0.5) { p.etat = 'marche'; p.t = 0; } return; }
    if (p.etat === 'mort' || p.etat === 'vole') {
      if (p.t > (p.etat === 'mort' ? 1.5 : 1.7)) { if (p.or <= 0) { p.etat = 'fini'; p.t = 0; p.evts.push(['fini']); } else entrer(p); }
      return;
    }
    p.esquive = Math.max(0, p.esquive - dt); p.repos = Math.max(0, p.repos - dt);
    const i = p.etage, P = PIEGES[i], n = niveau(p, i), debut = P.x - P.l / 2, fin = P.x + P.l / 2;
    if (p.pause == null && p.x >= debut - 20) { // il se méfie : il s'arrête devant, puis file
      p.pause = n === 1 || (n >= 3 && alea(p) < 0.5) ? 0.35 + alea(p) * 0.8 : 0;
      if (p.pause) { p.elan = true; p.evts.push(['doute', i]); }
    }
    if (p.pause > 0) p.pause = Math.max(0, p.pause - dt);
    else p.x += vitesse(p) * (p.elan && p.x < fin ? (n === 1 ? 1.6 : 1.15) : 1) * dt;
    const t = p.pieges[i];
    if (p.esquive <= 0 && t >= P.delai && t < P.delai + P.actif && p.x > debut && p.x < fin) {
      p.etat = 'mort'; p.t = 0; p.cause = i; p.morts++;
      // Il retient ce qui l'a tué et oublie un peu le reste : changer de piège paie, mais de moins en moins.
      const oubli = Math.max(0, 0.34 - p.morts * 0.03);
      p.savoir = p.savoir.map((s, k) => (k === i ? Math.min(4, Math.floor(s) + 1) : Math.max(0, s - oubli)));
      p.evts.push(['mort', i]); return;
    }
    if (p.x > LARGEUR + 10) {
      if (p.etage === 2) { p.etat = 'vole'; p.t = 0; p.or--; p.evts.push(['vole']); } else { p.etage++; p.x = -10; p.pause = null; p.elan = false; p.evts.push(['etage']); }
    }
  }
  racine.Mechant = { LARGEUR, PIEGES, OR, creer, tirer, avancer, niveau, vitesse };
})(globalThis);
