// Règles, sans écran. Terrain vu d'en haut, LX sur LY. Camp 0 à gauche (le joueur), camp 1 à droite.
globalThis.Moteur = (() => {
  const LX = 1000, LY = 400, VIE = 1000, PLEIN = 10, DUREE = 150, NIVEAUX = 5, LONGMAX = 2200, DOS = 2, PAS = 14;
  const BASES = [{ x: 62, y: 200, r: 46 }, { x: LX - 62, y: 200, r: 46 }], TOUR = { portee: 135, degats: 7, delai: 0.8 };
  const ROCS = [{ x: 385, y: 118, r: 50, d: 'rocher' }, { x: LX - 385, y: LY - 118, r: 50, d: 'rocher' }, { x: 525, y: 100, r: 32, d: 'arbre' }, { x: LX - 525, y: LY - 100, r: 32, d: 'arbre' }];
  const TROUPES = {
    tank: { nom: 'Costaud', prix: 3, nb: 1, vie: 135, degats: 17, delai: 0.8, vitesse: 56, portee: 44, vue: 85, h: 66 },
    canon: { nom: 'Canon', prix: 4, nb: 1, vie: 85, degats: 26, delai: 1.7, vitesse: 40, portee: 190, vue: 190, zone: 34, h: 72 },
    poule: { nom: 'Poules', prix: 3, nb: 3, vie: 32, degats: 8.5, delai: 0.6, vitesse: 122, portee: 34, vue: 95, fonce: true, h: 40 },
  };
  const camp = () => ({ vie: VIE, max: VIE, en: 5, attend: null, tour: 0, tues: 0, envois: 0, dos: 0 });
  const neuf = (niveau = 1, alea = Math.random) => ({ niveau, camps: [camp(), camp()], u: [], tirs: [], pieces: [], tp: 3, t: 0, id: 0, fin: null, ia: { t: 3 }, alea });
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), borne = (v, a, b) => Math.max(a, Math.min(b, v));
  const libre = (p) => { let x = borne(p.x, 16, LX - 16), y = borne(p.y, 26, LY - 12); for (const r of ROCS) { const d = Math.hypot(x - r.x, y - r.y), m = r.r + 12; if (d < m) { const a = d > 0.01 ? Math.atan2(y - r.y, x - r.x) : 1.5; x = r.x + Math.cos(a) * m; y = r.y + Math.sin(a) * m; } } return { x: borne(x, 16, LX - 16), y: borne(y, 26, LY - 12) }; };
  // Un trait qui coupe un rocher en deux passe d'un bord à l'autre : on ajoute l'arc qui en fait le tour.
  function ajouter(l, p) {
    const a = l.at(-1); if (a && dist(a, p) > PAS * 2.2) { const r = ROCS.reduce((m, o) => (dist(o, a) + dist(o, p) < dist(m, a) + dist(m, p) ? o : m)), R = r.r + 13, u = Math.atan2(a.y - r.y, a.x - r.x), d = ecart(u, Math.atan2(p.y - r.y, p.x - r.x)), n = Math.ceil((Math.abs(d) * R) / PAS); for (let i = 1; i < n; i++) l.push(libre({ x: r.x + Math.cos(u + (d * i) / n) * R, y: r.y + Math.sin(u + (d * i) / n) * R })); }
    l.push(p);
  }
  // Trait du doigt -> points réguliers, hors des rochers, longueur limitée.
  function chemin(depart, pts) { const l = []; let q = { x: depart.x, y: depart.y }, tot = 0; for (const p of pts) { for (let d = dist(q, p); d >= PAS && tot < LONGMAX; d = dist(q, p)) { q = { x: q.x + ((p.x - q.x) / d) * PAS, y: q.y + ((p.y - q.y) / d) * PAS }; ajouter(l, libre(q)); tot += PAS; } } return l; }
  const longueur = (l) => l.length * PAS, porte = (n) => ({ x: BASES[n].x + (n ? -44 : 44), y: BASES[n].y + 14 });
  // Envoi : part tout de suite si l'énergie suffit, sinon l'ordre attend (un seul à la fois, le dernier donné).
  function envoyer(j, n, type, pts) { const c = j.camps[n], l = chemin(porte(n), pts); if (j.fin || l.length < 4) return null; if (c.en < TROUPES[type].prix) { c.attend = { type, l }; return 'attend'; } sortir(j, n, type, l); return 'part'; }
  function sortir(j, n, type, l) { const c = j.camps[n], T = TROUPES[type], p = porte(n), g = ++j.id; c.en -= T.prix; c.envois++; c.attend = null; for (let i = 0; i < T.nb; i++) { const e = T.nb > 1 ? [[0, 0], [-16, 15], [-16, -15]][i] : [0, 0]; j.u.push({ id: ++j.id, g, camp: n, type, x: p.x + e[0] * (n ? -1 : 1), y: p.y + e[1], ey: e[1], vie: T.vie, max: T.vie, l, k: 0, dir: n ? Math.PI : 0, attente: 0, coup: 0, touche: 0, marche: 0, etat: 'marche' }); } j.trace = { camp: n, l, t: j.t }; }
  function devier(j, n, g, pts) { const l = j.u.filter((v) => v.g === g && v.camp === n); if (j.fin || !l.length) return false; const q = chemin(l[0], pts); if (q.length < 3) return false; for (const v of l) { v.l = q; v.k = 0; v.pres = Infinity; v.bloc = 0; v.ordre = 0.5; } return true; }
  const ecart = (a, b) => { let d = (b - a) % 6.283185; if (d > Math.PI) d -= 6.283185; if (d < -Math.PI) d += 6.283185; return d; };
  const tourner = (v, x, y, dt) => { const d = ecart(v.dir, Math.atan2(y - v.y, x - v.x)); v.dir += borne(d, -5 * dt, 5 * dt); return Math.abs(d); };
  // Dans le dos : le coup vient de derrière là où la victime regarde.
  const dansLeDos = (v, x, y) => Math.abs(ecart(v.dir, Math.atan2(y - v.y, x - v.x))) > 1.9;
  function blesser(j, v, d, x, y, ev) { if (v.mort) return; const dos = dansLeDos(v, x, y); if (dos) j.camps[1 - v.camp].dos++; v.vie -= d * (dos ? DOS : 1); v.touche = 0.14; ev.push({ e: 'touche', x: v.x, y: v.y, camp: v.camp, dos }); if (v.vie <= 0) { v.mort = true; j.camps[1 - v.camp].tues++; ev.push({ e: 'mort', x: v.x, y: v.y, camp: v.camp, type: v.type, dir: v.dir }); } }
  const perdu = (j, n, ev) => { if (j.fin) return; j.fin = n ? 'gagne' : 'perdu'; ev.push({ e: j.fin }); };
  function base(j, n, d, ev) { const c = j.camps[n]; if (j.fin) return; c.vie = Math.max(0, c.vie - d); ev.push({ e: 'base', camp: n }); if (!c.vie || j.t >= DUREE) perdu(j, n, ev); }
  const vitesse = (T, v, dt) => T.vitesse * dt * (v.etat === 'approche' ? 1.05 : 1);
  function aller(v, x, y, d) { const e = Math.hypot(x - v.x, y - v.y); if (e < 0.01) return; const p = libre({ x: v.x + ((x - v.x) / e) * Math.min(d, e), y: v.y + ((y - v.y) / e) * Math.min(d, e) });
    // Bloqué par un rocher : on glisse autour, du côté le plus court, sans changer d'avis en route.
    if (Math.hypot(p.x - v.x, p.y - v.y) < Math.min(d, e) * 0.6) { const r = ROCS.find((o) => dist(o, v) < o.r + 14); if (r) { const a = Math.atan2(v.y - r.y, v.x - r.x); if (!v.cote || v.roc !== r) { v.cote = ecart(a, Math.atan2(y - r.y, x - r.x)) >= 0 ? 1 : -1; v.roc = r; } const b = a + (v.cote * d) / (r.r + 13), q = libre({ x: r.x + Math.cos(b) * (r.r + 13), y: r.y + Math.sin(b) * (r.r + 13) }); p.x = q.x; p.y = q.y; } } else v.cote = 0;
    v.marche += Math.min(d, e); v.x = p.x; v.y = p.y; }
  function avancer(j, dt) {
    const ev = []; if (j.fin) return ev; j.t += dt;
    if (j.t >= DUREE && !j.prolonge) { const [a, b] = j.camps.map((c) => c.vie); if (Math.abs(a - b) > 0.5) { perdu(j, a > b ? 1 : 0, ev); return ev; } j.prolonge = true; ev.push({ e: 'prolonge' }); }
    ordi(j, dt);
    j.tp -= dt; if (j.tp <= 0) { j.tp = 6; if (j.pieces.length < 3) { const y = 45 + j.alea() * (LY - 80), p = libre({ x: 380 + j.alea() * 240, y }); j.pieces.push({ ...p, id: ++j.id }); ev.push({ e: 'piece' }); } }
    j.camps.forEach((c, n) => {
      c.en = Math.min(PLEIN, c.en + dt * 0.62 * (n ? force(j) : 1)); if (c.attend && c.en >= TROUPES[c.attend.type].prix) { ev.push({ e: 'part', camp: n }); sortir(j, n, c.attend.type, c.attend.l); }
      c.tour -= dt; if (c.tour <= 0) { let m = null, d = TOUR.portee; for (const v of j.u) if (v.camp !== n) { const e = dist(v, BASES[n]); if (e < d) { d = e; m = v; } } if (m) { c.tour = TOUR.delai; j.tirs.push({ camp: n, x: BASES[n].x, y: BASES[n].y - 62, c: m, cx: m.x, cy: m.y, d: TOUR.degats, t: 0, dur: 0.25 }); ev.push({ e: 'fleche' }); } }
    });
    for (const v of j.u) {
      if (v.mort) continue; const T = TROUPES[v.type]; v.attente -= dt; v.coup = Math.max(0, v.coup - dt * 4); v.touche = Math.max(0, v.touche - dt); v.ordre = Math.max(0, (v.ordre ?? 0) - dt);
      const court = v.k < v.l.length, B = BASES[1 - v.camp], db = dist(v, B) - B.r; let c = null, d = T.vue;
      // Les poules foncent tant que leur chemin n'est pas fini ; un nouvel ordre laisse aussi le temps de se dégager.
      if (!(court && (T.fonce || v.ordre > 0))) for (const a of j.u) if (a.camp !== v.camp && !a.mort) { const e = dist(a, v); if (e < d) { d = e; c = a; } }
      const surBase = !c && db < T.portee + (court ? -8 : 60) && !v.ordre;
      if (c || surBase) {
        const x = c ? c.x : B.x, y = c ? c.y : B.y, loin = c ? d : db, a = tourner(v, x, y, dt); if (loin > T.portee) { v.etat = 'approche'; aller(v, x, y, vitesse(T, v, dt)); } else { v.etat = 'combat'; if (v.attente <= 0 && a < 1) { v.attente = T.delai; v.coup = 1; if (T.zone) { j.tirs.push({ camp: v.camp, x: v.x, y: v.y - 40, ox: v.x, oy: v.y, c, cx: x, cy: y, base: c ? null : 1 - v.camp, d: T.degats, zone: T.zone, t: 0, dur: 0.4 }); ev.push({ e: 'tir' }); } else { ev.push({ e: 'coup', x: v.x, y: v.y }); if (c) blesser(j, c, T.degats, v.x, v.y, ev); else base(j, 1 - v.camp, T.degats, ev); } } }
      } else if (court) { v.etat = 'marche'; const p = v.l[v.k], x = p.x, y = borne(p.y + v.ey, 26, LY - 12); tourner(v, x, y, dt * 2); aller(v, x, y, T.vitesse * dt); if (Math.hypot(x - v.x, y - v.y) < 9 || (v.ey && dist(v, p) < 26)) { v.k++; v.bloc = 0; v.pres = Infinity; } else { const q = Math.hypot(x - v.x, y - v.y); if (q < (v.pres ?? Infinity) - 0.5) { v.pres = q; v.bloc = 0; } else if ((v.bloc = (v.bloc ?? 0) + dt) > (v.cote ? 3 : 0.35)) { v.k++; v.bloc = 0; v.pres = Infinity; } } } else v.etat = 'garde';
      if (v.etat !== 'garde' || true) for (const a of j.u) if (a !== v && a.camp === v.camp && !a.mort) { const e = dist(a, v), m = v.type === 'poule' && a.type === 'poule' ? 20 : 28; if (e < m && e > 0.01 && a.id < v.id) { const p = libre({ x: v.x + ((v.x - a.x) / e) * 40 * dt, y: v.y + ((v.y - a.y) / e) * 40 * dt }); v.x = p.x; v.y = p.y; } }
      for (const p of j.pieces) if (!p.pris && dist(p, v) < 30) { p.pris = true; const q = j.camps[v.camp]; q.en = Math.min(PLEIN, q.en + 1.5); ev.push({ e: 'pris', x: p.x, y: p.y, camp: v.camp }); }
    }
    for (const q of j.tirs) { q.t += dt; if (q.t < q.dur) continue; q.mort = true; if (q.base !== null && q.base !== undefined) { base(j, q.base, q.d, ev); continue; } if (!q.zone) { if (!q.c.mort) blesser(j, q.c, q.d, q.c.x + Math.cos(q.c.dir), q.c.y + Math.sin(q.c.dir), ev); continue; } ev.push({ e: 'boum', x: q.cx, y: q.cy }); for (const v of j.u) if (v.camp !== q.camp && !v.mort && Math.hypot(v.x - q.cx, v.y - q.cy) < q.zone) blesser(j, v, q.d, q.ox, q.oy, ev); }
    j.u = j.u.filter((v) => !v.mort); j.tirs = j.tirs.filter((q) => !q.mort); j.pieces = j.pieces.filter((p) => !p.pris); return ev;
  }
  // L'ordi trace aussi ses chemins. Le niveau change son énergie, sa vitesse et la part de choix réfléchis.
  const force = (j) => [0.4, 0.55, 0.76, 0.96, 1.15][j.niveau - 1];
  function ordi(j, dt) { const I = j.ia; I.t -= dt; if (I.t > 0) return; I.t = [3.5, 2.3, 1.6, 1.2, 0.8][j.niveau - 1] * (0.7 + j.alea() * 0.6); const p = penser(j, 1, j.alea() < [0, 0.3, 0.55, 0.8, 1][j.niveau - 1]); if (!p) return; if (p.g) devier(j, 1, p.g, p.pts); else envoyer(j, 1, p.type, p.pts); }
  function penser(j, n, malin) {
    const c = j.camps[n], moi = BASES[n], lui = BASES[1 - n], s = n ? -1 : 1, eux = j.u.filter((v) => v.camp !== n), nous = j.u.filter((v) => v.camp === n), h = (a) => a[Math.floor(j.alea() * a.length)], voie = (y) => [{ x: moi.x + s * 190, y }, { x: LX / 2, y }, { x: lui.x - s * 190, y }, { x: lui.x - s * 40, y: lui.y + (y - 200) * 0.2 }];
    if (!malin) return c.en < 4 ? null : { type: h(['tank', 'canon', 'poule', 'tank']), pts: voie(45 + j.alea() * (LY - 80)) };
    // Une troupe inactive repart vers la base d'en face.
    const oisif = nous.find((v) => v.etat === 'garde'); if (oisif) return { g: oisif.g, pts: [{ x: lui.x - s * 60, y: lui.y + 20 }] };
    const menace = eux.filter((v) => dist(v, moi) < 420).sort((a, b) => dist(a, moi) - dist(b, moi))[0];
    if (menace) { const dos = { x: menace.x - Math.cos(menace.dir) * 55, y: menace.y - Math.sin(menace.dir) * 55 }, cote = menace.y > 200 ? -1 : 1, contour = [{ x: menace.x + s * -40, y: borne(menace.y + cote * 75, 30, 385) }, dos]; const type = menace.type === 'canon' ? 'poule' : menace.type === 'poule' ? 'tank' : h(['canon', 'tank']); if (c.en < TROUPES[type].prix) return null; return { type, pts: type === 'canon' ? [{ x: moi.x + s * 90, y: menace.y }] : contour }; }
    if (c.en < 6) return null; const proche = j.pieces[0], y = [55, 200, 350].sort((a, b) => eux.filter((v) => Math.abs(v.y - a) < 80).length - eux.filter((v) => Math.abs(v.y - b) < 80).length + (j.alea() - 0.5))[0], l = voie(y); if (proche) l.splice(1, 1, { x: proche.x, y: proche.y });
    return { type: nous.some((v) => v.type === 'tank') ? h(['canon', 'poule', 'tank']) : h(['tank', 'tank', 'poule']), pts: l };
  }
  return { LX, LY, BASES, ROCS, TROUPES, PLEIN, DUREE, NIVEAUX, DOS, TOUR, neuf, chemin, longueur, porte, envoyer, devier, dansLeDos, avancer, penser, dist, libre };
})();
