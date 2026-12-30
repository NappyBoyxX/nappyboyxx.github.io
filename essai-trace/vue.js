// Ce que le serveur envoie à chaque joueur, et comment le téléphone le relit. Chacun se voit à gauche, en bleu : le camp 1 reçoit tout en miroir.
globalThis.Vue = (() => {
  const M = globalThis.Moteur, ETATS = ['marche', 'approche', 'combat', 'garde', 'dodo'], SORTS = Object.keys(M.POUVOIRS), R = Math.round, mx = (x, c) => (c ? M.LX - x : x), md = (d, c) => (c ? Math.PI - d : d);
  /** Points [{x, y}] <-> liste plate de nombres, dans le sens du joueur. */
  const plat = (l, c) => l.flatMap((p) => [R(mx(p.x, c)), R(p.y)]), points = (a, c) => { const l = []; for (let i = 0; i + 1 < a.length; i += 2) l.push({ x: mx(a[i], c), y: a[i + 1] }); return l; };
  const carte = (t, c) => ({ id: t.id, nom: t.nom, rocs: t.rocs.map((q) => ({ ...q, x: mx(q.x, c) })), zones: t.zones.map((q) => ({ ...q, x: mx(q.x, c) })) });
  const UTILES = ['e', 'camp', 'par', 'dos', 'type', 'k', 'elan'];
  /** Un événement vu par le camp c. */
  function evenement(e, c) { const o = {}; for (const k of UTILES) if (e[k] !== undefined) o[k] = typeof e[k] === 'number' && k === 'elan' ? R(e[k] * 10) / 10 : e[k]; if (e.x !== undefined) { o.x = R(mx(e.x, c)); o.y = R(e.y); } if (e.dir !== undefined) o.dir = R(md(e.dir, c) * 10) / 10; if (c && e.camp < 2) o.camp = 1 - e.camp; if (c && (e.e === 'gagne' || e.e === 'perdu')) o.e = e.e === 'gagne' ? 'perdu' : 'gagne'; return o; }
  /** Photo de la partie pour le joueur (camp c, place par). */
  function coder(j, c, par) {
    const q = M.bourse(j, c, par), camp = (n) => { const a = j.camps[n]; return [R(a.vie), a.tues, a.dos, R(a.cafe * 10)]; };
    return { t: 'v', s: R(j.t * 100) / 100, c: [camp(c), camp(1 - c)], en: R(q.en * 100) / 100, re: SORTS.map((k) => R((q.rech[k] ?? 0) * 10) / 10), at: q.attend ? [M.JOUABLES.indexOf(q.attend.type), plat(q.attend.l.filter((_, i, l) => i % 3 === 0 || i === l.length - 1), c)] : 0,
      u: j.u.map((v) => { const a = [v.id, v.g, M.JOUABLES.indexOf(v.type), c ? 1 - v.camp : v.camp, v.par, R(mx(v.x, c)), R(v.y), R(md(v.dir, c) * 100), R(v.vie), ETATS.indexOf(v.etat), v.k, R(v.coup * 10), R(v.attente * 100), (v.touche > 0 ? 1 : 0) + (v.vif ? 2 : 0), R(v.elan * 10)]; if (v.sous) a.push(R(v.reste)); return a; }),
      p: j.pieces.map((p) => [p.id, R(mx(p.x, c)), R(p.y)]), m: j.mines.map((m) => [m.id, c ? 1 - m.camp : m.camp, R(mx(m.x, c)), R(m.y), R(m.t * 10) / 10]),
      f: j.tirs.map((f) => [c ? 1 - f.camp : f.camp, R(mx(f.x, c)), R(f.y), R(mx(f.cx, c)), R(f.cy), R(f.t * 100) / 100, f.dur, f.zone ? 1 : 0]), o: j.sorts.map((s) => [s.id, SORTS.indexOf(s.k), c ? 1 - s.camp : s.camp, R(mx(s.x, c)), R(s.y), R(s.t * 100) / 100, s.fait ? 1 : 0, R(md(s.dir ?? 0, c) * 100) / 100]) };
  }
  /** Met à jour la partie affichée j. Ce qui bouge glisse vers sa nouvelle place pendant « pas » secondes. par : ma place dans le camp. */
  function decoder(j, v, par, sieges, pas = 0.1) {
    j.t = v.s; v.c.forEach((a, n) => { const c = j.camps[n]; [c.vie, c.tues, c.dos] = a; c.cafe = a[3] / 10; }); const c = j.camps[0]; c.en = v.en; SORTS.forEach((k, i) => { c.rech[k] = v.re[i]; }); c.attend = v.at ? { type: M.JOUABLES[v.at[0]], l: points(v.at[1]) } : null;
    const vieux = new Map(j.u.map((u) => [u.id, u])); j.u = v.u.map((a) => { const [id, g, type, camp, p, x, y, dir, vie, etat, k, coup, attente, bits, elan, reste] = a, T = M.TROUPES[M.JOUABLES[type]], u = vieux.get(id) ?? { id, g, type: M.JOUABLES[type], camp, par: p, x, y, ey: 0, max: T.vie, m: 1, dodo: 0, marche: 0, touche: 0, chapeau: sieges?.find((s) => s.camp === camp && s.par === p)?.chapeau, autre: !camp && p !== par }; u.de = { x: u.x, y: u.y }; u.vers2 = { x, y }; u.pas = pas; u.glisse = 0; Object.assign(u, { dir: dir / 100, vie, etat: ETATS[etat], k, coup: coup / 10, attente: attente / 100, touche: bits & 1 ? 0.14 : 0, vif: !!(bits & 2), elan: elan / 10, sous: reste !== undefined, reste: reste ?? 0, l: j.chemins.get(g) ?? [] }); return u; });
    const og = new Set(j.u.map((u) => u.g)); for (const g of j.chemins.keys()) if (!og.has(g) && (j.vieuxg ??= new Map()).set(g, (j.vieuxg.get(g) ?? 0) + 1).get(g) > 30) { j.chemins.delete(g); j.vieuxg.delete(g); }
    j.pieces = v.p.map(([id, x, y]) => ({ id, x, y })); j.mines = v.m.map(([id, camp, x, y, t]) => ({ id, camp, x, y, t })); j.tirs = v.f.map(([camp, x, y, cx, cy, t, dur, z]) => ({ camp, x, y, cx, cy, t, dur, zone: z })); const os = new Map(j.sorts.map((s) => [s.id, s])); j.sorts = v.o.map(([id, k, camp, x, y, t, fait, dir]) => { const s = os.get(id) ?? { id, k: SORTS[k], camp, x, y }; s.de = { x: s.x, y: s.y }; s.vers2 = { x, y }; s.pas = pas; s.glisse = 0; return Object.assign(s, { t, fait: !!fait, dir }); });
  }
  /** Entre deux photos : on fait glisser, et les petites horloges avancent. */
  function glisser(j, dt) { for (const o of [...j.u, ...j.sorts]) { if (!o.de) continue; o.glisse += dt; const k = Math.min(1.3, o.glisse / o.pas), x = o.de.x + (o.vers2.x - o.de.x) * k, y = o.de.y + (o.vers2.y - o.de.y) * k; if (o.marche !== undefined) o.marche += Math.hypot(x - o.x, y - o.y); o.x = x; o.y = y; } for (const v of j.u) { v.attente -= dt; v.coup = Math.max(0, v.coup - dt * 4); v.touche = Math.max(0, v.touche - dt); } for (const o of [...j.sorts, ...j.mines]) o.t += dt; j.tirs = j.tirs.filter((f) => (f.t += dt) < f.dur); j.t += dt; }
  return { coder, decoder, glisser, evenement, plat, points, carte };
})();
