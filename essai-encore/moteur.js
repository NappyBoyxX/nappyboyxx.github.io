// Règles : on lance autant qu'on veut, mais un 1 annule le tour. S'arrêter après avoir rattrapé ou doublé un pion le renvoie au départ et fait rejouer.
(function (racine) {
  // Étoiles : on n'y est pas écrasé. Tremplins : s'y arrêter fait avancer de BOND cases.
  const CASES = 40, ABRIS = [4, 14, 25, 35], TREMPLINS = [8, 19, 30], BOND = 4;
  const creer = (joueurs = 4, premier = 0) => ({ pos: Array(joueurs).fill(0), tour: premier, total: 0, lancers: 0, gagnant: -1 });
  const ici = (p) => Math.min(CASES, p.pos[p.tour] + p.total);
  /** Case où l'on finit si on s'arrête maintenant, rebond compris. */
  const arrivee = (p) => (p.total && TREMPLINS.includes(ici(p)) ? ici(p) + BOND : ici(p));
  /** Pions qu'on écraserait en s'arrêtant maintenant. La case départ est un abri. */
  const cibles = (p) => (p.total ? p.pos.map((x, i) => i).filter((i) => i !== p.tour && p.pos[i] > p.pos[p.tour] && p.pos[i] <= arrivee(p) && !ABRIS.includes(p.pos[i])) : []);
  const passer = (p) => { p.tour = (p.tour + 1) % p.pos.length; p.total = 0; p.lancers = 0; };
  function lancer(p, d) {
    if (p.gagnant >= 0) return null; const qui = p.tour; p.lancers++;
    if (d === 1) { const perdu = p.total; passer(p); return { type: 'perdu', qui, perdu }; }
    p.total += d; if (ici(p) >= CASES) { p.pos[qui] = CASES; p.total = 0; p.gagnant = qui; return { type: 'gagne', qui }; }
    return { type: 'avance', qui };
  }
  function arreter(p) {
    if (p.gagnant >= 0 || !p.total) return null; const qui = p.tour, ecrases = cibles(p), avant = ici(p), rebond = arrivee(p) > avant; p.pos[qui] = arrivee(p); ecrases.forEach((i) => { p.pos[i] = 0; });
    if (ecrases.length) { p.total = 0; p.lancers = 0; } else passer(p); return { type: 'arret', qui, ecrases, avant, rebond };
  }
  /** Adversaires : audace = total visé. Ils s'arrêtent plus tôt s'ils peuvent écraser. */
  function veutArreter(p, audace) { if (!p.total) return false; if ((cibles(p).length || arrivee(p) > ici(p) || ABRIS.includes(ici(p))) && p.total >= audace * 0.6) return true; const autres = Math.max(...p.pos.filter((_, i) => i !== p.tour)); return p.total >= audace + (autres >= CASES - 8 ? 6 : 0); }
  racine.Encore = { CASES, ABRIS, TREMPLINS, BOND, creer, ici, arrivee, cibles, lancer, arreter, veutArreter };
})(globalThis);
