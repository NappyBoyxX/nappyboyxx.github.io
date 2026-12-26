// Règles, sans écran. La route est une suite de points espacés de PAS.
globalThis.Moteur = (() => {
  const L = 360, H = 560, PAS = 6, ECART = 30, MARGE = 16, DEPART = { x: 180, y: 22 }, FIN = { x: 180, y: 532 };
  const TOURS = {
    fleche: { portee: 78, degats: 1, delai: 0.5 },
    canon: { portee: 72, degats: 2, delai: 1.5, souffle: 34 },
    glace: { portee: 66, degats: 0, delai: 0, lent: 0.55 },
  };
  const BETES = {
    rond: { vie: 3, vitesse: 58, r: 11, coeurs: 1 },
    vif: { vie: 2, vitesse: 98, r: 9, coeurs: 1 },
    gros: { vie: 11, vitesse: 38, r: 17, coeurs: 2 },
  };
  const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const hasard = (g) => () => { g = (g + 0x6d2b79f5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  function neuf(graine) {
    const j = { graine, alea: hasard(graine), vague: 1, coeurs: 10, max: 860, tours: [], cailloux: [], gouttes: [], route: [{ ...DEPART }], choix: [], betes: [], tirs: [], file: [], phase: 'dessin', temps: 0, tues: 0 };
    if (graine === 1) { j.tours = [tour('fleche', 105, 190), tour('fleche', 255, 360)]; j.cailloux = [{ x: 262, y: 170, r: 20 }]; }
    else {
      j.tours = [tour('fleche', 90 + j.alea() * 180, 160 + j.alea() * 40), tour('fleche', 90 + j.alea() * 180, 350 + j.alea() * 40)];
      for (let i = 0; i < 2; i++) { const p = place(j, 62); if (p) j.cailloux.push({ ...p, r: 16 + j.alea() * 8 }); }
    }
    gouttes(j); return j;
  }
  const tour = (type, x, y) => ({ type, x, y, niveau: 1, attente: 0, angle: 0 });
  function place(j, ecart) {
    for (let i = 0; i < 200; i++) {
      const p = { x: 48 + j.alea() * (L - 96), y: 95 + j.alea() * (H - 190) };
      if ([...j.tours, ...j.cailloux, ...j.choix].every((t) => d(t, p) > ecart)) return p;
    }
    return null;
  }
  // Morceaux de craie à ramasser : loin des tours, pour hésiter entre tirer et grandir.
  function gouttes(j) {
    j.gouttes = [];
    for (let n = 0; n < 2; n++) {
      let mieux = null, score = -1;
      for (let i = 0; i < 25; i++) {
        const p = { x: 26 + j.alea() * (L - 52), y: 80 + j.alea() * (H - 160) };
        if (j.cailloux.some((c) => d(c, p) < c.r + 24) || j.tours.some((t) => d(t, p) < 44)) continue;
        const s = Math.min(150, ...j.tours.map((t) => d(t, p)), ...j.gouttes.map((g) => d(g, p)));
        if (s > score) { score = s; mieux = p; }
      }
      if (mieux) j.gouttes.push(mieux);
    }
  }
  const longueur = (r) => (r.length - 1) * PAS, reste = (j) => j.max - longueur(j.route), finie = (j) => d(j.route.at(-1), FIN) < PAS;
  function libre(j, p) {
    if (p.x < MARGE || p.x > L - MARGE || p.y < 14 || p.y > H - 14) return false;
    if (j.tours.some((t) => d(t, p) < 28) || j.cailloux.some((c) => d(c, p) < c.r + 11)) return false;
    const n = j.route.length - Math.ceil((ECART * 1.5) / PAS);
    for (let i = 0; i < n; i++) if (d(j.route[i], p) < ECART) return false;
    return true;
  }
  // Fait avancer le bout de la route vers le doigt ; revenir sur ses pas efface. Renvoie 'avance', 'bloque', 'vide', 'fini' ou ''.
  function tirer(j, cible) {
    let r = '';
    for (let k = 0; k < 200; k++) {
      const n = j.route.length;
      for (let i = Math.max(0, n - 16); i < n - 2; i++) if (d(j.route[i], cible) < PAS * 1.2 && d(j.route[i], cible) < d(j.route[n - 1], cible)) { j.route.length = i + 1; return 'avance'; }
      const b = j.route.at(-1), dist = d(b, cible);
      if (d(b, FIN) < PAS) return 'fini';
      if (dist < PAS) return r;
      if (reste(j) < PAS) return 'vide';
      const a = Math.atan2(cible.y - b.y, cible.x - b.x); let mis = false;
      for (const e of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.35, -1.35]) {
        const p = { x: b.x + Math.cos(a + e) * PAS, y: b.y + Math.sin(a + e) * PAS };
        if (d(p, cible) < dist - 0.5 && libre(j, p)) { j.route.push(p); mis = true; r = 'avance'; break; }
      }
      if (!mis) return 'bloque';
      if (d(j.route.at(-1), FIN) < 24 && reste(j) >= 24) { // aimant du château
        while (d(j.route.at(-1), FIN) >= PAS) { const q = j.route.at(-1), z = Math.atan2(FIN.y - q.y, FIN.x - q.x); j.route.push({ x: q.x + Math.cos(z) * PAS, y: q.y + Math.sin(z) * PAS }); }
        return 'fini';
      }
    }
    return r;
  }
  // Poser le doigt sur la route la reprend à cet endroit.
  function reprendre(j, p) {
    let m = -1, dm = 26; j.route.forEach((q, i) => { const e = d(q, p); if (e <= dm) { dm = e; m = i; } });
    if (m < 0) return false; j.route.length = m + 1; return true;
  }
  const prises = (j) => j.gouttes.filter((g) => j.route.some((p) => d(p, g) < 16));
  const portee = (t) => TOURS[t.type].portee * (1 + 0.1 * (t.niveau - 1));

  function troupe(v) {
    const l = [];
    for (let i = 0; i < 6 + v; i++) l.push(v >= 2 && i % 3 === 2 ? 'vif' : 'rond');
    for (let i = 0; i < Math.floor(v / 3); i++) l.splice(Math.floor((l.length * (i + 1)) / (Math.floor(v / 3) + 1)), 0, 'gros');
    return l;
  }
  function lancer(j) {
    if (j.phase !== 'dessin' || !finie(j)) return false;
    j.pris = prises(j).length; j.phase = 'vague'; j.file = troupe(j.vague); j.betes = []; j.tirs = []; j.prochain = 0; j.fuites = 0; j.tours.forEach((t) => { t.attente = 0; }); return true;
  }
  const point = (j, s) => { const i = Math.min(j.route.length - 1, Math.floor(s / PAS)), a = j.route[i], b = j.route[Math.min(j.route.length - 1, i + 1)], f = s / PAS - i; return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }; };
  // Un pas de temps fixe ; renvoie ce qui s'est passé, pour le son et les effets.
  function avancer(j, dt) {
    const ev = []; if (j.phase !== 'vague') return ev;
    j.temps += dt; j.prochain -= dt;
    if (j.file.length && j.prochain <= 0) { const type = j.file.shift(), b = BETES[type], vie = Math.round(b.vie * (1 + 0.16 * (j.vague - 1) + 0.012 * (j.vague - 1) ** 2)); j.betes.push({ type, vie, max: vie, s: 0, r: b.r, touche: 0, ...DEPART }); j.prochain = type === 'gros' ? 1.1 : 0.62; }
    for (const b of j.betes) {
      const froid = j.tours.some((t) => t.type === 'glace' && d(t, b) < portee(t)); b.froid = froid; b.touche = Math.max(0, b.touche - dt);
      const g = j.tours.filter((t) => t.type === 'glace' && d(t, b) < portee(t)).reduce((m, t) => Math.max(m, t.niveau), 0);
      b.s += BETES[b.type].vitesse * (froid ? TOURS.glace.lent - 0.06 * (g - 1) : 1) * dt; Object.assign(b, point(j, b.s));
      if (b.s >= longueur(j.route)) { b.mort = true; j.coeurs -= BETES[b.type].coeurs; j.fuites++; ev.push({ e: 'coeur', x: b.x, y: b.y }); }
    }
    for (const t of j.tours) {
      const T = TOURS[t.type]; if (!T.degats) continue; t.attente -= dt; t.recul = Math.max(0, (t.recul ?? 0) - dt * 6);
      let c = null; for (const b of j.betes) if (!b.mort && d(b, t) < portee(t) && (!c || b.s > c.s)) c = b;
      if (c) t.angle = Math.atan2(c.y - t.y, c.x - t.x);
      if (c && t.attente <= 0) { t.attente = T.delai; t.recul = 1; j.tirs.push({ type: t.type, x: t.x, y: t.y, c, degats: T.degats * (1 + 0.6 * (t.niveau - 1)) }); ev.push({ e: 'tir', type: t.type, x: t.x, y: t.y }); }
    }
    for (const q of j.tirs) {
      const v = q.type === 'canon' ? 260 : 460, e = d(q, q.c);
      if (e > v * dt) { q.x += ((q.c.x - q.x) / e) * v * dt; q.y += ((q.c.y - q.y) / e) * v * dt; continue; }
      q.fini = true; const S = TOURS[q.type].souffle, touches = S ? j.betes.filter((b) => !b.mort && d(b, q.c) < S) : q.c.mort ? [] : [q.c];
      if (S) ev.push({ e: 'boum', x: q.c.x, y: q.c.y });
      for (const b of touches) { b.vie -= q.degats; b.touche = 0.12; if (b.vie <= 0.001) { b.mort = true; j.tues++; ev.push({ e: 'mort', x: b.x, y: b.y, type: b.type }); } }
    }
    j.betes = j.betes.filter((b) => !b.mort); j.tirs = j.tirs.filter((q) => !q.fini);
    if (j.coeurs <= 0) { j.coeurs = 0; j.phase = 'perdu'; ev.push({ e: 'perdu' }); }
    else if (!j.file.length && !j.betes.length) { j.phase = 'choix'; j.max += 25 + 40 * j.pris; j.tirs = []; proposer(j); ev.push({ e: 'gagne', pris: j.pris }); }
    return ev;
  }
  // Trois renforts posés sur le tableau : deux tours neuves et une tour à renforcer.
  function proposer(j) {
    j.choix = []; const types = Object.keys(TOURS).map((t) => [j.alea(), t]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    if (j.vague === 1) types.splice(0, 3, 'canon', 'glace');
    for (let i = 0; i < 2 && j.tours.length < 9; i++) { const p = place(j, 74); if (p) j.choix.push(tour(types[i], p.x, p.y)); }
    const l = j.tours.map((t, i) => ({ t, i })).filter((x) => x.t.niveau < 4);
    while (j.choix.length < 3 && l.length) { const { t, i } = l.splice(Math.floor(j.alea() * l.length), 1)[0]; j.choix.push({ ...t, niveau: t.niveau + 1, sur: i }); }
  }
  function choisir(j, n) {
    const c = j.choix[n]; if (j.phase === 'choix' && c) { if (c.sur !== undefined) j.tours[c.sur].niveau++; else { j.tours.push(tour(c.type, c.x, c.y)); const k = j.route.findIndex((p) => d(p, c) < 28); if (k > 0) j.route.length = Math.max(1, k - 2); } }
    else if (j.phase !== 'choix' || j.choix.length) return false;
    j.choix = []; j.vague++; j.phase = 'dessin'; gouttes(j); return true;
  }
  return { L, H, PAS, DEPART, FIN, TOURS, BETES, neuf, tirer, reprendre, prises, portee, longueur, reste, finie, lancer, avancer, choisir, troupe, d, libre };
})();
