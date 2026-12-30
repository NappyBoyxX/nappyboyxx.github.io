// Didacticiel jouable : une seule idée à la fois, avec le bon geste montré par un doigt et une réponse juste ou faux.
globalThis.Tuto = (() => {
  const G = Jeu, M = G.M, $ = (i) => document.getElementById(i), attendu = { x: 640, y: 225 }; let etape = -1, fini = () => {}, geste = null, cible = null, rate = 0, pose = 0;
  const dire = (k, bon) => { const z = $('conseil'); z.innerHTML = `<span>${T(k)}</span>`; z.className = bon === undefined ? '' : bon ? 'juste' : 'faux'; z.hidden = false; z.classList.remove('entree'); void z.offsetWidth; z.classList.add('entree'); };
  const moi = () => G.j.u.find((v) => !v.camp), arc = (a, pts) => { const l = [a]; for (const p of pts) { const q = l.at(-1), n = 14; for (let i = 1; i <= n; i++) l.push({ x: q.x + ((p.x - q.x) * i) / n, y: q.y + ((p.y - q.y) * i) / n }); } return l; };
  const ETAPES = [
    { debut(j) { j.pieces = [{ id: ++j.id, x: 340, y: 300 }]; dire('u_trace'); }, geste: () => (moi() ? null : arc(M.porte(0), [{ x: 200, y: 290 }, { x: 340, y: 302 }])), voir(j, l) { if (l.some((e) => e.e === 'pris' && !e.camp)) suivante('u_bravo1'); else { const v = moi(); if (v?.etat === 'garde' && j.pieces.length && !G.trait) { dire('u_retrace', false); geste = arc(v, [{ x: 340, y: 302 }]); } } } },
    { debut(j) { cible = { id: ++j.id, g: ++j.id, camp: 1, type: 'tank', x: attendu.x, y: attendu.y, ey: 0, vie: 60, max: 60, m: 1, dodo: 0, l: [], k: 0, dir: Math.PI, attente: 9, coup: 0, touche: 0, marche: 0, etat: 'garde', elan: 0, fige: true }; j.u.push(cible); dire('u_dos'); }, geste: () => { const v = moi(); return v && v.etat === 'garde' ? arc(v, [{ x: 480, y: 355 }, { x: 700, y: 355 }, { x: 760, y: 250 }, { x: 700, y: 226 }]) : null; },
      voir(j, l) { const c = l.find((e) => e.e === 'touche' && e.camp === 1); if (!c) { if (!moi()) M.envoyer(j, 0, 'tank', [{ x: 340, y: 300 }]); return; } if (c.dos) { cible.fige = false; cible.vie = 1; suivante('u_bravo2'); } else { rate++; cible.vie = cible.max; const v = moi(); if (v) { v.l = M.chemin(v, [{ x: 400, y: 330 }]); v.k = 0; v.ordre = 2.5; } dire('u_face', false); } } },
    { debut(j) { j.camps[0].en = 10; $('c-canon').classList.add('montre'); dire('u_canon'); }, geste: () => (G.type === 'canon' && !G.j.u.some((v) => v.type === 'canon') ? arc(M.porte(0), [{ x: 330, y: 240 }]) : null), voir(j) { if (G.type === 'canon' && !this.vu) { this.vu = true; $('c-canon').classList.remove('montre'); dire('u_canon2'); } if (j.u.some((v) => v.type === 'canon' && !v.camp)) suivante('u_bravo3'); } },
    { debut(j) { j.camps[0].en = 10; j.camps[1].vie = j.camps[1].max = 260; dire('u_base'); }, geste: () => (G.j.camps[0].envois < 3 ? arc(M.porte(0), [{ x: 500, y: 200 }, { x: 890, y: 200 }]) : null), voir(j) { if (j.camps[0].en < 5) j.camps[0].en += 0.02; } },
  ];
  function suivante(mot) { ETAPES[etape].fini = true; pose = 1.5; dire(mot, true); Son.sons.etoile(etape); }
  /** Lance le didacticiel ; suite() est appelée à la fin, gagné ou passé. */
  function lancer(suite) { fini = suite; G.neuve(1, { regle: null, tuto: true, carte: { id: 'terrain', nom: '', rocs: [{ x: 455, y: 215, r: 34, d: 'arbre' }], zones: [] } }); const j = G.j; j.ia.t = 1e9; j.tp = 1e9; j.camps[0].en = 10; j.t = -1e6; for (const e of ETAPES) { e.fini = false; e.vu = false; } etape = 0; rate = 0; geste = null; pose = 0; G.lancer(); ETAPES[0].debut(j); $('passer').hidden = false; }
  function arreter() { etape = -1; geste = null; $('conseil').hidden = true; $('passer').hidden = true; document.querySelectorAll('.montre').forEach((b) => b.classList.remove('montre')); }
  function terminer() { if (etape < 0) return; arreter(); G.memo.tuto = true; G.garder(); fini(); }
  /** Appelé par le jeu à chaque image avec les événements de la partie. */
  function suivre(l, dt) { if (etape < 0) return; const e = ETAPES[etape]; if (e.fini) { pose -= dt; geste = null; if (pose <= 0 && etape < ETAPES.length - 1) { etape++; ETAPES[etape].debut(G.j); } return; } const g = e.geste(); if (g) geste = g; else if (moi()?.etat === 'marche') geste = null; e.voir(G.j, l); }
  function dessiner(X, t, o) {
    if (etape < 0) return; if (etape === 1 && cible && G.j.u.includes(cible)) { const x = o.px(cible.x), y = o.py(cible.y), r = 92 * o.E, b = 1 + Math.sin(t * 5) * 0.05; for (const [a, col, k] of [[Math.PI, '#ff3b30', 'u_devant'], [0, '#43d64a', 'u_derriere']]) { X.globalAlpha = 0.32; X.fillStyle = col; X.beginPath(); X.moveTo(x, y); X.ellipse(x, y, r * b, r * b * 0.72, 0, a - (a ? 1.24 : 1.05), a + (a ? 1.24 : 1.05)); X.fill(); X.globalAlpha = 1; o.texte(T(k), x + Math.cos(a) * r * 1.0, y + r * 0.9, Math.max(13, 15 * o.E), col); } }
    if (geste && !G.trait && !G.fete) o.doigt(geste);
  }
  return { lancer, arreter, terminer, suivre, dessiner, get actif() { return etape >= 0; }, get etape() { return etape; } };
})();
