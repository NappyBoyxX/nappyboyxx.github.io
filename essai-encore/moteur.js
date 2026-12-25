// Règles : on lance autant qu'on veut, mais un 1 annule le tour. S'arrêter après avoir rattrapé ou doublé un pion le renvoie au départ et fait rejouer.
(function (racine) {
  const CASES = 40;
  const creer = (joueurs = 4, premier = 0) => ({ pos: Array(joueurs).fill(0), tour: premier, total: 0, lancers: 0, gagnant: -1 });
  const ici = (p) => Math.min(CASES, p.pos[p.tour] + p.total);
  /** Pions qu'on écraserait en s'arrêtant maintenant. La case départ est un abri. */
  const cibles = (p) => (p.total ? p.pos.map((x, i) => i).filter((i) => i !== p.tour && p.pos[i] > p.pos[p.tour] && p.pos[i] <= ici(p)) : []);
  const passer = (p) => { p.tour = (p.tour + 1) % p.pos.length; p.total = 0; p.lancers = 0; };
  function lancer(p, d) {
    if (p.gagnant >= 0) return null; const qui = p.tour; p.lancers++;
    if (d === 1) { const perdu = p.total; passer(p); return { type: 'perdu', qui, perdu }; }
    p.total += d; if (ici(p) >= CASES) { p.pos[qui] = CASES; p.total = 0; p.gagnant = qui; return { type: 'gagne', qui }; }
    return { type: 'avance', qui };
  }
  function arreter(p) {
    if (p.gagnant >= 0 || !p.total) return null; const qui = p.tour, ecrases = cibles(p); p.pos[qui] = ici(p); ecrases.forEach((i) => { p.pos[i] = 0; });
    if (ecrases.length) { p.total = 0; p.lancers = 0; } else passer(p); return { type: 'arret', qui, ecrases };
  }
  /** Adversaires : audace = total visé. Ils s'arrêtent plus tôt s'ils peuvent écraser. */
  function veutArreter(p, audace) { if (!p.total) return false; if (cibles(p).length && p.total >= audace * 0.6) return true; const autres = Math.max(...p.pos.filter((_, i) => i !== p.tour)); return p.total >= audace + (autres >= CASES - 8 ? 6 : 0); }
  racine.Encore = { CASES, creer, ici, cibles, lancer, arreter, veutArreter };
})(globalThis);
