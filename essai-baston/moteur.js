// Règles, sans écran. Terrain de 0 (camp 0, le joueur) à LONG (camp 1).
globalThis.Moteur = (() => {
  const LONG = 1000, BORD = 95, PLACES = 7, NIVEAUX = 10, BASE = 1000, SIEGE = 150, JAUGE = 12, ARRIVEE = 1.1;
  // La bête donne le corps.
  const BETES = {
    dino: { nom: 'Dino', dit: 'Frappe fort', vie: 80, degats: 21, delai: 0.95, vitesse: 56, large: 44, nb: 1, taille: 1.12 },
    mam: { nom: 'Mammouth', dit: 'Très solide, mais lent', vie: 165, degats: 15, delai: 1.25, vitesse: 40, large: 58, nb: 1, taille: 1.4 },
    homme: { nom: 'Homme des cavernes', dit: 'Frappe très vite', vie: 72, degats: 12, delai: 0.5, vitesse: 60, large: 36, nb: 1, taille: 1.08 },
    poule: { nom: 'Poule', dit: 'Arrive par trois', vie: 36, degats: 9, delai: 0.75, vitesse: 72, large: 26, nb: 3, taille: 0.7 },
  };
  // L'objet donne la façon de se battre. Chacun bat le suivant : armure > fusée > canon > disco > armure.
  const OBJETS = {
    armure: { nom: 'Armure', dit: 'encaisse les coups et arrête les fusées', vie: 1.6, degats: 1, delai: 1, vitesse: 0.9, portee: 44, bat: 'fusee' },
    canon: { nom: 'Canon', dit: 'tire de loin sur tout un groupe', vie: 0.7, degats: 1.05, delai: 1.6, vitesse: 0.85, portee: 210, bat: 'disco' },
    disco: { nom: 'Boule disco', dit: 'fait danser les ennemis, qui ne se battent plus', vie: 1.05, degats: 0.68, delai: 1.3, vitesse: 1, portee: 95, bat: 'armure' },
    fusee: { nom: 'Fusée', dit: 'passe au-dessus des autres pour attaquer les canons', vie: 1.05, degats: 1.45, delai: 1, vitesse: 1.9, portee: 44, bat: 'canon' },
  };
  const NOMS = {
    dino_armure: 'Sire Rex', dino_canon: 'Rextank', dino_disco: 'Disco Rex', dino_fusee: 'Turbo Rex',
    mam_armure: 'Lord Mammouth', mam_canon: 'Mammouchar', mam_disco: 'Mammouth Fever', mam_fusee: 'Mammouth Express',
    homme_armure: 'Chevalier Ougha', homme_canon: 'Ougha Boum', homme_disco: 'Ougha Danse', homme_fusee: 'Ougha Zoum',
    poule_armure: 'Poules de fer', poule_canon: 'Cot Cot Boum', poule_disco: 'Poules Party', poule_fusee: 'Poulets rôtis',
  };
  const B = Object.keys(BETES), O = Object.keys(OBJETS), TOUS = B.flatMap((b) => O.map((o) => `${b}_${o}`)), FORT = 1.6;
  const camp = () => ({ vie: BASE, max: BASE, tapis: [], arrive: 0, sacs: { bete: [], objet: [] }, sortie: [], jauge: 0, tues: 0, crees: 0 });
  const neuf = (niveau = 1, alea = Math.random) => { const j = { niveau, camps: [camp(), camp()], u: [], tirs: [], t: 0, id: 0, fin: null, ia: { t: 2.5 }, alea }; for (const n of [0, 1]) for (let i = 0; i < 4; i++) livrer(j, n); return j; };
  const compte = (c, g) => c.tapis.filter((x) => x.g === g).length;
  // Tirage par sacs : chaque chose revient régulièrement, et le tapis garde toujours de quoi mélanger.
  function livrer(j, n) {
    const c = j.camps[n]; if (c.tapis.length >= PLACES) return false;
    const a = compte(c, 'bete'), b = compte(c, 'objet'), g = a >= 4 || a > b + 1 ? 'objet' : b >= 4 || b > a + 1 ? 'bete' : a === b ? (j.alea() < 0.5 ? 'bete' : 'objet') : a < b ? 'bete' : 'objet', s = c.sacs[g];
    if (!s.length) { s.push(...(g === 'bete' ? B : O)); for (let i = s.length - 1; i > 0; i--) { const k = Math.floor(j.alea() * (i + 1)); [s[i], s[k]] = [s[k], s[i]]; } }
    c.tapis.push({ id: ++j.id, g, n: s.pop() }); return true;
  }
  function fusionner(j, n, ia, ib) {
    const c = j.camps[n], x = c.tapis.find((q) => q.id === ia), y = c.tapis.find((q) => q.id === ib); if (j.fin || !x || !y || x.g === y.g) return null;
    const [b, o] = x.g === 'bete' ? [x.n, y.n] : [y.n, x.n]; c.tapis = c.tapis.filter((q) => q !== x && q !== y); for (let i = 0; i < BETES[b].nb; i++) c.sortie.push([b, o]); c.crees++; c.jauge = Math.min(JAUGE, c.jauge + 1); return `${b}_${o}`;
  }
  const stats = (b, o) => { const x = BETES[b], y = OBJETS[o]; return { vie: x.vie * y.vie, degats: (o === 'disco' ? x.degats / x.delai : x.degats) * y.degats, delai: o === 'disco' ? y.delai : x.delai * y.delai, vitesse: x.vitesse * y.vitesse, portee: y.portee, large: x.large }; };
  function poser(j, n, b, o, x = entree(n)) { const s = stats(b, o), v = { id: ++j.id, camp: n, b, o, ...s, max: s.vie, x, attente: 0, coup: 0, touche: 0, marche: 0, danse: 0, repos: 0, vol: 0 }; j.u.push(v); return v; }
  // Pouvoir : tous les ennemis présents deviennent des poules. Ils gardent leur objet.
  function poulettes(j, n) { const c = j.camps[n]; if (j.fin || c.jauge < JAUGE) return null; c.jauge = 0; const l = j.u.filter((v) => v.camp !== n && v.b !== 'poule'); for (const v of l) { const s = stats('poule', v.o), r = v.vie / v.max; Object.assign(v, s, { b: 'poule', max: s.vie, vie: s.vie * r }); } return l; }
  const sens = (n) => (n ? -1 : 1), entree = (n) => (n ? LONG - BORD : BORD);
  const bonus = (a, b) => (OBJETS[a].bat === b ? FORT : 1);
  function blesser(j, v, d, o, ev) { if (v.mort) return; const f = bonus(o, v.o); v.vie -= d * f; v.touche = 0.14; if (f > 1) ev.push({ e: 'fort', x: v.x, camp: v.camp, b: v.b }); if (v.vie <= 0) { v.mort = true; j.camps[1 - v.camp].tues++; ev.push({ e: 'mort', x: v.x, camp: v.camp, b: v.b, o: v.o }); } }
  const rage = (j) => 1 + Math.max(0, j.t - 90) / 45;
  const perdu = (j, n, ev) => { j.fin = n ? 'gagne' : 'perdu'; ev.push({ e: j.fin }); };
  function frapperBase(j, n, d, ev) { const c = j.camps[n]; if (j.fin) return; c.vie = Math.max(0, c.vie - d * rage(j)); ev.push({ e: 'base', camp: n }); if (!c.vie) perdu(j, n, ev); }
  const front = (j) => { const a = Math.max(BORD, ...j.u.filter((v) => !v.camp).map((v) => v.x)), b = Math.min(LONG - BORD, ...j.u.filter((v) => v.camp).map((v) => v.x)); return (a + b) / 2; };
  // Après SIEGE secondes, la base du camp qui recule s'abîme seule : aucune partie sans fin.
  function siege(j, dt, ev) { if (j.t < SIEGE) return; const f = front(j) - LONG / 2, n = f >= 0 ? 1 : 0, c = j.camps[n]; c.vie = Math.max(0, c.vie - c.max * dt * (0.004 + (Math.abs(f) / 400) * 0.02) * (1 + (j.t - SIEGE) / 60)); if (!c.vie) perdu(j, n, ev); }
  function cible(v, adv, s) {
    const devant = adv.filter((a) => (a.x - v.x) * s > -24); let l = devant;
    // La fusée survole tout le monde jusqu'au premier canon, sauf si une armure lui barre la route.
    if (v.o === 'fusee') { const mur = Math.min(Infinity, ...devant.filter((a) => a.o === 'armure').map((a) => (a.x - v.x) * s)), c = devant.filter((a) => a.o === 'canon' && (a.x - v.x) * s < mur); if (c.length) l = c; }
    let c = null, e = Infinity; for (const a of l) { const q = Math.max(0, (a.x - v.x) * s - (a.large + v.large) / 2 + 34); if (q < e) { e = q; c = a; } } return [c, e, l !== devant];
  }
  function avancer(j, dt) {
    const ev = []; if (j.fin) return ev; j.t += dt; ordi(j, dt, ev); siege(j, dt, ev); if (j.fin) return ev;
    j.camps.forEach((c, n) => {
      c.arrive += (dt * (n ? richesse(j) : 1)) / ARRIVEE; if (c.arrive >= 1) { if (livrer(j, n)) { c.arrive = 0; ev.push({ e: 'arrive', camp: n }); } else c.arrive = 1; }
      if (c.sortie.length) { const [b, o] = c.sortie[0]; if (!j.u.some((v) => v.camp === n && Math.abs(v.x - entree(n)) < (b === 'poule' ? 22 : 30))) { c.sortie.shift(); poser(j, n, b, o); ev.push({ e: 'sort', camp: n, b, o }); } }
    });
    for (const n of [0, 1]) {
      const s = sens(n), l = j.u.filter((v) => v.camp === n && !v.mort).sort((a, b) => (b.x - a.x) * s), adv = j.u.filter((v) => v.camp !== n && !v.mort);
      l.forEach((v, i) => {
        v.coup = Math.max(0, v.coup - dt * 4); v.touche = Math.max(0, v.touche - dt); v.bouge = false; v.repos = Math.max(0, v.repos - dt); if (v.danse > 0) { v.danse -= dt; v.vol = Math.max(0, v.vol - dt * 4); return; } v.attente -= dt;
        const [c, e, survole] = cible(v, adv, s), eb = (entree(1 - n) - v.x) * s; v.vol = Math.max(0, Math.min(1, v.vol + (survole && e > 50 ? dt : -dt) * 4));
        // On ne suit que les alliés de même portée ou plus courte : la mêlée passe devant les canons.
        let suit = false; for (let k = i - 1; k >= 0 && !suit; k--) { const d = l[k]; suit = d.portee <= v.portee && (v.o !== 'fusee' || d.o === 'fusee') && (d.x - v.x) * s < (v.large + d.large) / 2 * 0.8; }
        if (!(c && e < Math.max(36, v.portee - 6)) && !suit && eb > Math.max(8, v.portee - 40)) { v.x += s * v.vitesse * dt; v.marche += v.vitesse * dt; v.bouge = true; }
        const vise = c && e < v.portee ? c : null, base = !vise && eb < v.portee + 8; if (!(vise || base) || v.attente > 0) return;
        v.attente = v.delai; v.coup = 1;
        if (v.o === 'canon') { j.tirs.push({ camp: n, b: v.b, x: v.x + s * 14, c: vise, cx: vise ? vise.x : entree(1 - n), base: base ? 1 - n : null, d: v.degats, t: 0, dur: 0.34 }); ev.push({ e: 'tir', b: v.b }); return; }
        if (v.o === 'disco') { ev.push({ e: 'disco', x: v.x, camp: n, b: v.b }); for (const a of adv) { const q = (a.x - v.x) * s; if (q > -30 && q < v.portee + 34 && !a.mort) { blesser(j, a, v.degats, 'disco', ev); if (a.repos <= 0 && a.o !== 'canon') { a.danse = a.o === 'armure' ? 1.25 : 0.7; a.repos = 1.9; } } } if (base) frapperBase(j, 1 - n, v.degats * 1.4, ev); return; }
        ev.push({ e: 'coup', b: v.b, x: v.x + s * 20 }); if (vise) blesser(j, vise, v.degats, v.o, ev); else frapperBase(j, 1 - n, v.degats, ev);
      });
    }
    for (const q of j.tirs) { q.t += dt; if (q.c && !q.c.mort) q.cx = q.c.x; if (q.t < q.dur) continue; q.mort = true; if (q.base !== null) frapperBase(j, q.base, q.d, ev); else { ev.push({ e: 'boum', x: q.cx }); for (const v of j.u) if (v.camp !== q.camp && !v.mort && Math.abs(v.x - q.cx) < 46) blesser(j, v, q.d * (v === q.c ? 1 : 0.55), 'canon', ev); } }
    j.u = j.u.filter((v) => !v.mort); j.tirs = j.tirs.filter((q) => !q.mort); return ev;
  }
  // L'ordi joue avec le même tapis. Le niveau change la vitesse de son tapis, sa réflexion et la justesse de ses choix.
  const richesse = (j) => (j.niveau === 1 ? 0.42 : 0.56 + 0.05 * (j.niveau - 1)), contre = (o) => O.find((x) => OBJETS[x].bat === o);
  function ordi(j, dt, ev) {
    const c = j.camps[1], I = j.ia; I.t -= dt; if (I.t > 0) return; I.t = Math.max(0.5, 2.6 - 0.2 * j.niveau) * (0.8 + j.alea() * 0.4);
    const eux = j.u.filter((v) => !v.camp); if (j.niveau > 2 && c.jauge >= JAUGE && eux.filter((v) => v.b !== 'poule').length >= 3) { const l = poulettes(j, 1); if (l) ev.push({ e: 'poulettes', camp: 1, l }); return; }
    const p = choisir(j, 1, j.alea() < 0.1 * j.niveau); if (p) fusionner(j, 1, p[0], p[1]);
  }
  // Meilleur mélange possible sur le tapis : contrer ce qui est en face, garder un mur devant.
  function choisir(j, n, malin) {
    const c = j.camps[n], b = c.tapis.filter((x) => x.g === 'bete'), o = c.tapis.filter((x) => x.g === 'objet'); if (!b.length || !o.length) return null;
    if (!malin) return [b[Math.floor(j.alea() * b.length)].id, o[Math.floor(j.alea() * o.length)].id];
    const eux = j.u.filter((v) => v.camp !== n), nous = j.u.filter((v) => v.camp === n), poids = (k) => eux.filter((v) => v.o === k).reduce((q, v) => q + v.vie, 0), murs = nous.filter((v) => v.o === 'armure' || v.o === 'disco').length; let m = null, best = -Infinity;
    for (const x of o) for (const y of b) { let s = poids(OBJETS[x.n].bat) / 60 - poids(contre(x.n)) / 80; if (!murs && x.n === 'armure') s += 1.5; if (!murs && x.n === 'canon') s -= 1; if (x.n === 'armure' && y.n === 'mam') s += 0.6; if (x.n === 'canon' && y.n === 'dino') s += 0.4; if (s > best) { best = s; m = [y.id, x.id]; } } return m;
  }
  return { LONG, BORD, PLACES, NIVEAUX, BASE, SIEGE, JAUGE, BETES, OBJETS, NOMS, B, O, TOUS, neuf, livrer, fusionner, poulettes, poser, stats, bonus, front, avancer, choisir, contre, sens, entree };
})();
