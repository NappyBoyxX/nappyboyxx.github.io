// Règles : on lance autant qu'on veut, mais un 1 annule le tour. S'arrêter après avoir rattrapé ou doublé un pion le renvoie au départ et fait rejouer.
(function (racine) {
  // Étoiles : on n'y est pas écrasé. Tremplins : s'y arrêter fait avancer de BOND cases.
  const CASES = 40, ABRIS = [4, 14, 25, 35], TREMPLINS = [8, 19, 30], BOND = 4, PRIX = 3, ELAN = 3;
  // Caramel : il part de la case `lave` et monte de `montee` cases au premier tour de table, puis d'une de plus à chaque fois ; qui est touché perd sa bouée et repart juste devant, puis la fois d'après il est éliminé.
  const MODES = { classique: {}, caramel: { lave: -4, montee: 2 }, chasse: { duree: 120 }, duo: {} };
  /** actifs : numéros des joueurs présents. En duo, 0 et 2 jouent contre 1 et 3. */
  function creer(mode = 'classique', actifs = [0, 1, 2, 3], premier = 0) {
    const p = { mode, actifs: [...actifs], pos: [0, 0, 0, 0], points: [0, 0, 0, 0], ecrases: [0, 0, 0, 0], rancune: [-1, -1, -1, -1], lave: MODES[mode].lave ?? null, montee: MODES[mode].montee ?? 0, bouees: [1, 1, 1, 1], sauves: [], noyes: [], tour: premier, total: 0, lancers: 0, gagnant: -1 };
    if (!actifs.includes(premier)) passer(p); return p;
  }
  const allies = (p, a, b) => a === b || (p.mode === 'duo' && a % 2 === b % 2);
  const ici = (p) => Math.min(CASES, p.pos[p.tour] + p.total);
  /** Case où l'on finit si on s'arrête maintenant, rebond compris. */
  const arrivee = (p) => (p.total && TREMPLINS.includes(ici(p)) ? ici(p) + BOND : ici(p));
  /** Pions qu'on écraserait en s'arrêtant maintenant. La case départ est un abri. */
  const cibles = (p) => (p.total ? p.actifs.filter((i) => !allies(p, i, p.tour) && p.pos[i] > p.pos[p.tour] && p.pos[i] <= arrivee(p) && !ABRIS.includes(p.pos[i])) : []);
  /** Joueur suivant. Rend les noyés si le caramel vient de monter. */
  function passer(p) {
    let noyes = [], boucle = false; const suivant = () => { do { p.tour = (p.tour + 1) % 4; if (!p.tour) boucle = true; } while (!p.actifs.includes(p.tour)); };
    p.total = 0; p.lancers = 0; suivant();
    if (boucle && p.lave !== null) {
      p.lave += p.montee++; const pris = p.actifs.filter((i) => p.pos[i] <= p.lave); p.avant = [...p.pos]; p.sauves = pris.filter((i) => p.bouees[i]); noyes = pris.filter((i) => !p.bouees[i]);
      p.sauves.forEach((i) => { p.bouees[i] = 0; p.pos[i] = Math.min(CASES - 1, p.lave + ELAN); });
      if (noyes.length === p.actifs.length) { const loin = Math.max(...noyes.map((i) => p.pos[i])), sauf = noyes.find((i) => p.pos[i] === loin); noyes = noyes.filter((i) => i !== sauf); }
      p.actifs = p.actifs.filter((i) => !noyes.includes(i)); p.noyes.push(...noyes);
      if (p.actifs.length === 1) p.gagnant = p.actifs[0]; if (!p.actifs.includes(p.tour)) suivant();
    }
    return noyes;
  }
  function lancer(p, d) {
    if (p.gagnant >= 0) return null; const qui = p.tour; p.lancers++;
    if (d === 1) { const perdu = p.total, noyes = passer(p); return { type: 'perdu', qui, perdu, noyes }; }
    p.total += d; if (ici(p) < CASES) return { type: 'avance', qui };
    if (p.mode === 'chasse') { p.points[qui] += PRIX; p.pos[qui] = 0; passer(p); return { type: 'couronne', qui }; }
    p.pos[qui] = CASES; p.total = 0; p.gagnant = qui; return { type: 'gagne', qui };
  }
  function arreter(p) {
    if (p.gagnant >= 0 || !p.total) return null; const qui = p.tour, ecrases = cibles(p), avant = ici(p), rebond = arrivee(p) > avant; p.pos[qui] = arrivee(p); const vengeance = ecrases.includes(p.rancune[qui]); if (vengeance) p.rancune[qui] = -1; ecrases.forEach((i) => { p.pos[i] = 0; p.rancune[i] = qui; }); p.points[qui] += ecrases.length + (vengeance ? 1 : 0); p.ecrases[qui] += ecrases.length; let noyes = [];
    if (ecrases.length) { p.total = 0; p.lancers = 0; } else noyes = passer(p); return { type: 'arret', qui, ecrases, avant, rebond, vengeance, noyes };
  }
  /** Fin du temps en Chasse : le plus de points, puis le plus avancé. */
  function finir(p) { if (p.gagnant < 0) p.gagnant = [...p.actifs].sort((a, b) => p.points[b] - p.points[a] || p.pos[b] - p.pos[a])[0]; return p.gagnant; }
  const vainqueurs = (p) => (p.gagnant < 0 ? [] : p.actifs.filter((i) => allies(p, i, p.gagnant)));
  /** Ordinateur : audace = total visé. Il s'arrête plus tôt s'il peut écraser, rebondir ou s'abriter. */
  function veutArreter(p, audace) { if (!p.total) return false; if (p.lave !== null && arrivee(p) <= p.lave + p.montee) return false; if ((cibles(p).length || arrivee(p) > ici(p) || ABRIS.includes(ici(p))) && p.total >= audace * 0.6) return true; const autres = Math.max(...p.actifs.filter((i) => !allies(p, i, p.tour)).map((i) => p.pos[i])); return p.total >= audace + (autres >= CASES - 8 ? 6 : 0); }
  racine.Encore = { CASES, ABRIS, TREMPLINS, BOND, PRIX, MODES, creer, allies, ici, arrivee, cibles, lancer, arreter, finir, vainqueurs, veutArreter };
})(globalThis);
