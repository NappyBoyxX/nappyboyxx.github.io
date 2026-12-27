// Règles, sans écran. Terrain de 0 (camp 0, le joueur) à LONG (camp 1).
globalThis.Moteur = (() => {
  const LONG = 1000, BORD = 95, FILE = 5, NIVEAUX = 10;
  // Chaque rôle bat le suivant : mêlée > tireur > costaud > mêlée.
  const ROLES = {
    melee: { prix: 15, vie: 60, degats: 13, delai: 0.8, vitesse: 62, portee: 58, large: 36, forme: 1.0, bat: 'tir' },
    tir: { prix: 25, vie: 38, degats: 11, delai: 1.0, vitesse: 56, portee: 165, large: 34, forme: 1.5, bat: 'gros' },
    gros: { prix: 85, vie: 235, degats: 36, delai: 1.25, vitesse: 44, portee: 46, large: 60, forme: 3.4, bat: 'melee' },
  };
  const AGES = [
    { nom: 'Préhistoire', force: 1, cout: 1, xp: 120, base: 1100, unites: { melee: 'Massue', tir: 'Lance-pierre', gros: 'Dino' }, tourelle: 'Catapulte', pouvoir: 'Pluie de rochers' },
    { nom: 'Moyen Âge', force: 2, cout: 1.8, xp: 420, base: 1800, unites: { melee: 'Chevalier', tir: 'Archère', gros: 'Cavalier' }, tourelle: 'Baliste', pouvoir: 'Pluie de flèches' },
    { nom: 'Temps modernes', force: 4, cout: 3.2, xp: 1250, base: 3000, unites: { melee: 'Soldat', tir: 'Fusil', gros: 'Char' }, tourelle: 'Mitrailleuse', pouvoir: 'Bombardement' },
    { nom: 'Futur', force: 8, cout: 5.8, xp: Infinity, base: 5000, unites: { melee: 'Sabre', tir: 'Laser', gros: 'Robot' }, tourelle: 'Canon laser', pouvoir: 'Rayon orbital' },
  ];
  const TOURELLE = { prix: 110, degats: 9, delai: 0.9, portee: 290 }, POUVOIR = 45, GAIN = 1.05, SIEGE = 210, RENTE = 4;
  const camp = () => ({ or: 60, xp: 0, age: 0, vie: AGES[0].base, max: AGES[0].base, file: [], forme: 0, tourelle: null, recharge: 20, tues: 0 });
  const neuf = (niveau = 1) => ({ niveau, camps: [camp(), camp()], u: [], tirs: [], pluie: [], t: 0, id: 0, fin: null, ia: { t: 1.5, plan: null }, alea: Math.random });
  const prix = (c, r) => Math.round(ROLES[r].prix * AGES[c.age].cout), prixTourelle = (c) => Math.round(TOURELLE.prix * AGES[c.age].cout);
  const xpFaut = (c) => AGES[c.age].xp;
  function acheter(j, n, r) { const c = j.camps[n], p = prix(c, r); if (j.fin || c.or < p || c.file.length >= FILE) return false; c.or -= p; c.file.push({ role: r, age: c.age }); return true; }
  const peutTourelle = (c) => !c.tourelle || c.tourelle.age < c.age;
  function tourelle(j, n) { const c = j.camps[n], p = prixTourelle(c); if (j.fin || !peutTourelle(c) || c.or < p) return false; c.or -= p; c.tourelle = { age: c.age, attente: 0.4, recul: 0 }; return true; }
  function evoluer(j, n) { const c = j.camps[n]; if (j.fin || c.age >= 3 || c.xp < xpFaut(c)) return false; c.xp -= xpFaut(c); c.age++; const m = AGES[c.age].base; c.vie = Math.min(m, Math.round((c.vie / c.max) * m + m * 0.1)); c.max = m; return true; }
  function pouvoir(j, n) { const c = j.camps[n]; if (j.fin || c.recharge > 0) return false; c.recharge = POUVOIR; for (let i = 0; i < 14; i++) j.pluie.push({ camp: n, age: c.age, x: 150 + ((i + j.alea()) / 14) * 700, dans: 0.25 + i * 0.13 + j.alea() * 0.1 }); return true; }
  const sens = (n) => (n ? -1 : 1), entree = (n) => (n ? LONG - BORD : BORD);
  function blesser(j, v, d, auteur, ev) {
    if (v.vie <= 0) return; v.vie -= d; v.touche = 0.14;
    if (v.vie <= 0) { v.mort = true; const g = j.camps[1 - v.camp], p = Math.round(ROLES[v.role].prix * AGES[v.age].cout), l = j.camps[v.camp]; g.or += Math.round(p * GAIN); g.xp += Math.round(p * 1.5); l.xp += Math.round(p * 0.5); g.tues++; ev.push({ e: 'mort', x: v.x, camp: v.camp, role: v.role, age: v.age, or: Math.round(p * GAIN) }); }
  }
  function frapperBase(j, n, d, ev) { const c = j.camps[n]; if (j.fin) return; c.vie = Math.max(0, c.vie - d * rage(j)); ev.push({ e: 'base', camp: n }); if (!c.vie) { j.fin = n ? 'gagne' : 'perdu'; ev.push({ e: j.fin }); } }
  // Passé deux minutes, les bases s'abîment de plus en plus vite : aucune partie ne s'éternise.
  const rage = (j) => 1 + Math.max(0, j.t - 120) / 45;
  // Après SIEGE secondes, la base du camp qui recule s'abîme seule.
  const front = (j) => { const a = Math.max(BORD, ...j.u.filter((v) => !v.camp).map((v) => v.x)), b = Math.min(LONG - BORD, ...j.u.filter((v) => v.camp).map((v) => v.x)); return (a + b) / 2; };
  function siege(j, dt, ev) { if (j.t < SIEGE) return; const f = front(j) - LONG / 2, n = f >= 0 ? 1 : 0, c = j.camps[n]; j.siege = n; c.vie = Math.max(0, c.vie - c.max * dt * (0.004 + (Math.abs(f) / 400) * 0.02) * (1 + (j.t - SIEGE) / 60)); if (!c.vie) { j.fin = n ? 'gagne' : 'perdu'; ev.push({ e: j.fin }); } }
  const bonus = (a, b) => (ROLES[a].bat === b ? 1.6 : 1);
  function avancer(j, dt) {
    const ev = []; if (j.fin) return ev; j.t += dt; ordi(j, dt, ev); siege(j, dt, ev); if (j.fin) return ev;
    j.camps.forEach((c, n) => {
      c.or += RENTE * AGES[c.age].cout * dt * (n ? richesse(j) : 1); c.recharge = Math.max(0, c.recharge - dt);
      if (c.file.length) { const f = c.file[0]; c.forme += dt / ROLES[f.role].forme; const place = !j.u.some((v) => v.camp === n && Math.abs(v.x - entree(n)) < 34); if (c.forme >= 1 && place) { c.file.shift(); c.forme = 0; const k = AGES[f.age].force, v = Math.round(ROLES[f.role].vie * k); j.u.push({ id: ++j.id, camp: n, role: f.role, age: f.age, x: entree(n), vie: v, max: v, degats: ROLES[f.role].degats * k, attente: 0, coup: 0, touche: 0, marche: 0 }); ev.push({ e: 'sort', camp: n, role: f.role }); } c.forme = Math.min(1, c.forme); } else c.forme = 0;
      const q = c.tourelle; if (q) { q.attente -= dt; q.recul = Math.max(0, q.recul - dt * 5); if (q.attente <= 0) { let m = null; for (const v of j.u) if (v.camp !== n && !v.mort) { const e = Math.abs(v.x - entree(n)); if (e < TOURELLE.portee && (!m || e < Math.abs(m.x - entree(n)))) m = v; } if (m) { q.attente = TOURELLE.delai; q.recul = 1; q.cible = m.x; j.tirs.push({ camp: n, age: q.age, x: entree(n) - sens(n) * 40, y: 150, c: m, d: TOURELLE.degats * AGES[q.age].force, gros: true, t: 0, dur: 0.35 }); ev.push({ e: 'tir', age: q.age, gros: true }); } } }
    });
    for (const n of [0, 1]) {
      const s = sens(n), l = j.u.filter((v) => v.camp === n && !v.mort).sort((a, b) => (b.x - a.x) * s), adv = j.u.filter((v) => v.camp !== n && !v.mort);
      l.forEach((v, i) => {
        const R = ROLES[v.role]; v.attente -= dt; v.coup = Math.max(0, v.coup - dt * 4); v.touche = Math.max(0, v.touche - dt); v.bouge = false;
        let c = null, e = Infinity; for (const a of adv) { const q = (a.x - v.x) * s - (ROLES[a.role].large) / 2 - R.large / 2 + 34; if (q < e) { e = q; c = a; } }
        const eb = (entree(1 - n) - v.x) * s, bute = c && e < 36, devant = l[i - 1], suit = devant && (devant.x - v.x) * s < (R.large + ROLES[devant.role].large) / 2;
        if (!bute && !suit && eb > 8 && !(R.portee > 100 && c && e < R.portee)) { v.x += s * R.vitesse * dt; v.marche += R.vitesse * dt; v.bouge = true; }
        const vise = c && e < R.portee ? c : null, base = !vise && eb < R.portee;
        if ((vise || base) && v.attente <= 0) {
          v.attente = R.delai; v.coup = 1; const d = v.degats * (vise ? bonus(v.role, vise.role) : v.role === 'gros' ? 1.3 : 1);
          if (v.role === 'tir' || (v.role === 'gros' && v.age === 2)) { j.tirs.push({ camp: n, age: v.age, x: v.x + s * 14, y: 34, c: vise, base: base ? 1 - n : null, d, t: 0, dur: v.age < 2 ? 0.3 : 0.14 }); ev.push({ e: 'tir', age: v.age }); }
          else { ev.push({ e: 'coup', role: v.role, x: v.x + s * 20 }); if (vise) { blesser(j, vise, d, v, ev); if (v.role === 'gros') for (const a of adv) if (a !== vise && Math.abs(a.x - vise.x) < 60) blesser(j, a, v.degats * 0.6 * bonus('gros', a.role), v, ev); } else frapperBase(j, 1 - n, d, ev); }
        }
      });
    }
    for (const q of j.tirs) { q.t += dt; if (q.t >= q.dur) { q.mort = true; if (q.c) { if (!q.c.mort) blesser(j, q.c, q.d, q, ev); ev.push({ e: 'touche', x: q.c.x, age: q.age }); } else if (q.base !== null && q.base !== undefined) frapperBase(j, q.base, q.d, ev); } }
    for (const p of j.pluie) { p.dans -= dt; if (p.dans <= 0) { p.mort = true; ev.push({ e: 'pluie', x: p.x, age: p.age, camp: p.camp }); for (const v of j.u) if (v.camp !== p.camp && !v.mort && Math.abs(v.x - p.x) < 48) blesser(j, v, 34 * AGES[p.age].force, p, ev); } }
    j.u = j.u.filter((v) => !v.mort); j.tirs = j.tirs.filter((q) => !q.mort); j.pluie = j.pluie.filter((p) => !p.mort); return ev;
  }
  // L'ordi paie comme le joueur ; le niveau change sa rente et sa vitesse de réflexion.
  const richesse = (j) => 0.5 + 0.15 * (j.niveau - 1);
  function ordi(j, dt, ev) {
    const c = j.camps[1], I = j.ia; I.t -= dt; if (I.t > 0) return; I.t = Math.max(0.25, 1.5 - 0.13 * j.niveau);
    if (c.age < 3 && c.xp >= xpFaut(c) * Math.max(1, 1.35 - 0.05 * j.niveau)) { if (evoluer(j, 1)) ev.push({ e: 'age', camp: 1 }); }
    const eux = j.u.filter((v) => v.camp === 0), nous = j.u.filter((v) => v.camp === 1);
    if (c.recharge <= 0 && eux.length >= 5 && eux.some((v) => v.x > 450)) { pouvoir(j, 1); ev.push({ e: 'pouvoir', camp: 1 }); return; }
    if (j.t > 50 && peutTourelle(c) && eux.some((v) => v.x > 620) && c.or >= prixTourelle(c) && j.alea() < 0.3) { tourelle(j, 1); return; }
    if (!I.plan) { const contre = { melee: 'gros', tir: 'melee', gros: 'tir' }, vu = eux.length ? eux[Math.floor(j.alea() * eux.length)].role : 'melee'; I.plan = j.alea() < 0.15 + 0.07 * j.niveau && eux.length ? contre[vu] : ['melee', 'melee', 'tir', 'tir', 'gros'][Math.floor(j.alea() * 5)]; if (I.plan === 'gros' && eux.some((v) => v.x > 700) && c.or < prix(c, 'gros') && !nous.length) I.plan = 'melee'; }
    if (c.file.length < 2 && acheter(j, 1, I.plan)) I.plan = null;
  }
  return { LONG, BORD, FILE, NIVEAUX, ROLES, AGES, POUVOIR, TOURELLE, neuf, prix, prixTourelle, xpFaut, acheter, peutTourelle, tourelle, evoluer, pouvoir, rage, front, SIEGE, avancer, sens, entree };
})();
