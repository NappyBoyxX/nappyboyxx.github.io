// Affichage de la nuit complète, à partir des images de web/img. Aucune règle ici.
(function (racine) {
  const M = racine.Mechant, W = 360, PI2 = Math.PI * 2, { sin, cos, min, max, abs, random, floor } = Math;
  const images = {}, ENCRE = '#14202a', POLICE = 'Fredoka, ui-rounded, system-ui, sans-serif';
  // Tailles à l'écran, en unités de jeu (l'écran fait 360 de large).
  const HAUT = { naif: 84, trouillard: 84, fonceur: 82, costaud: 98, tresor: 94, chef: 146 };
  const SUR_BALCON = 478, SOL_FOND = 1141; // repères dans l'image du décor (1024 × 1536)
  const geometrie = (H) => { const sol = H - 166, s = min(0.5, max(W / 1024, sol / SOL_FOND)); return { sol, boutons: H - 128, s, x0: 180 - 512 * s, y0: sol - SOL_FOND * s, balcon: sol - (SOL_FOND - SUR_BALCON) * s }; };
  const boutons = (H) => [0, 1].map((k) => ({ x: 10 + k * 174, y: H - 122, w: 166, h: 112 }));
  const ressort = (u) => 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2); // dépasse puis revient

  function creer(reduit) { return { reduit, t: 0, secousse: 0, eclair: 0, corps: new Map(), bouts: [], vols: [], textes: [], humeur: 1, humeurFin: 0, bulle: null, presse: 0, piedPresse: 0, coffres: [], annonce: null, prets: [1, 1], fete: 0, compteur: 0 }; }
  const secouer = (fx, n) => { if (!fx.reduit) fx.secousse = min(16, max(fx.secousse, n)); };
  function bout(fx, o) { if (fx.bouts.length < 170) fx.bouts.push({ x: 0, y: 0, vx: 0, vy: 0, g: 700, vie: 1, age: 0, r: 4, a: random() * 6, va: (random() - 0.5) * 12, couleur: '#fff', ...o }); }
  function gerbe(fx, x, y, n, couleurs, v = 220) { for (let i = 0; i < n; i++) { const a = -Math.PI * random(), f = v * (0.4 + random()); bout(fx, { x, y, vx: cos(a) * f, vy: sin(a) * f, r: 2.5 + random() * 4, couleur: couleurs[i % couleurs.length], vie: 0.5 + random() * 0.6 }); } }
  const POUSSIERE = ['#d9f3e6', '#8fc7bd', '#fff3dc'];
  /** Mamie parle : texte court, humeur 1 malicieuse, 2 ravie, 3 furieuse, 4 inquiète. */
  function parler(fx, texte, humeur = 1, duree = 2.6) { fx.bulle = { texte, t: 0, duree }; fx.humeur = humeur; fx.humeurFin = fx.t + duree; }
  const texte = (fx, o) => { fx.textes.push({ t: 0, vie: 1, taille: 40, couleur: '#ffd257', ...o }); if (fx.textes.length > 7) fx.textes.shift(); };

  function evenement(fx, e, p) {
    const [n, a, b] = e, sol = fx.g?.sol ?? 480, trouver = (id) => p.heros.find((h) => h.id === id);
    if (n === 'acte') fx.annonce = { t: 0, titre: p.actes[a].nom, sous: p.defi !== null ? 'Défi du jour' : `Vague ${a + 1} sur ${p.actes.length}` };
    if (n === 'tir') { fx.piedPresse = 0; const P = p.pieges[a]; fx['appui' + a] = 0.16; if (a === 0) { secouer(fx, 3); gerbe(fx, P.x, sol, 6, POUSSIERE, 140); } else fx.choc = P.delai; }
    if (n === 'mort') {
      const h = trouver(a), P = p.pieges[b]; if (!h) return; const gros = h.type === 'chef';
      secouer(fx, gros ? 16 : 6); gerbe(fx, h.x, sol - 40, gros ? 40 : 10, ['#ffd257', '#ff5a36', '#fff3dc'], gros ? 420 : 260);
      fx.corps.set(h.id, { vx: (random() - 0.4) * 130, vy: -430 - random() * 160, va: (random() < 0.5 ? -1 : 1) * (5 + random() * 6), y: 0, a: 0 });
      if (['naif', 'costaud', 'trouillard'].includes(h.type)) bout(fx, { x: h.x, y: sol - 70, vx: (random() - 0.5) * 260, vy: -380 - random() * 150, image: 'casque', r: 17, vie: 1.6 });
      if (random() < 0.5) bout(fx, { x: h.x, y: sol - 40, vx: (random() - 0.5) * 320, vy: -330, image: 'epee', r: 14, vie: 1.4 });
      if (!gros) bout(fx, { x: h.x, y: sol - 34, vx: 0, vy: -70, g: 0, va: 0, a: 0, image: 'fantome', r: 17, vie: 1.7, attente: b === 1 ? 0.35 : 0.7, onde: 1 });
      if (gros) { fx.eclair = 0.5; fx.fete = 2; } if (P) fx.dernier = P.x;
    }
    if (n === 'touche') { const h = trouver(a); secouer(fx, h?.type === 'chef' ? 10 : 5); if (h) { gerbe(fx, h.x, sol - 60, 12, ['#fff3dc', '#9fb4bd', '#ffd257'], 280); texte(fx, { x: h.x, y: sol - (h.type === 'chef' ? 158 : 112), texte: h.type === 'chef' ? `${h.pv}` : 'Aïe !', taille: 26, vie: 0.6 }); } }
    if (n === 'multi') { fx.textes = fx.textes.filter((x) => !x.multi); secouer(fx, 6 + a * 2.5); if (a >= 3) fx.eclair = 0.35; texte(fx, { multi: 1, x: 180, y: (sol + fx.g.balcon) / 2 - 6, texte: a === 2 ? 'DOUBLÉ !' : a === 3 ? 'TRIPLÉ !' : `CARNAGE x${a} !`, taille: a === 2 ? 42 : a === 3 ? 50 : 46, couleur: a >= 4 ? '#ff7a4d' : '#ffd257', vie: 1.05 }); fx['eclat' + b] = 0.5; if (a >= 3) parler(fx, a >= 4 ? 'Oh oui ! Encore !' : 'Ça, c’est mon petit !', 2, 1.6); else if (!fx.bulle) { fx.humeur = 2; fx.humeurFin = fx.t + 1; } }
    if (n === 'pieces') { const k = min(12, 1 + floor(a / 2)); for (let i = 0; i < k; i++) if (fx.vols.length < 60) fx.vols.push({ x: b, y: sol - 45, vx: (random() - 0.5) * 260, vy: -200 - random() * 200, t: -random() * 0.12, valeur: a / k }); }
    if (n === 'vole') { fx.eclat3 = 0.8; secouer(fx, 7); parler(fx, ['Mon or ! Au voleur !', 'Rends-moi ça, morveux !', 'Tu dors ou quoi ?!'][floor(random() * 3)], 3, 2); }
    if (n === 'entre') { const h = trouver(a); if (h?.rare) parler(fx, h.rare === 2 ? 'En or massif ! Ne le rate pas !' : 'Mais… c’est quoi ce déguisement ?', 2, 2.4); else if (h?.type === 'tresor') parler(fx, 'Un sac plein d’or ! Attrape-le !', 2, 2.2); if (h?.type === 'chef') { secouer(fx, 8); parler(fx, 'Gontran ! Encore toi !', 3, 2.4); } }
    if (n === 'colere') { parler(fx, 'Je vois rouge ! Touche-moi, vite !', 3, 3); fx.eclat2 = 0.6; secouer(fx, 6); }
    if (n === 'mamie') { parler(fx, 'BOULET !', 3, 1.4); secouer(fx, 5); }
    if (n === 'rage') { secouer(fx, 12); texte(fx, { x: 180, y: (sol + fx.g.balcon) / 2 - 20, texte: 'IL EST FURIEUX !', taille: 34, couleur: '#ff7a4d', vie: 1.2 }); parler(fx, 'Il fonce ! Vite !', 4, 2); }
    if (n === 'gagne') { fx.fete = 5; parler(fx, 'Tu es mon digne héritier !', 2, 9); }
    if (n === 'perdu') parler(fx, 'Mon trésor… tout mon trésor…', 4, 9);
  }

  function avancer(fx, p, dt) {
    fx.t += dt; fx.secousse *= Math.exp(-7 * dt); fx.eclair = max(0, fx.eclair - dt); fx.fete = max(0, fx.fete - dt);
    if (p.boulet && p.boulet.t > M.COLERE.delai) { secouer(fx, 4); if (random() < dt * 40) bout(fx, { x: p.boulet.x + 26, y: fx.g ? fx.g.sol : 0, vx: 60 + random() * 90, vy: -random() * 120, g: 200, r: 4 + random() * 6, couleur: POUSSIERE[floor(random() * 3)], vie: 0.6 }); }
    if (p.colere >= 1 && p.etat === 'joue' && !fx.bulle) { fx.humeur = 3; fx.humeurFin = fx.t + 0.3; }
    for (const k of ['eclat2', 'appui0', 'appui1', 'eclat0', 'eclat1', 'eclat3']) fx[k] = max(0, (fx[k] ?? 0) - dt);
    if (fx.choc > 0 && (fx.choc -= dt) <= 0) { const g = fx.g; secouer(fx, 7); if (g) for (const d of [-1, 1]) for (let i = 0; i < 7; i++) bout(fx, { x: p.pieges[1].x + d * 44, y: g.sol - 3, vx: d * (60 + random() * 170), vy: -random() * 90, g: 120, r: 4 + random() * 6, couleur: POUSSIERE[i % 3], vie: 0.5 }); }
    if (fx.bulle && (fx.bulle.t += dt) > fx.bulle.duree) fx.bulle = null;
    if (fx.t > fx.humeurFin) fx.humeur = p.or === 1 && p.etat === 'joue' ? 4 : 1;
    if (fx.annonce && (fx.annonce.t += dt) > 1.7) fx.annonce = null;
    if (fx.fete > 0 && random() < dt * 50) bout(fx, { x: random() * W, y: -8, vx: (random() - 0.5) * 60, vy: 60, g: 60, vie: 3.5, r: 4 + random() * 3, couleur: ['#ffd257', '#ff5a36', '#7ce0d0', '#fff3dc', '#c78bff'][floor(random() * 5)] });
    for (const o of fx.bouts) { if (o.attente > 0) { o.attente -= dt; continue; } o.age += dt; o.vy += o.g * dt; o.x += o.vx * dt + (o.onde ? sin(o.age * 6) * 0.6 : 0); o.y += o.vy * dt; o.a += o.va * dt; }
    fx.bouts = fx.bouts.filter((o) => o.age < o.vie);
    for (const o of fx.vols) { o.t += dt; if (o.t < 0) continue; if (o.t < 0.4) { o.vy += 900 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.x1 = o.x; o.y1 = o.y; } else { const u = min(1, (o.t - 0.4) / 0.38), k = u * u; o.x = o.x1 + (30 - o.x1) * k; o.y = o.y1 + (32 - o.y1) * k; if (u === 1) { o.fini = 1; fx.compteur = 0.18; } } }
    fx.arrivees = fx.vols.filter((o) => o.fini).length; fx.vols = fx.vols.filter((o) => !o.fini); fx.compteur = max(0, fx.compteur - dt);
    for (const o of fx.textes) o.t += dt; fx.textes = fx.textes.filter((o) => o.t < o.vie);
    for (const [id, c] of fx.corps) { const h = p.heros.find((x) => x.id === id); if (!h) { fx.corps.delete(id); continue; } if (h.cause !== 'presse' && h.type !== 'chef') { c.vy += 1050 * dt; c.y += c.vy * dt; h.dx = (h.dx ?? 0) + c.vx * dt; c.a += c.va * dt; } }
  }

  /** Dessine une image : (x, y) = milieu du bas, h = hauteur voulue. */
  function pose(c, nom, x, y, h, { sx = 1, sy = 1, a = 0, alpha = 1 } = {}) {
    const i = images[nom]; if (!i?.width) return; const w = h * i.width / i.height;
    c.save(); c.globalAlpha *= alpha; c.translate(x, y); if (a) { c.translate(0, -h / 2); c.rotate(a); c.translate(0, h / 2); } c.scale(sx, sy); c.drawImage(i, -w / 2, -h, w, h); c.restore();
  }
  const image = (P, pret = true) => (P.niv && images[P.type + 'N' + P.niv]?.width ? P.type + 'N' + P.niv : P.type === 'pics' ? 'pics' : pret ? 'presse1' : 'presse2');
  function boite(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
  function ecrire(c, t, x, y, taille, couleur, bord = ENCRE, ep = taille / 5) { c.font = `700 ${taille}px ${POLICE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (bord) { c.strokeStyle = bord; c.lineWidth = ep; c.strokeText(t, x, y); } c.fillStyle = couleur; c.fillText(t, x, y); }

  function heros(c, fx, p, h, g) {
    const t = fx.t, haut = HAUT[h.type] * (h.rare === 1 ? 1.12 : 1), chef = h.type === 'chef', H = M.HEROS[h.type], ridicule = h.rare === 1 && images[h.type + '_r']?.width, base = h.type + (h.rare === 2 && images[h.type + 'O3']?.width ? 'O' : ''), panique = ridicule ? h.type + '_r' : base + 3, x = h.x + (h.dx ?? 0), sol = g.sol + 4;
    if (h.etat === 'mort') {
      if (chef) { const u = min(1, h.t / 0.35); pose(c, 'chef3', x, sol - sin(u * Math.PI) * 40, haut * 0.86, { a: sin(h.t * 22) * 0.05 * max(0, 1 - h.t) }); return; }
      if (h.cause === 'presse') { const u = min(1, h.t / 0.06), rebond = h.t < 0.4 ? 0.1 * sin(h.t * 40) * (1 - h.t / 0.4) : 0; pose(c, panique, x, sol, haut, { sx: 1 + 0.55 * u, sy: max(0.06, 1 - 0.9 * u + rebond), alpha: min(1, (1.2 - h.t) * 3) }); return; }
      const k = fx.corps.get(h.id); pose(c, panique, x, sol + (k?.y ?? 0), haut, { a: k?.a ?? 0, alpha: min(1, (1.2 - h.t) * 4) }); return;
    }
    if (h.etat === 'vole') { pose(c, 'coffre1', x + h.t * 110 + 6, sol - haut * 0.75 - abs(sin(h.t * 14)) * 5, 30); pose(c, ridicule ? panique : images[base + '_1']?.width ? base + '_' + (floor(h.t * 14) % 4 + 1) : base + (floor(h.t * 9) % 2 + 1), x + h.t * 110, sol - abs(sin(h.t * 14)) * 5, haut); return; }
    const allure = M.vitesse(p, h) / 60, arret = h.sonne > 0 || h.pause > 0, u = t * 9 * Math.sqrt(allure) + h.id * 1.7, saut = arret ? 0 : abs(sin(u)) * (chef ? 4 : 6);
    const no = h.sonne > 0 && !chef ? 3 : chef ? (h.pv <= 4 ? 2 : 1) : floor(u / Math.PI) % 2 + 1;
    c.fillStyle = '#06181c55'; c.beginPath(); c.ellipse(x, sol - 1, haut * 0.3 * (1 - saut / 30), 4.5, 0, 0, PI2); c.fill();
    if (H.allure > 1.5) { c.strokeStyle = '#fff3dc88'; c.lineWidth = 2.5; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const y = sol - 18 - i * 20, d = (t * 160 + i * 23) % 26; c.beginPath(); c.moveTo(x - 38 - d, y); c.lineTo(x - 52 - d, y); c.stroke(); } }
    if (h.type === 'tresor' || h.rare) { c.save(); c.translate(x, sol - 60); c.rotate(t); c.fillStyle = h.rare === 1 ? '#ff9bd23a' : h.rare === 2 ? '#ffe48a66' : '#ffd25730'; for (let i = 0; i < 8; i++) { c.rotate(PI2 / 8); c.beginPath(); c.moveTo(0, 0); c.lineTo(-9, -66); c.lineTo(9, -66); c.fill(); } c.restore(); }
    const tremble = h.pause > 0 ? sin(t * 60) * 1.4 : h.sonne > 0 ? sin(t * 50) * 3 : 0, ecrase = arret ? 0 : cos(u * 2) * 0.035;
    const M4 = !ridicule && no !== 3 && images[base + '_1']?.width ? base + '_' + (arret ? 2 : floor(u / Math.PI * 2) % 4 + 1) : null, mult = M4 ? images[M4].height / images[base + '_1'].height : 1;
    pose(c, ridicule ? panique : M4 ?? base + no, x + tremble, sol - (M4 ? saut * 0.35 : saut), haut * mult, { sx: 1 + ecrase, sy: 1 - ecrase, a: arret ? 0 : sin(u) * (M4 ? 0.03 : 0.055), alpha: h.abri > 0 && floor(t * 18) % 2 ? 0.55 : 1 });
    if (h.pause > 0) ecrire(c, '?', x + 14, sol - haut - 12 + sin(t * 8) * 2, 24, '#fff3dc');
    if (h.pvMax > 1 && !chef) for (let i = 0; i < h.pvMax; i++) { c.fillStyle = i < h.pv ? '#ff5a36' : '#14202a'; c.strokeStyle = ENCRE; c.lineWidth = 2; boite(c, x - h.pvMax * 7 + i * 14, sol - haut - 13, 12, 7, 3); c.fill(); c.stroke(); }
  }

  function bouton(c, fx, p, k, H) {
    const P = p.pieges[k], b = boutons(H)[k], j = M.jauge(P), pret = j >= 1, app = fx['appui' + k] > 0 ? 5 : 0, eclat = fx['eclat' + k];
    const bat = pret && p.etat === 'joue' && !fx.reduit ? sin(fx.t * 5 + k) * 1.2 : 0, x = b.x - bat, y = b.y + app - bat, w = b.w + bat * 2, h = b.h - 8 + bat * 2;
    c.fillStyle = pret ? '#8f2410' : '#0a2226'; boite(c, b.x, b.y + 8, b.w, b.h - 8, 24); c.fill();
    const G = c.createLinearGradient(0, y, 0, y + h); if (pret) { G.addColorStop(0, '#ff8a4d'); G.addColorStop(1, '#ff4f2b'); } else { G.addColorStop(0, '#24565b'); G.addColorStop(1, '#17393e'); }
    c.fillStyle = G; boite(c, x, y, w, h, 24); c.fill(); c.save(); c.clip();
    if (!pret) { c.fillStyle = '#ff8a4d'; c.globalAlpha = 0.75; c.fillRect(x, y + h * (1 - j), w, h * j); c.globalAlpha = 1; }
    c.fillStyle = '#ffffff30'; boite(c, x + 8, y + 5, w - 16, 14, 8); c.fill(); if (eclat > 0) { c.fillStyle = `rgba(255,243,220,${eclat * 1.6})`; c.fillRect(x, y, w, h); }
    c.restore(); c.strokeStyle = ENCRE; c.lineWidth = 4; boite(c, x, y, w, h, 24); c.stroke(); if (pret) { c.strokeStyle = '#ffd257'; c.lineWidth = 2; boite(c, x + 4, y + 4, w - 8, h - 8, 20); c.stroke(); }
    pose(c, image(P, pret), x + w / 2, y + h - 36, k ? 52 : 46, { alpha: pret ? 1 : 0.6 });
    ecrire(c, M.TYPES[P.type].nom, x + w / 2, y + h - 20, 22, pret ? '#fff3dc' : '#b9d6d2', ENCRE, 5);
  }

  function balcon(c, fx, p, g) {
    const s = g.s, y = g.balcon, X = 146, t = fx.t, i = images['mamie' + fx.humeur], ech = (262 * s + 18) / 410, vif = fx.humeur === 1 ? 2.2 : fx.humeur === 4 ? 9 : 13, a = fx.reduit ? 0 : sin(t * vif);
    if (i?.width) pose(c, 'mamie' + fx.humeur, X, y - 390 * ech + 4 + i.height * ech - max(0, a) * (fx.humeur === 1 ? 1 : 5), i.height * ech, { sx: 1 - a * 0.012, sy: 1 + a * 0.018 });
    const f = images.fond; if (f) { c.save(); c.beginPath(); const X0 = g.x0, Y0 = g.y0; c.moveTo(X0 + 200 * s, Y0 + 502 * s); c.quadraticCurveTo(X0 + 514 * s, Y0 + 444 * s, X0 + 830 * s, Y0 + 502 * s); c.lineTo(X0 + 830 * s, Y0 + 660 * s); c.lineTo(X0 + 200 * s, Y0 + 660 * s); c.clip(); c.drawImage(f, X0, Y0, 1024 * s, 1536 * s); c.restore(); }
  }
  function colere(c, fx, p, g) {
    if (!p.etat || p.etat === 'gagne') return; const plein = p.colere >= 1, w = 148, x = 180 - w / 2, y = g.balcon + 44 * g.s, bat = plein && !fx.reduit ? 1 + 0.05 * sin(fx.t * 11) : 1;
    c.save(); c.translate(180, y + 9); c.scale(bat, bat); c.translate(-180, -y - 9); c.fillStyle = ENCRE; boite(c, x - 3, y - 3, w + 6, 24, 12); c.fill(); c.fillStyle = '#54202a'; boite(c, x, y, w, 18, 9); c.fill();
    if (p.colere > 0.02) { c.save(); boite(c, x, y, w, 18, 9); c.clip(); const G = c.createLinearGradient(x, 0, x + w, 0); G.addColorStop(0, '#ff9b3d'); G.addColorStop(1, '#ff3b2b'); c.fillStyle = G; c.fillRect(x, y, w * p.colere, 18); c.fillStyle = '#ffffff40'; c.fillRect(x, y + 3, w * p.colere, 4); c.restore(); }
    ecrire(c, plein ? 'TOUCHE MAMIE !' : 'COLÈRE', 180, y + 10, plein ? 16 : 13, '#fff3dc', ENCRE, 3.5); pose(c, 'eclair', x - 4, y + 25, 32); c.restore();
  }
  function lancerBoulet(c, fx, p, g) {
    const B = p.boulet; if (!B) return; const d = M.COLERE.delai, i = images.boulet, R = 36; let x = B.x, y = g.sol - R + 5, a = (B.x - 400) / R;
    if (B.t < d) { const u = B.t / d; x = 150 + (440 - 150) * u; y = g.balcon - 40 + (g.sol - R - g.balcon + 40) * u * u - sin(u * Math.PI) * 60; a = u * 5; }
    else { c.fillStyle = '#06181c66'; c.beginPath(); c.ellipse(x, g.sol + 3, R, 6, 0, 0, PI2); c.fill(); }
    if (!i?.width) return; c.save(); c.translate(x, y); c.rotate(a); c.drawImage(i, -R, -R, R * 2, R * 2); c.restore();
  }
  function bulle(c, fx, g) {
    const b = fx.bulle; if (!b) return; const taille = 15; c.font = `600 ${taille}px ${POLICE}`;
    const lignes = [''], L = 128; for (const m of b.texte.split(' ')) { const k = lignes.length - 1, e = (lignes[k] + ' ' + m).trim(); if (c.measureText(e).width > L && lignes[k]) lignes.push(m); else lignes[k] = e; }
    const w = max(...lignes.map((x) => c.measureText(x).width)) + 22, h = lignes.length * 18 + 14, x = min(352 - w, 208), y = max(70, g.balcon - 34 - h), e = b.t < 0.22 ? max(0.01, ressort(b.t / 0.22)) : min(1, (b.duree - b.t) * 8 + 0.01);
    c.save(); c.translate(x, y + h); c.scale(e, e); c.translate(-x, -y - h); c.fillStyle = '#fff3dc'; c.strokeStyle = ENCRE; c.lineWidth = 3.5; c.beginPath(); c.moveTo(x - 13, y + h + 9); c.lineTo(x + 5, y + h - 17); c.lineTo(x + 22, y + h - 3); c.closePath(); c.stroke(); boite(c, x, y, w, h, 14); c.stroke(); c.fill(); c.beginPath(); c.moveTo(x - 13, y + h + 9); c.lineTo(x + 5, y + h - 17); c.lineTo(x + 22, y + h - 3); c.closePath(); c.fill();
    lignes.forEach((l, i) => ecrire(c, l, x + w / 2, y + 16 + i * 18, taille, '#1c2b2d', null)); c.restore();
  }

  function dessiner(c, fx, p, _W, H) {
    const g = fx.g = geometrie(H), t = fx.t, f = images.fond, [A, B] = p.pieges;
    c.save(); c.fillStyle = '#0a2e36'; c.fillRect(0, 0, W, H);
    if (fx.secousse > 0.3) c.translate((random() - 0.5) * fx.secousse, (random() - 0.5) * fx.secousse);
    if (f) c.drawImage(f, g.x0, g.y0, 1024 * g.s, 1536 * g.s);
    c.fillStyle = '#062a33'; c.fillRect(-10, g.sol + 330 * g.s, W + 20, H); // sous l'image, quand l'écran est très haut
    const lueur = 0.1 + 0.05 * sin(t * 7) + 0.03 * sin(t * 17); c.save(); c.globalCompositeOperation = 'lighter'; for (const X of [212, 817]) { const x = g.x0 + X * g.s, y = g.y0 + 690 * g.s, G = c.createRadialGradient(x, y, 0, x, y, 95); G.addColorStop(0, `rgba(255,170,60,${lueur * 1.8})`); G.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = G; c.fillRect(x - 95, y - 95, 190, 190); } c.restore();
    if (p.actes[p.acte].chef || p.or === 1) { c.fillStyle = `rgba(120,10,20,${0.1 + 0.05 * sin(t * 4)})`; c.fillRect(-10, -10, W + 20, g.sol + 10); }
    if (p.colere >= 1) { c.save(); c.translate(146, g.balcon - 60); c.rotate(t * 0.6); c.fillStyle = '#ff5a3659'; for (let k = 0; k < 10; k++) { c.rotate(PI2 / 10); c.beginPath(); c.moveTo(0, 0); c.lineTo(-16, -150); c.lineTo(16, -150); c.fill(); } c.restore(); }
    balcon(c, fx, p, g); if (!fx.sansJauge) colere(c, fx, p, g);
    // Zones au sol
    for (const P of p.pieges) { const ok = M.pret(P), x = P.x - P.l / 2; c.fillStyle = ok ? '#ffd257' : '#2f5a60'; c.strokeStyle = ENCRE; c.lineWidth = 3; boite(c, x, g.sol + 5, P.l, 11, 4); c.fill(); c.stroke(); c.save(); boite(c, x + 1.5, g.sol + 6.5, P.l - 3, 8, 3); c.clip(); c.fillStyle = ok ? '#14202a' : '#1b3d43'; for (let i = -1; i < P.l / 14; i++) { c.beginPath(); c.moveTo(x + i * 16, g.sol + 16); c.lineTo(x + i * 16 + 7, g.sol + 16); c.lineTo(x + i * 16 + 17, g.sol + 5); c.lineTo(x + i * 16 + 10, g.sol + 5); c.fill(); } c.restore(); }
    // Or : pile de coffres, à droite
    const PILE = [[341, 0], [312, 0], [326, 25], [341, 50], [312, 50]]; for (let i = 0; i < p.orMax; i++) { const plein = i < p.or, [x, dy] = PILE[i], y = g.sol + 4 - dy, e = fx.eclat3 > 0 && i === p.or ? 1 + fx.eclat3 * 0.5 : 1; pose(c, plein ? 'coffre1' : 'coffre2', x, y, 30 * e, { alpha: plein ? 1 : 0.55 }); }
    // Presse : tige puis tête
    const tb = B.t, repos = min(g.sol - 118, g.balcon + (g.sol - g.balcon) * 0.4), d = tb < B.delai ? Math.pow(tb / B.delai, 3) : tb < B.delai + B.actif ? 1 : max(0, 1 - (tb - B.delai - B.actif) / 0.55), hp = 54, yb = repos + (g.sol + 4 - repos) * d + (M.pret(B) && !fx.reduit ? sin(t * 3) * 1.5 : 0), yh = g.balcon + 178 * g.s;
    c.fillStyle = '#4d626b'; c.strokeStyle = ENCRE; c.lineWidth = 3; for (const dx of [-18, 18]) { c.beginPath(); c.rect(B.x + dx - 5, yh, 10, max(0, yb - hp - yh + 6)); c.fill(); c.stroke(); }
    // Héros, du fond vers l'avant, sauf les écrasés qui passent sous la presse
    const rang = (h) => (h.etat === 'mort' && h.cause === 'presse' ? 0 : h.type === 'chef' ? 1 : 2); for (const h of [...p.heros].sort((a, b) => rang(a) - rang(b) || a.id - b.id)) if (!(h.etat === 'mort' && h.cause !== 'presse')) heros(c, fx, p, h, g);
    { const i = images[image(B, M.pret(B) || tb < B.delai + B.actif + 0.2)]; if (i?.width) { const w = B.l + 6, hi = B.niv ? max(hp, w * i.height / i.width * 0.72) : hp; c.save(); if (!M.pret(B) && tb > B.delai + B.actif + 0.2) c.globalAlpha = 0.8; c.drawImage(i, B.x - w / 2, yb - hi, w, hi); c.restore(); } }
    // Pics : ils jaillissent du sol
    const ta = A.t, m = ta < A.delai ? ta / A.delai * 0.35 : ta < A.delai + A.actif ? 1 : max(0.1, 1 - (ta - A.delai - A.actif) / 0.35); { const i = images[image(A)], hh = 72; if (i?.width) { c.save(); c.beginPath(); c.rect(A.x - A.l, g.sol - 130, A.l * 2, 137); c.clip(); c.drawImage(i, A.x - A.l / 2 - 2, g.sol + 7 - hh * m, A.l + 4, hh); c.restore(); } }
    for (const h of p.heros) if (h.etat === 'mort' && h.cause !== 'presse') heros(c, fx, p, h, g);
    lancerBoulet(c, fx, p, g);
    for (const o of fx.bouts) { if (o.attente > 0) continue; const al = min(1, (o.vie - o.age) * 4); if (o.image) { const i = images[o.image]; if (i) { c.save(); c.globalAlpha = al * (o.onde ? 0.85 : 1); c.translate(o.x, o.y); c.rotate(o.a); const l = o.r * 2 * i.width / max(i.width, i.height), hh = o.r * 2 * i.height / max(i.width, i.height); c.drawImage(i, -l / 2, -hh / 2, l, hh); c.restore(); } } else { c.save(); c.globalAlpha = al; c.translate(o.x, o.y); c.rotate(o.a); c.fillStyle = o.couleur; c.fillRect(-o.r / 2, -o.r / 2, o.r, o.r * 0.8); c.restore(); } }
    c.restore();
    // Interface : ne tremble pas
    const V = c.createLinearGradient(0, 0, 0, 84); V.addColorStop(0, '#04161acc'); V.addColorStop(1, '#04161a00'); c.fillStyle = V; c.fillRect(0, 0, W, 84);
    bulle(c, fx, g);
    const chef = p.heros.find((h) => h.type === 'chef' && h.etat === 'marche'); if (chef) { const y = 82, w = 200, x = 80; ecrire(c, 'Sire Gontran', 180, y - 13, 16, '#fff3dc', ENCRE, 4); c.fillStyle = ENCRE; boite(c, x - 4, y - 4, w + 8, 20, 10); c.fill(); c.fillStyle = '#5b1a1a'; boite(c, x, y, w, 12, 6); c.fill(); c.fillStyle = chef.pv <= 4 ? '#ff5a36' : '#ffd257'; boite(c, x, y, w * chef.pv / chef.pvMax, 12, 6); c.fill(); }
    for (const o of fx.vols) if (o.t >= 0) pose(c, 'piece', o.x, o.y + 10, 20, { sx: cos(o.t * 14) * 0.7 + 0.3 });
    for (const o of fx.textes) { const e = o.t < 0.2 ? ressort(o.t / 0.2) : 1, al = min(1, (o.vie - o.t) * 5); c.save(); c.globalAlpha = al; c.translate(max(30, min(330, o.x)), o.y - o.t * 14); c.rotate(o.multi ? -0.05 : 0); c.scale(e * (o.multi ? 1.05 : 1), e); ecrire(c, o.texte, 0, 0, o.taille, o.couleur); c.restore(); }
    if (fx.annonce) { const a = fx.annonce, y = (g.sol + g.balcon) / 2 + 20, u = min(1, a.t / 0.3), v = max(0, (a.t - 1.4) / 0.3), dx = (1 - ressort(max(0.01, u))) * -300 + v * v * 420; c.save(); c.translate(dx, 0); c.fillStyle = '#14202ae8'; c.beginPath(); c.moveTo(-60, y - 34); c.lineTo(430, y - 42); c.lineTo(430, y + 38); c.lineTo(-60, y + 44); c.fill(); ecrire(c, a.sous, 180, y - 18, 16, '#ffd257', null); let n = 36; c.font = `700 ${n}px ${POLICE}`; while (c.measureText(a.titre).width > 330) c.font = `700 ${--n}px ${POLICE}`; ecrire(c, a.titre, 180, y + 12, n, '#fff3dc', null); c.restore(); }
    for (const k of [0, 1]) bouton(c, fx, p, k, H);
    if (fx.main != null && p.etat === 'joue') { const b = fx.main === 2 ? { x: 63, y: g.balcon - 100 } : boutons(H)[fx.main], y = b.y - 14 + sin(t * 9) * 6; c.fillStyle = '#ffd257'; c.strokeStyle = ENCRE; c.lineWidth = 4; c.beginPath(); c.moveTo(b.x + 83, y + 12); c.lineTo(b.x + 61, y - 12); c.lineTo(b.x + 75, y - 12); c.lineTo(b.x + 75, y - 32); c.lineTo(b.x + 91, y - 32); c.lineTo(b.x + 91, y - 12); c.lineTo(b.x + 105, y - 12); c.closePath(); c.stroke(); c.fill(); }
    if (fx.eclair > 0) { c.fillStyle = `rgba(255,243,220,${min(0.4, fx.eclair)})`; c.fillRect(0, 0, W, H); }
  }
  racine.Dessin = { images, creer, evenement, avancer, dessiner, geometrie, parler };
})(globalThis);
