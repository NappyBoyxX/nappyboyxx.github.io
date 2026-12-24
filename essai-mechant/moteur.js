// Règles de « C'est toi le méchant », la nuit complète. Sans affichage : l'état est un objet simple, qu'un robot peut copier.
// Les héros vont de gauche à droite vers l'or. Deux pièges : 0 à gauche (pics), 1 à droite (presse).
(function (racine) {
  const LARGEUR = 360, OR = 3, XG = 108, XD = 246;
  const TYPES = {
    pics: { nom: 'Pics', l: 92, delai: 0.08, actif: 0.25, recharge: 2.2, niv: 0 },
    presse: { nom: 'Presse', l: 96, delai: 0.18, actif: 0.18, recharge: 2.2, niv: 0 },
  };
  // r : demi-largeur touchée par un piège ; or : pièces lâchées.
  const HEROS = {
    naif: { nom: 'Le naïf', pv: 1, allure: 1, r: 0, or: 2 },
    trouillard: { nom: 'Le trouillard', pv: 1, allure: 0.95, r: 0, or: 2, pause: true },
    fonceur: { nom: 'Le fonceur', pv: 1, allure: 1.6, r: 0, or: 3 },
    costaud: { nom: 'Le costaud', pv: 2, allure: 0.75, r: 6, or: 5 },
    tresor: { nom: 'Le porteur de trésor', pv: 1, allure: 1.75, r: 0, or: 25 },
    chef: { nom: 'Sire Gontran le Doré', pv: 12, allure: 0.42, r: 26, or: 60 },
  };
  const L = { n: 'naif', t: 'trouillard', f: 'fonceur', c: 'costaud', o: 'tresor', C: 'chef' };
  // Quatre actes. Une lettre = un héros ; espace = un vrai répit ; sans espace, ils se suivent de près.
  const ACTES = [
    { nom: 'Les curieux', v: 60, serre: 0.5, repit: 3, troupe: 'n nn nf nnn o nn' },
    { nom: 'Les malins', v: 66, serre: 0.5, repit: 2.8, troupe: 'tn nnf cn nff o tnn cnf' },
    { nom: 'La foule !', v: 73, serre: 0.3, repit: 2.9, troupe: 'nnnn fnf nnnnn o cnnf nnfnnf cnntfn nnnntnf', foule: true },
    { nom: 'Sire Gontran le Doré', v: 75, serre: 0.45, repit: 3.4, troupe: 'nnn C nn nf nnn tn cnf nnn fnf nn nnn cnf nnn', chef: true },
  ];
  // Achats, gardés d'une partie à l'autre. f reçoit les réglages et le niveau acheté.
  const ACHATS = {
    pics: { nom: 'Pics', textes: ['Zone plus large', 'Encore plus large', 'Tapis entier de pics'], prix: [60, 140, 260], f: (d, n) => { d.pieges[0].l += 14 * n; d.pieges[0].niv = n; } },
    presse: { nom: 'Presse', textes: ['Se recharge plus vite', 'Encore plus vite', 'Presse infernale'], prix: [60, 140, 260], f: (d, n) => { d.pieges[1].recharge *= 0.8 ** n; d.pieges[1].niv = n; } },
    coffre: { nom: 'Coffre', textes: ['Un coffre de plus', 'Encore un coffre'], prix: [100, 250], f: (d, n) => { d.or += n; } },
  };
  // Colère de Mamie : monte avec chaque victime en plus dans un coup groupé ; pleine, on touche Mamie et son boulet balaie le couloir.
  const COLERE = { parVictime: 0.105, delai: 0.75, v: 300, r: 30, chef: 2 };
  const BONUS = [0, 0, 5, 12, 25]; // pièces en plus pour 2, 3, 4 victimes ou davantage
  const alea = (p) => { p.graine = (p.graine * 1664525 + 1013904223) >>> 0; return p.graine / 4294967296; };
  const jauge = (P) => Math.min(1, P.t / (P.victimes >= 2 ? P.delai + P.actif + 0.12 : P.recharge));
  const pret = (P) => jauge(P) >= 1;
  const vitesse = (p, h) => ACTES[p.acte].v * HEROS[h.type].allure * (h.type === 'chef' && h.pv <= 4 ? 1.35 : 1);
  function vagues(k) { const A = ACTES[k], o = []; let r = 0; for (const c of A.troupe) if (c === ' ') r = A.repit; else { o.push([o.length ? r || A.serre : 0, L[c]]); r = 0; } return o; }

  function creer({ graine = Date.now() >>> 0, achats = {}, acte = 0 } = {}) {
    const p = { graine, etat: 'annonce', acte, t: 0, or: OR, pieces: 0, colere: 0, boulet: null, morts: 0, record: 0, ids: 0, heros: [], evts: [], pieges: ['pics', 'presse'].map((type, k) => ({ type, ...TYPES[type], x: k ? XD : XG, t: 99, victimes: 0 })) };
    equiper(p, achats, {}); p.orMax = p.or; entamer(p, acte); return p;
  }
  /** Applique les achats ; avant : ceux déjà appliqués à cette partie. */
  function equiper(p, achats, avant) {
    p.pieges.forEach((P) => Object.assign(P, TYPES[P.type])); const d = { pieges: p.pieges, or: 0 };
    for (const k in achats) ACHATS[k].f(d, achats[k]);
    const plus = (achats.coffre ?? 0) - (avant.coffre ?? 0); p.or += plus; p.orMax = (p.orMax ?? 0) + plus;
  }
  function entamer(p, k) { p.acte = k; p.etat = 'annonce'; p.t = 0; p.vagues = vagues(k); p.total = p.vagues.length; p.entres = 0; p.attente = 0; p.heros = []; p.boulet = null; p.evts.push(['acte', k]); }
  function tirer(p, k) {
    const P = p.pieges[k]; if (p.etat !== 'joue' || !P || !pret(P)) return false;
    P.t = 0; P.victimes = 0; p.evts.push(['tir', k]); return true;
  }
  /** Mamie lance son boulet. Rend false si sa colère n'est pas pleine. */
  function mamie(p) { if (p.etat !== 'joue' || p.colere < 1 || p.boulet) return false; p.colere = 0; p.boulet = { t: 0, x: LARGEUR + 40, victimes: 0, vus: [] }; p.evts.push(['mamie']); return true; }
  function rouler(p, dt) {
    const B = p.boulet; if (!B) return; B.t += dt; if (B.t < COLERE.delai) return;
    B.x -= COLERE.v * dt; if (B.x < -60) { p.boulet = null; return; }
    for (const h of p.heros) if (h.etat === 'marche' && !B.vus.includes(h.id) && Math.abs(h.x - B.x) < COLERE.r + HEROS[h.type].r) {
      B.vus.push(h.id); h.pv = Math.max(0, h.pv - (h.type === 'chef' ? COLERE.chef : 9)); B.victimes++;
      if (h.pv > 0) { toucher(p, h, 'boulet', 0); } else tuer(p, h, 'boulet', 2);
      if (B.victimes >= 2) p.evts.push(['multi', B.victimes, 2]);
    }
  }
  function toucher(p, h, cause, k) { const chef = h.type === 'chef', avant = h.pvAvant ?? h.pvMax; h.sonne = chef ? 0.6 : 0.5; h.abri = 0.75; if (chef) h.x -= 34; p.evts.push(['touche', h.id, k]); if (chef && h.pv <= 4 && avant > 4) p.evts.push(['rage', h.id]); h.pvAvant = h.pv; }
  function tuer(p, h, cause, k) { h.etat = 'mort'; h.t = 0; h.cause = cause; p.morts++; p.evts.push(['mort', h.id, k]); gagner(p, HEROS[h.type].or, h.x); }
  const gagner = (p, n, x) => { p.pieces += n; p.evts.push(['pieces', n, x]); };
  function frapper(p, h, k) {
    const P = p.pieges[k]; h.pv--; P.victimes++; if (h.pv > 0) toucher(p, h, P.type, k); else tuer(p, h, P.type, k);
    if (P.victimes >= 2) { p.record = Math.max(p.record, P.victimes); p.evts.push(['multi', P.victimes, k]); if (p.colere < 1) { p.colere = Math.min(1, p.colere + COLERE.parVictime); if (p.colere >= 0.999) { p.colere = 1; p.evts.push(['colere']); } } const b = BONUS[Math.min(4, P.victimes)] - BONUS[Math.min(4, P.victimes - 1)]; if (b) gagner(p, b, P.x); }
  }
  function avancerHeros(p, h, dt) {
    h.t += dt; if (h.etat !== 'marche') return;
    const H = HEROS[h.type]; for (const c of ['sonne', 'abri', 'pause']) h[c] = Math.max(0, h[c] - dt);
    if (H.pause) p.pieges.forEach((P, k) => { if (!h.vus.includes(k) && h.x > P.x - P.l / 2 - 14) { h.vus.push(k); h.pause = 0.5 + alea(p) * 0.6; p.evts.push(['doute', h.id, k]); } });
    if (h.sonne <= 0 && h.pause <= 0) h.x += vitesse(p, h) * dt;
    for (let k = 0; k < 2 && h.etat === 'marche'; k++) { const P = p.pieges[k]; if (P.t >= P.delai && P.t < P.delai + P.actif && h.abri <= 0 && Math.abs(h.x - P.x) < P.l / 2 + H.r) frapper(p, h, k); }
    if (h.etat === 'marche' && h.x > LARGEUR - 14) { h.etat = 'vole'; h.t = 0; p.or = Math.max(0, p.or - (h.type === 'chef' ? 9 : 1)); p.evts.push(['vole', h.id]); }
  }
  function avancer(p, dt) {
    p.t += dt; for (const P of p.pieges) P.t += dt;
    if (p.etat === 'annonce') { if (p.t > 1.7) { p.etat = 'joue'; p.t = 0; } return; }
    if (p.etat !== 'joue') return;
    p.attente -= dt;
    if (p.entres < p.total && !p.heros.length && p.entres) p.attente = Math.min(p.attente, 0.6);
    const chef = p.heros.find((h) => h.type === 'chef'), tombe = chef?.etat === 'mort';
    if (tombe && p.entres < p.total) { p.entres = p.total; } // chef vaincu : sa troupe s'enfuit
    if (p.entres < p.total && p.attente <= 0) {
      const type = p.vagues[p.entres][1], pv = HEROS[type].pv, h = { id: ++p.ids, type, pv, pvMax: pv, etat: 'marche', t: 0, x: type === 'chef' ? -50 : -24, pause: 0, sonne: 0, abri: 0, vus: [], cause: '' };
      p.heros.push(h); p.entres++; p.evts.push(['entre', h.id]); p.attente = p.entres < p.total ? p.vagues[p.entres][0] : 0;
    }
    for (const h of p.heros) avancerHeros(p, h, dt);
    rouler(p, dt);
    p.heros = p.heros.filter((h) => !((h.etat === 'mort' && h.t > (h.type === 'chef' ? 2.4 : 1.2)) || (h.etat === 'vole' && h.t > 1)));
    if (p.or <= 0) { p.etat = 'perdu'; p.t = 0; p.evts.push(['perdu']); } else if (p.entres === p.total && !p.heros.length) { p.etat = p.acte === ACTES.length - 1 ? 'gagne' : 'pause'; p.t = 0; p.evts.push([p.etat]); }
  }
  const suivre = (p) => entamer(p, p.acte + 1);
  const etoiles = (p) => Math.max(1, Math.min(3, 3 - (p.orMax - p.or)));
  racine.Mechant = { LARGEUR, OR, TYPES, HEROS, ACTES, ACHATS, COLERE, creer, mamie, equiper, suivre, tirer, avancer, vitesse, jauge, pret, etoiles };
})(globalThis);
