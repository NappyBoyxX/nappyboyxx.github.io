(function (racine) {
  'use strict';

  const PI = Math.PI;
  const TAU = PI * 2;
  const SIN = Math.sin;
  const COS = Math.cos;
  const ABS = Math.abs;
  const MIN = Math.min;
  const MAX = Math.max;

  const ENCRE = '#082225';
  const NOIR = '#051719';
  const BLANC = '#fff8dc';
  const OR = '#ffd257';
  const OR_F = '#bf7426';
  const CORAIL = '#ff5a36';
  const BRUN = '#2a0a02';
  const ROUGE = '#b93625';
  const PEAU = '#ffcc91';
  const ACIER = '#b7d5d4';
  const CLAIR = '#609392';
  const EAU = '#62dfed';
  const GLU = '#9bea42';
  const GLU_F = '#398c49';
  const FESTIF = [OR, BLANC, CORAIL, EAU, GLU, '#ff9c45'];

  const AMBIANCES = [
    {
      fond: '#0b292d', mur: '#103438', pierre: '#153c40',
      joint: '#0d3034', arche: '#092427',
      bord: '#548b87', dalle: '#214e51',
      flamme: CORAIL, coeur: OR, halo: '#ffae45'
    },
    {
      fond: '#0c252f', mur: '#10313b', pierre: '#153943',
      joint: '#0c2b35', arche: '#09222b',
      bord: '#60949c', dalle: '#234d59',
      flamme: '#27b8c5', coeur: '#8ff4dc', halo: '#55e6df'
    },
    {
      fond: '#0a2427', mur: '#102e30', pierre: '#163638',
      joint: '#0d292c', arche: '#071e21',
      bord: '#947c4c', dalle: '#254447',
      flamme: '#ff9b32', coeur: '#ffe894', halo: OR
    }
  ];

  const PHRASES = {
    naif: {
      entre: ['À moi le magot !', 'Même pas peur !', 'Je connais le chemin !'],
      colle: ['Mes bottes !', 'Ça fait floc !'],
      vole: ['Pour ma tirelire !', 'Merci pour l’or !'],
      mort: ['Aïe, mes fesses !', 'Où est le sol ?', 'Mes sourcils !']
    },
    trouillard: {
      entre: ['On peut rentrer ?', 'Il fait noir, ici…'],
      doute: ['Ça bouge, là ?', 'Mes genoux protestent !'],
      colle: ['Lâchez mes pieds !'],
      vole: ['Je le rends demain !'],
      mort: ['Je le savais !', 'MAMAAAAN !']
    },
    fonceur: {
      entre: ['Pas le temps !', 'Où sont les freins ?'],
      colle: ['Mes freins marchent !'],
      vole: ['Livraison express !'],
      mort: ['Freinage brutal !', 'Record d’altitude !']
    },
    costaud: {
      entre: ['Place aux épaules !', 'Je pousse où ?'],
      touche: ['Hé ! Ma belle armure !', 'Même pas mal… Aïe !'],
      colle: ['Même mes muscles ?'],
      vole: ['Un poids plume !'],
      mort: ['Une galette de fer !', 'Je pesais trop lourd !']
    }
  };

  function geometrie(H) {
    const boutons = H - (H < 480 ? 96 : 128);
    return { haut: 64, sol: boutons - 34, boutons };
  }

  function borne(x, a = 0, b = 1) {
    return MAX(a, MIN(b, x));
  }

  function doux(x) {
    x = borne(x);
    return x * x * (3 - 2 * x);
  }

  function hasard(fx) {
    fx.graine = (Math.imul(fx.graine, 1664525) + 1013904223) >>> 0;
    return fx.graine / 4294967296;
  }

  function actif(P) {
    return P.t >= P.delai && P.t < P.delai + P.actif;
  }

  function phase(P) {
    if (P.t < P.delai) return 1;
    if (actif(P)) return 2;
    return racine.Mechant.pret(P) ? 0 : 3;
  }

  function creer(reduit) {
    const particules = [];
    for (let j = 0; j < 128; j++) {
      particules.push({
        vie: 0, duree: 1, x: 0, y: 0,
        vx: 0, vy: 0, g: 0, r: 0,
        a: 0, va: 0, couleur: BLANC, type: 0
      });
    }
    return {
      reduit: !!reduit,
      temps: 0,
      graine: 891723,
      particules,
      prochain: 0,
      heros: new Map(),
      presents: new Set(),
      ordre: [],
      pieges: [
        { appui: 0, bonus: false, pret: 0, impact: false, emission: 0 },
        { appui: 0, bonus: false, pret: 0, impact: false, emission: 0 }
      ],
      bulle: null,
      prochaineBulle: 0,
      derniere: '',
      multi: null,
      fete: 0,
      pluie: 0
    };
  }

  function aspect(fx, h) {
    let v = fx.heros.get(h.id);
    if (!v) {
      v = {
        phase: h.id * 2.399963 % TAU,
        rang: 0,
        decalage: 0,
        poussiere: 0,
        cendres: false,
        vol: 0,
        impact: 0
      };
      fx.heros.set(h.id, v);
    }
    return v;
  }

  function particule(fx, x, y, vx, vy, g, vie, r, couleur, type) {
    const q = fx.particules[fx.prochain];
    fx.prochain = (fx.prochain + 1) % fx.particules.length;
    q.x = x;
    q.y = y;
    q.vx = vx;
    q.vy = vy;
    q.g = g;
    q.vie = q.duree = vie;
    q.r = r;
    q.couleur = couleur;
    q.type = type;
    q.a = hasard(fx) * TAU;
    q.va = (hasard(fx) - 0.5) * 12;
  }

  function eclats(fx, x, y, n, couleur, festif = false) {
    if (fx.reduit) n = Math.ceil(n / 3);
    for (let j = 0; j < n; j++) {
      const a = -PI * hasard(fx);
      const v = 40 + hasard(fx) * (festif ? 145 : 86);
      particule(fx, x, y, COS(a) * v, SIN(a) * v - 18,
        265, 0.32 + hasard(fx) * 0.38, 2 + hasard(fx) * 3,
        festif ? FESTIF[j % FESTIF.length] : j % 4 ? couleur : BLANC,
        festif || j % 3 === 0 ? 2 : 1);
    }
  }

  function poussiere(fx, x, y, n, couleur = '#87aaa0') {
    if (fx.reduit) n = Math.ceil(n / 3);
    for (let j = 0; j < n; j++) {
      particule(fx, x + (hasard(fx) - 0.5) * 22, y,
        (hasard(fx) - 0.5) * 92, -12 - hasard(fx) * 30,
        -6, 0.25 + hasard(fx) * 0.23,
        2 + hasard(fx) * 4, couleur, 0);
    }
  }

  function confettis(fx, n, partout) {
    if (fx.reduit) n = Math.ceil(n / 4);
    for (let j = 0; j < n; j++) {
      particule(fx, hasard(fx) * 360, partout ? hasard(fx) * 0.8 : 0,
        (hasard(fx) - 0.5) * 38, 0.19 + hasard(fx) * 0.25,
        0.04, 2.5 + hasard(fx), 2 + hasard(fx) * 2.5,
        FESTIF[j % FESTIF.length], 3);
    }
  }

  function parler(fx, h, nom) {
    if (fx.multi || fx.bulle || fx.temps < fx.prochaineBulle) return;
    const choix = PHRASES[h.type] && PHRASES[h.type][nom];
    if (!choix) return;
    if (nom === 'entre' && h.id !== 1 && hasard(fx) > 0.24) return;
    if (nom === 'mort' && hasard(fx) > 0.28) return;

    let j = Math.floor(hasard(fx) * choix.length);
    if (choix[j] === fx.derniere) j = (j + 1) % choix.length;
    fx.derniere = choix[j];
    fx.bulle = {
      id: h.id, texte: choix[j],
      age: nom === 'entre' ? -0.3 : 0,
      duree: 1.45
    };
    fx.prochaineBulle = fx.temps + 4.35;
  }

  function placeCoffre(j) {
    return 298 + j * 24;
  }

  function evenement(fx, evt, p) {
    const nom = evt[0];

    if (nom === 'tir') {
      const k = evt[1];
      const P = p.pieges[k];
      const v = fx.pieges[k];
      if (!P || !v) return;
      v.appui = 0.19;
      v.bonus = false;
      v.pret = 0;
      v.impact = false;
      v.emission = 0;
      eclats(fx, P.x - P.l / 2 + 3, -2, 4, OR);
      eclats(fx, P.x + P.l / 2 - 3, -2, 4, OR);
      return;
    }

    if (nom === 'multi') {
      const n = evt[1];
      const k = evt[2];
      const P = p.pieges[k];
      if (!P) return;
      const b = racine.Mechant.boulet(P);
      const x = b == null ? P.x : b;
      fx.multi = {
        n, k, x, age: 0,
        texte: n >= 4 ? 'CARNAGE !' : n === 3 ? 'TRIPLÉ !' : 'DOUBLÉ !'
      };
      fx.pieges[k].bonus = true;
      fx.bulle = null;
      eclats(fx, x, -42, n >= 4 ? 32 : 22, OR, true);
      return;
    }

    if (nom === 'gagne') {
      fx.bulle = null;
      fx.fete = 3.5;
      fx.pluie = 0;
      confettis(fx, 65, true);
      return;
    }

    if (nom === 'fini') {
      fx.bulle = null;
      fx.fete = 0;
      return;
    }

    const h = p.heros.find(o => o.id === evt[1]);
    if (!h) return;
    const v = aspect(fx, h);

    switch (nom) {
      case 'entre':
      case 'doute':
        parler(fx, h, nom);
        break;

      case 'touche':
        v.impact = 0.28;
        eclats(fx, h.x, -35, 14, ACIER);
        poussiere(fx, h.x, -8, 6);
        parler(fx, h, nom);
        break;

      case 'mort':
        v.cendres = false;
        eclats(fx, h.x, -26, 13, h.cause === 'feu' ? CORAIL : OR);
        poussiere(fx, h.x, -3, 7,
          h.cause === 'feu' ? '#52605b' : '#89a99f');
        parler(fx, h, nom);
        break;

      case 'colle':
        eclats(fx, h.x, -5, 7, GLU);
        parler(fx, h, nom);
        break;

      case 'vole': {
        let j = p.or;
        for (const o of p.heros) {
          if (o.etat === 'vole' && o.id > h.id && o.t === h.t) j++;
        }
        v.vol = placeCoffre(borne(j, 0, p.orMax - 1));
        eclats(fx, v.vol, -19, 16, OR);
        parler(fx, h, nom);
        break;
      }
    }
  }

  function avancer(fx, p, dt) {
    if (!(dt > 0) || !Number.isFinite(dt)) return;
    fx.temps += dt;

    if (fx.bulle && (fx.bulle.age += dt) >= fx.bulle.duree) {
      fx.bulle = null;
    }
    if (fx.multi && (fx.multi.age += dt) >= 1.08) {
      fx.multi = null;
    }

    fx.fete = MAX(0, fx.fete - dt);
    if (fx.fete > 0 && p.etat === 'gagne') {
      fx.pluie -= dt;
      if (fx.pluie <= 0) {
        confettis(fx, 5, false);
        fx.pluie = 0.16;
      }
    }

    for (let k = 0; k < p.pieges.length; k++) {
      const P = p.pieges[k];
      const v = fx.pieges[k];
      v.appui = MAX(0, v.appui - dt);
      v.pret = MAX(0, v.pret - dt);
      v.emission -= dt;

      if (v.bonus && racine.Mechant.pret(P)) {
        v.bonus = false;
        v.pret = 1.05;
        eclats(fx, P.x, -3, 10, OR, true);
      }

      if (!actif(P)) {
        v.impact = false;
        continue;
      }

      if (!v.impact) {
        v.impact = true;
        if (P.type === 'presse') {
          poussiere(fx, P.x - P.l / 2, -3, 8);
          poussiere(fx, P.x + P.l / 2, -3, 8);
        } else if (P.type === 'colle') {
          eclats(fx, P.x, -5, 12, GLU);
        } else if (P.type === 'pics') {
          eclats(fx, P.x, -8, 8, ACIER);
        } else if (P.type === 'trappe') {
          poussiere(fx, P.x, -3, 8, '#b8956a');
        }
      }

      if (v.emission <= 0 && P.type === 'feu') {
        v.emission = fx.reduit ? 0.12 : 0.045;
        particule(fx, P.x + (hasard(fx) - 0.5) * P.l,
          -30, -10, -45 - hasard(fx) * 40,
          -10, 0.4, 2.4, OR, 1);
      }
      if (v.emission <= 0 && P.type === 'boulet') {
        const x = racine.Mechant.boulet(P);
        if (x != null) {
          v.emission = fx.reduit ? 0.15 : 0.055;
          poussiere(fx, x + 12, -3, 2);
        }
      }
    }

    fx.presents.clear();
    fx.ordre.length = 0;

    for (const h of p.heros) {
      const v = aspect(fx, h);
      fx.presents.add(h.id);
      fx.ordre.push(h);
      v.impact = MAX(0, v.impact - dt);
      v.poussiere -= dt;

      if (h.etat === 'marche' && !h.pause && !h.sonne &&
          v.poussiere <= 0 && p.etat === 'joue') {
        v.poussiere = fx.reduit ? 0.32 : h.type === 'fonceur' ? 0.1 : 0.22;
        particule(fx, h.x - 12, -3, -20, -12, -5,
          0.3, 2.8, h.colle > 0 ? GLU : '#88a49b', 0);
      }

      if (h.etat === 'mort' && h.cause === 'feu' &&
          h.t > 0.68 && !v.cendres) {
        v.cendres = true;
        poussiere(fx, h.x, -10, 10, '#657773');
      }
    }

    for (const id of fx.heros.keys()) {
      if (!fx.presents.has(id)) fx.heros.delete(id);
    }
    if (fx.bulle && !fx.presents.has(fx.bulle.id)) fx.bulle = null;

    // Les voisins se décalent en profondeur sans modifier leur centre x.
    fx.ordre.sort((a, b) => a.id - b.id);
    for (let j = 0; j < fx.ordre.length; j++) {
      const h = fx.ordre[j];
      const v = aspect(fx, h);
      let rang = 0;
      if (h.etat === 'marche') {
        let occupes = 0;
        for (let k = 0; k < j; k++) {
          const o = fx.ordre[k];
          if (o.etat === 'marche' && ABS(o.x - h.x) < 43) {
            occupes |= 1 << aspect(fx, o).rang;
          }
        }
        while (rang < 3 && (occupes & (1 << rang))) rang++;
      }
      v.rang = rang;
      v.decalage += (rang * 9 - v.decalage) * MIN(1, dt * 13);
    }
    fx.ordre.sort((a, b) =>
      aspect(fx, b).decalage - aspect(fx, a).decalage || b.id - a.id);

    for (const q of fx.particules) {
      if (q.vie <= 0) continue;
      q.vie -= dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt + q.g * dt * dt * 0.5;
      q.vy += q.g * dt;
      q.a += q.va * dt;
      if (q.type === 3 ? q.y > 1.04 : q.y > 5 && q.vy > 0) q.vie = 0;
    }
  }

  // Primitives vectorielles.

  function forme(c, couleur, trait = null, ep = 2) {
    if (couleur) {
      c.fillStyle = couleur;
      c.fill();
    }
    if (trait && ep > 0) {
      c.strokeStyle = trait;
      c.lineWidth = ep;
      c.stroke();
    }
  }

  function rect(c, x, y, w, h, couleur) {
    c.fillStyle = couleur;
    c.fillRect(x, y, w, h);
  }

  function cheminBoite(c, x, y, w, h, r) {
    r = MAX(0, MIN(r, w / 2, h / 2));
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  function boite(c, x, y, w, h, r, couleur, trait = null, ep = 2) {
    cheminBoite(c, x, y, w, h, r);
    forme(c, couleur, trait, ep);
  }

  function rond(c, x, y, r, couleur, trait = null, ep = 2) {
    if (r <= 0) return;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    forme(c, couleur, trait, ep);
  }

  function ovale(c, x, y, rx, ry, couleur, trait = null, ep = 2) {
    if (rx <= 0 || ry <= 0) return;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, TAU);
    forme(c, couleur, trait, ep);
  }

  function ligne(c, x1, y1, x2, y2, couleur, ep = 2) {
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    forme(c, null, couleur, ep);
  }

  function triangle(c, x1, y1, x2, y2, x3, y3, couleur, trait, ep) {
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.lineTo(x3, y3);
    c.closePath();
    forme(c, couleur, trait, ep);
  }

  function etoile(c, x, y, r, couleur, a = 0) {
    c.beginPath();
    for (let j = 0; j < 8; j++) {
      const angle = a + j * PI / 4;
      const rayon = j % 2 ? r * 0.32 : r;
      const xx = x + COS(angle) * rayon;
      const yy = y + SIN(angle) * rayon;
      if (j) c.lineTo(xx, yy);
      else c.moveTo(xx, yy);
    }
    c.closePath();
    forme(c, couleur);
  }

  function vis(c, x, y, r = 2) {
    rond(c, x, y, r, CLAIR, ENCRE, 1);
    ligne(c, x - r * 0.45, y + r * 0.45,
      x + r * 0.45, y - r * 0.45, ENCRE, 0.9);
  }

  function decoupe(c, x, y, w, h) {
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
  }

  function joyeux(c, x, y, r, couleur = ENCRE) {
    c.beginPath();
    c.moveTo(x - r, y + 1);
    c.quadraticCurveTo(x, y - r * 1.5, x + r, y + 1);
    forme(c, null, couleur, 2.3);
  }

  // La voûte reste sombre et les torches restent en hauteur.

  function torche(c, x, y, t, A) {
    const a = SIN(t * 8 + x);
    c.save();
    c.translate(x, y);
    c.globalAlpha = 0.06;
    rond(c, 0, -8, 34, A.halo);
    c.globalAlpha = 0.09;
    rond(c, 0, -8, 21, A.halo);
    c.globalAlpha = 0.78;
    boite(c, -4, 0, 8, 17, 3, '#65543a', ENCRE, 2);
    boite(c, -7, -2, 14, 6, 2, '#4d7170', ENCRE, 2);
    c.beginPath();
    c.moveTo(-5, 0);
    c.quadraticCurveTo(-10, -7, -4, -15 + a);
    c.lineTo(-1, -9);
    c.quadraticCurveTo(4, -16, 1 + a * 3, -23);
    c.quadraticCurveTo(14, -8, 5, 0);
    c.closePath();
    forme(c, A.flamme, ENCRE, 1.5);
    c.beginPath();
    c.moveTo(-3, 0);
    c.quadraticCurveTo(-5, -6, 1 + a, -13);
    c.quadraticCurveTo(6, -4, 3, 0);
    forme(c, A.coeur);
    c.restore();
  }

  function decor(c, g, H, t, A, nuit) {
    rect(c, 0, 0, 360, H, A.fond);
    c.save();
    decoupe(c, 0, g.haut, 360, g.sol - g.haut);
    rect(c, 0, g.haut, 360, g.sol - g.haut, A.mur);

    for (let y = g.haut, j = 0; y < g.sol; y += 37, j++) {
      for (let x = j % 2 ? -40 : 0; x < 360; x += 80) {
        rect(c, x + 1, y + 1, 78, 35,
          (j + Math.floor(x / 80)) % 3 ? A.mur : A.pierre);
        rect(c, x, y, 80, 1, A.joint);
        rect(c, x, y, 1, 37, A.joint);
      }
    }

    const hauteur = g.sol - 64;
    if (hauteur > 190) {
      const sommet = 78;
      const r = MIN(139, (hauteur - 80) * 0.55);
      const centre = sommet + r;
      c.beginPath();
      c.moveTo(180 - r, g.sol);
      c.lineTo(180 - r, centre);
      c.arc(180, centre, r, PI, TAU);
      c.lineTo(180 + r, g.sol);
      c.closePath();
      forme(c, A.arche, A.pierre, 12);

      c.beginPath();
      c.arc(180, centre, r + 10, PI, TAU);
      forme(c, null, A.joint, 4);

      for (let j = -2; j <= 2; j++) {
        const x = j * r * 0.29;
        const y = centre - Math.sqrt(MAX(0, r * r - x * x));
        ligne(c, 180 + x, y + 7, 180 + x, g.sol, A.joint, 4);
      }

      if (hauteur > 285) {
        for (let j = 0; j < 2; j++) {
          const x = j ? 328 : 32;
          const y = 145 + MIN(105, (hauteur - 285) * 0.3);
          torche(c, x, y, t + j, A);
        }
      }
    }

    for (let j = 0; j < 2; j++) {
      const x = j ? 344 : -6;
      rect(c, x, 64, 22, hauteur, A.joint);
      for (let y = 66; y < g.sol; y += 43) {
        boite(c, x, y, 22, 40, 3, A.pierre, A.joint, 1.5);
        if (nuit === 3) rect(c, x + 2, y + 37, 18, 2, '#554c32');
      }
    }

    c.globalAlpha = 0.28;
    rect(c, 0, g.sol - 112, 360, 112, NOIR);
    c.restore();

    rect(c, 0, g.sol, 360, H - g.sol, '#071f23');
    for (let j = 0; j < 9; j++) {
      const x = j * 40;
      boite(c, x + 1, g.sol + 1, 38, 17, 3, A.dalle, ENCRE, 1.5);
      ligne(c, x + 4, g.sol + 3, x + 36, g.sol + 3, A.bord, 1.5);
    }
    rect(c, 0, g.sol, 360, 2, A.bord);
  }

  // Bande de portée et liaison avec la commande correspondante.

  function liaison(c, P, k, g) {
    const x = k ? 267.5 : 92.5;
    const y = g.sol;
    const pret = racine.Mechant.pret(P);

    c.beginPath();
    c.moveTo(P.x, y + 12);
    c.lineTo(P.x, y + 20);
    c.quadraticCurveTo(P.x, y + 24, (P.x + x) / 2, y + 25);
    c.quadraticCurveTo(x, y + 26, x, y + 30);
    c.lineTo(x, g.boutons + 12);
    forme(c, null, NOIR, 7);
    forme(c, null, pret ? OR : '#98783d', 3.5);
    rond(c, P.x, y + 17, 4, pret ? OR : '#98783d', NOIR, 1.5);
  }

  function zone(c, P, sol, t, reduit) {
    const pret = racine.Mechant.pret(P);
    const x = P.x - P.l / 2;
    const l = P.l;
    const trappe = P.type === 'trappe';
    const y = sol + (trappe ? 10 : 1);
    const h = trappe ? 8 : 14;

    c.save();
    decoupe(c, x, sol - 7, l, 27);

    if (pret) {
      c.globalAlpha = reduit ? 0.15 : 0.15 + SIN(t * 4) * 0.04;
      rect(c, x, sol - 6, l, 23, OR);
      c.globalAlpha = 1;
    }

    rect(c, x, y, l, h, pret ? OR_F : '#17383b');
    rect(c, x, y, l, h - 3, pret ? OR : '#35575a');
    rect(c, x, y, l, 2, pret ? '#fff1a0' : '#527072');

    for (let xx = x + 8; xx < x + l - 5; xx += 13) {
      ligne(c, xx, y + h - 3, xx + 4, y + 3,
        pret ? '#e5a331' : '#29484b', 2);
    }

    for (let d = 0; d < 2; d++) {
      const xx = d ? x + l - 4 : x;
      rect(c, xx, sol - 5, 4, h + (y - sol) + 5,
        pret ? '#fff1a0' : '#557074');
    }
    c.restore();
  }

  function pics(c, P, sol, s, t) {
    const etat = phase(P);
    const gauche = P.x - P.l / 2;
    const pas = P.l / 6;
    let h = 8;
    if (etat === 1) h += 13 * doux(P.t / P.delai);
    if (etat === 2) h = 57 + SIN(t * 32) * 2;
    if (etat === 3) {
      h = 5 + 52 * (1 - doux((P.t - P.delai - P.actif) / 0.14));
    }
    h *= s;

    c.save();
    decoupe(c, gauche, sol - 72 * s, P.l, 72 * s + 1);
    for (let j = 0; j < 6; j++) {
      const x = gauche + pas * (j + 0.5);
      const y = sol - h - (etat === 2 ? j % 2 * 4 : 0);
      ovale(c, x, sol, pas * 0.47, 3, NOIR);
      triangle(c, x - pas * 0.46, sol + 2, x, y,
        x + pas * 0.46, sol + 2,
        etat === 3 ? '#597a7c' : ACIER, ENCRE, 2);
      triangle(c, x - pas * 0.29, sol, x, y + 4, x, sol,
        etat === 3 ? '#87a5a4' : BLANC);
    }
    c.restore();
  }

  function basPresse(P, g, s) {
    const repos = MAX(g.haut + 34, g.sol - 97 * s);
    const etat = phase(P);
    if (etat === 1) {
      return repos + (g.sol - repos) * doux((P.t / P.delai - 0.28) / 0.72);
    }
    if (etat === 2) return g.sol;
    if (etat === 3) {
      return g.sol + (repos - g.sol) * doux((P.t - P.delai - P.actif) / 0.28);
    }
    return repos;
  }

  function presse(c, P, g, s, content) {
    const etat = phase(P);
    const bas = basPresse(P, g, s);
    const hauteur = MIN(43 * s, bas - g.haut);
    const y = bas - hauteur;
    const x = P.x;
    const l = P.l;
    const gauche = x - l / 2;
    const depart = MAX(g.haut, g.sol - 160 * s);

    c.save();
    decoupe(c, gauche, g.haut, l, g.sol - g.haut);
    for (let d = -1; d <= 1; d += 2) {
      const xx = x + d * 29;
      boite(c, xx - 6, depart, 12, MAX(1, y - depart + 5),
        3, '#3c6266', ENCRE, 2);
      rect(c, xx - 3, depart + 1, 3, MAX(0, y - depart), '#72918c');
    }

    boite(c, gauche + 1.5, y, l - 3, hauteur - 1, 6,
      etat === 3 ? '#47696c' : '#74969a', ENCRE, 3);
    boite(c, gauche + 5, y + 3, l - 10, 5, 2,
      etat === 3 ? '#5d7b78' : '#b0ccc1');
    boite(c, gauche + 1, bas - 10, l - 2, 9, 2, '#28494e', ENCRE, 2);

    for (let xx = gauche + 6; xx < gauche + l - 8; xx += 12) {
      ligne(c, xx, bas - 3, xx + 5, bas - 8,
        etat === 3 ? '#648180' : OR, 3.5);
    }

    const yy = y + hauteur * 0.4;
    for (let d = -1; d <= 1; d += 2) {
      const xx = x + d * 13;
      if (content) joyeux(c, xx, yy, 6);
      else if (etat === 3) ligne(c, xx - 5, yy, xx + 5, yy, ENCRE, 3);
      else {
        ovale(c, xx, yy, 8, 6, etat === 2 ? CORAIL : BLANC, ENCRE, 2);
        rond(c, xx - d * 2, yy + 1, 3, NOIR);
        ligne(c, xx - d * 7, yy - 3, xx + d * 7, yy - 8, ENCRE, 3.5);
      }
      vis(c, x + d * 41, yy, 2.5);
    }
    c.restore();
  }

  function gargouille(c, P, g, s, t, content) {
    const etat = phase(P);
    const droite = P.x + P.l / 2;
    const x = droite + 22;
    const y = MAX(g.haut + 32, g.sol - 86 * s);
    const gonfle = etat === 1 ? doux(P.t / P.delai) : 0;

    c.save();
    c.translate(x, y);
    c.scale(s, s);

    boite(c, 6, -20, 23, 45, 5, '#244a4d', ENCRE, 2.5);
    triangle(c, -15, -12, -21, -32, 1, -20, '#86aaa1', ENCRE, 2);
    triangle(c, 3, -18, 21, -31, 16, -5, '#86aaa1', ENCRE, 2);
    boite(c, -23, -22, 41, 38, 12,
      etat === 3 ? '#426766' : '#62918c', ENCRE, 2.5);
    ovale(c, 4, 0, 13 + gonfle * 4, 11 + gonfle * 3,
      '#467b77', ENCRE, 2);

    if (content) joyeux(c, -9, -8, 6);
    else if (etat === 3) ligne(c, -16, -8, -4, -8, ENCRE, 3);
    else {
      ovale(c, -10, -9, 8, 7, etat === 1 ? OR : BLANC, ENCRE, 2);
      rond(c, -13, -7, 3, ENCRE);
      ligne(c, -19, -16, -2, -11, ENCRE, 3.5);
    }

    boite(c, -29, -3, 25, 16, 7, '#77a29a', ENCRE, 2);
    rond(c, -23, 1, 1.8, ENCRE);
    rond(c, -16, 1, 1.8, ENCRE);
    const ouverture = etat === 2 ? 10 : 4 + gonfle * 5;
    ovale(c, -22, 12, 11, ouverture, NOIR, ENCRE, 2);
    if (etat === 1 || etat === 2) {
      ovale(c, -22, 13, 8, ouverture * 0.7, etat === 1 ? CORAIL : OR);
    }
    triangle(c, -29, 8, -24, 8, -26, 14, BLANC);
    triangle(c, -18, 8, -13, 8, -16, 14, BLANC);
    c.restore();

    if (etat !== 2) return;
    const gauche = P.x - P.l / 2;
    const bouche = y + 12 * s;

    c.save();
    decoupe(c, gauche, g.haut, P.l, g.sol - g.haut);
    c.beginPath();
    c.moveTo(droite, bouche - 8);
    c.quadraticCurveTo(droite - 35, bouche + 7, droite - 55, g.sol - 17);
    c.lineTo(droite - 10, g.sol - 5);
    c.quadraticCurveTo(droite - 10, bouche + 18, droite, bouche + 8);
    c.closePath();
    forme(c, CORAIL);

    ligne(c, droite - 3, bouche + 2, droite - 30, g.sol - 25, OR, 9);
    rect(c, gauche, g.sol - 18, P.l, 18, CORAIL);

    for (let j = 0; j < 8; j++) {
      const xx = gauche + (j + 0.5) * P.l / 8;
      const h = (49 + 9 * SIN(t * 19 + j * 2.4) + 5 * COS(t * 13 + j)) * s;
      const vent = SIN(t * 16 + j) * 6;
      c.beginPath();
      c.moveTo(xx - 13, g.sol);
      c.quadraticCurveTo(xx - 18, g.sol - h * 0.48,
        xx - 6, g.sol - h * 0.76);
      c.lineTo(xx - 2, g.sol - h * 0.46);
      c.quadraticCurveTo(xx + 4, g.sol - h * 0.75, xx + vent, g.sol - h);
      c.quadraticCurveTo(xx + 19, g.sol - h * 0.46, xx + 11, g.sol);
      c.closePath();
      forme(c, CORAIL);

      c.beginPath();
      c.moveTo(xx - 9, g.sol);
      c.quadraticCurveTo(xx - 10, g.sol - h * 0.3,
        xx + vent * 0.5, g.sol - h * 0.72);
      c.quadraticCurveTo(xx + 12, g.sol - h * 0.29, xx + 9, g.sol);
      c.closePath();
      forme(c, OR);
      ovale(c, xx, g.sol - 5, 7, 7 + SIN(t * 12 + j) * 2, '#fff1ab');
    }
    c.restore();
  }

  function ouvertureTrappe(P, p) {
    if (P.t < P.delai) return 0;
    let u = actif(P) ? doux((P.t - P.delai) / 0.045)
      : 1 - doux((P.t - P.delai - P.actif) / 0.17);
    for (const h of p.heros) {
      if (h.etat === 'mort' && h.cause === 'trappe' &&
          ABS(h.x - P.x) <= P.l / 2) {
        u = MAX(u, 1 - doux((h.t - 0.47) / 0.15));
      }
    }
    return u;
  }

  function trappe(c, P, p, sol) {
    const u = ouvertureTrappe(P, p);
    const demi = P.l / 2;
    const bois = racine.Mechant.pret(P) ? '#b57036' : '#76523c';

    c.save();
    decoupe(c, P.x - demi, sol - 4, P.l, 15);
    rect(c, P.x - demi, sol - 1, P.l, 13, '#020c10');

    if (u > 0) {
      ovale(c, P.x, sol + 2, demi * u, 8, '#020c10');
    }

    for (let d = -1; d <= 1; d += 2) {
      c.save();
      c.translate(P.x + d * demi, sol);
      c.scale(-d, 1);
      c.rotate(u * 1.48);
      boite(c, 0, -2, demi - 0.5, 12, 2, bois, ENCRE, 1.6);
      rect(c, 2, -1, demi - 4, 2, '#e5a359');
      ligne(c, 5, 5, demi - 5, 5, '#633b26', 1.5);
      boite(c, 1, 0, 9, 9, 2, '#72918b', ENCRE, 1.5);
      vis(c, 5, 4, 1.7);
      boite(c, demi - 6, 0, 5, 9, 1, '#789393', ENCRE, 1);
      c.restore();
      rond(c, P.x + d * (demi - 3), sol + 2, 3.4, ACIER, ENCRE, 1.5);
    }
    c.restore();
  }

  function grenouille(c, P, g, s, t, content) {
    const etat = phase(P);
    const x = P.x;
    const y = MAX(g.haut + 28, g.sol - 93 * s);
    const crache = etat === 1 || (etat === 2 && P.t - P.delai < 0.24);
    const gonfle = etat === 1 ? doux(P.t / P.delai) : 0;
    const pierre = etat === 3 ? '#42645a' : '#6e9c7d';

    c.save();
    c.translate(x, y);
    c.scale(s, s);
    boite(c, -29, -22, 58, 39, 8, '#2d5550', ENCRE, 2.5);

    for (let d = -1; d <= 1; d += 2) {
      rond(c, d * 18, -14, 12, pierre, ENCRE, 2.5);
      if (etat === 3) ligne(c, d * 18 - 6, -14, d * 18 + 6, -14, ENCRE, 3);
      else if (content) joyeux(c, d * 18, -14, 5);
      else {
        rond(c, d * 18, -14, 8, '#e5ef9e', ENCRE, 1.7);
        ovale(c, d * 18, -13, 2.7, 5.5, NOIR);
        rond(c, d * 18 - 1, -16, 1.2, BLANC);
      }
    }

    ovale(c, 0, 3, 30 + gonfle * 4, 18 + gonfle * 3, pierre, ENCRE, 2.5);
    for (let d = -1; d <= 1; d += 2) {
      ovale(c, d * 20, 4, 6, 5, '#9abd83');
      rond(c, d * 5, -4, 1.8, ENCRE);
    }
    ovale(c, 0, 9, 18, crache ? 10 : 5, NOIR, ENCRE, 1.5);
    if (etat !== 3) {
      ovale(c, 0, 11, 12, crache ? 6 : 2.5, GLU_F);
      ovale(c, -4, 10, 6, 1.8, GLU);
    }
    c.restore();

    if (crache) {
      const u = etat === 1 ? doux(P.t / P.delai) : 1;
      const bouche = y + 10 * s;
      const bas = bouche + (g.sol - bouche - 4) * u;
      c.beginPath();
      c.moveTo(x - 5, bouche);
      c.quadraticCurveTo(x + 4, bouche + 18, x - 9, bas);
      c.lineTo(x + 9, bas);
      c.quadraticCurveTo(x + 6, bouche + 18, x + 5, bouche);
      forme(c, GLU, GLU_F, 1.5);
      ligne(c, x - 2, bouche, x - 3, bas, '#e6ff99', 2);
    }

    if (etat !== 2) return;
    const gauche = x - P.l / 2;
    c.save();
    decoupe(c, gauche, g.sol - 28, P.l, 28);
    boite(c, gauche, g.sol - 10, P.l, 13, 6, GLU_F, ENCRE, 2);
    ovale(c, x, g.sol - 5, P.l / 2, 7, GLU);

    for (let j = 0; j < 8; j++) {
      const xx = gauche + (j + 0.5) * P.l / 8;
      const a = t * 4 + j * 2.1;
      const r = 3 + 2 * SIN(a);
      ovale(c, xx, g.sol - 8, 6 + r, 2 + r, GLU);
      ovale(c, xx - 1, g.sol - 9 - r * 0.45, r, 1.3, '#ecffa3');
      if (j % 2 === 0) {
        const u = (t + j * 0.37) % 1;
        rond(c, xx + SIN(a) * 2, g.sol - 8 - u * 17,
          3 * (1 - u), '#dfff82', GLU_F, 0.8);
      }
    }
    c.restore();
  }

  function roche(c, x, y, r, angle, pret, content) {
    c.save();
    c.translate(x, y);
    c.scale(r / 20, r / 20);
    c.rotate(angle);

    rond(c, 0, 0, 18.8, '#536f76', pret ? OR : ENCRE, 2.4);
    ovale(c, -3, -3, 15, 14, '#78959a');
    c.beginPath();
    c.moveTo(-16, -7);
    c.quadraticCurveTo(-11, -18, 0, -16);
    c.quadraticCurveTo(8, -16, 12, -10);
    forme(c, null, '#b2c8bc', 2.6);

    for (let j = 0; j < 5; j++) {
      const a = j * TAU / 5 + 0.37;
      const xx = COS(a) * 15;
      const yy = SIN(a) * 15;
      ovale(c, xx, yy, 2.4, 1.8, '#3c5962');
      ligne(c, xx - 1, yy + 2, xx + 1, yy + 2, '#90aca6', 0.9);
    }

    ligne(c, 2, -17, -1, -12, '#3e5b62', 1.4);
    ligne(c, -1, -12, 3, -10, '#3e5b62', 1.4);
    ligne(c, 3, -10, 0, -7, '#3e5b62', 1.4);

    for (let d = -1; d <= 1; d += 2) {
      if (content) joyeux(c, d * 6, -3, 4);
      else {
        ovale(c, d * 6, -3, 5.5, 5, BLANC, ENCRE, 1.6);
        rond(c, d * 4.5, -2.5, 2.4, NOIR);
        rond(c, d * 4.5 - 0.5, -3.4, 0.7, BLANC);
        ligne(c, d * 12, -10, d * 1.5, -5, ENCRE, 3.5);
      }
    }

    c.beginPath();
    c.moveTo(-10, 5);
    c.quadraticCurveTo(0, 2, 10, 5);
    c.quadraticCurveTo(6, 14, 0, 13);
    c.quadraticCurveTo(-8, 13, -10, 5);
    forme(c, NOIR, ENCRE, 1.5);
    for (let j = 0; j < 4; j++) {
      const xx = -8 + j * 4;
      triangle(c, xx, 5, xx + 4, 5, xx + 2, 9, BLANC);
    }
    ovale(c, 1, 11, 4, 1.4, CORAIL);
    c.restore();
  }

  function bouletRepos(c, P, g, t, reduit, content) {
    const M = racine.Mechant;
    const r = M.RAYON;
    const etat = phase(P);
    if (etat !== 0 && etat !== 1) return;

    const u = etat === 1 ? doux(P.t / P.delai) : 0;
    const repos = MAX(g.haut + r + 3, g.sol - r - 33);
    const y = repos + (g.sol - r - repos) * u;
    const x = 359 + 6 * u;

    ligne(c, P.x + P.l / 2, g.sol - 4,
      333, repos + r - 2, '#38575a', 5);
    boite(c, 325, repos + r - 3, 39, 6, 2, '#577576', ENCRE, 2);
    roche(c, x, y, r, reduit ? 0 : -0.15 + SIN(t * 3) * 0.025,
      etat === 0, content);
  }

  function bouletActif(c, P, sol) {
    const M = racine.Mechant;
    const x = M.boulet(P);
    if (x == null) return;
    const r = M.RAYON;
    ovale(c, x, sol - 1, r * 0.94, 4, NOIR);
    roche(c, x, sol - r, r, (x - M.LARGEUR - 5) / r, false, false);
  }

  // Trésor.

  function coffre(c, x, y, s, t, brillant = true) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    ovale(c, 0, 0, 13, 3, '#092327');
    boite(c, -11, -13, 22, 13, 3, '#aa552a', ENCRE, 2);
    boite(c, -11, -20, 22, 11, 5, '#d98232', ENCRE, 2);
    boite(c, -9, -18, 18, 4, 2, '#f3aa40');
    rect(c, -8, -18, 3, 16, OR);
    rect(c, 5, -18, 3, 16, OR);
    ligne(c, -10, -10, 10, -10, ENCRE, 2);
    boite(c, -3.5, -12, 7, 7, 1.5, OR, ENCRE, 1.5);
    rond(c, 0, -9, 1.2, ENCRE);
    ligne(c, 0, -9, 0, -7, ENCRE, 1.2);

    if (brillant) {
      const a = MAX(0, SIN(t * 3.7 + x));
      if (a > 0.3) etoile(c, 8, -19, a * 5.5, BLANC, t * 0.5);
    }
    c.restore();
  }

  function vide(c, x, y) {
    boite(c, x - 10, y - 19, 20, 18, 4, '#0b2528', '#55726b', 1.6);
    ligne(c, x - 9, y - 10, x + 9, y - 10, '#55726b', 1.3);
    boite(c, x - 2.5, y - 12, 5, 5, 1, '#213e3c', '#55726b', 1);
  }

  function tresor(c, p, sol, t) {
    boite(c, 284, sol - 6, 74, 7, 3, '#58402b', ENCRE, 2);

    for (let j = 0; j < p.orMax; j++) {
      const x = placeCoffre(j);
      if (j < p.or) {
        for (let k = 0; k < 5; k++) {
          const xx = x - 8 + k * 4;
          const h = 3 + (2 - ABS(k - 2)) * 3;
          for (let z = 0; z < h; z += 3) {
            ovale(c, xx, sol - 5 - z, 5, 2.2, OR, OR_F, 1);
          }
        }
        coffre(c, x, sol - 9, 0.93, t + j);
        ovale(c, x - 7, sol - 3, 6, 2.4, OR, OR_F, 1);
        ovale(c, x + 4, sol - 4, 5, 2.2, '#ffe887', OR_F, 1);
      } else {
        vide(c, x, sol - 7);
      }
    }

    if (p.or > 0) {
      etoile(c, 291, sol - 19, 3.5 + SIN(t * 4), BLANC, t * 0.4);
    }
  }

  // Personnages dans un repère local d'environ 49 unités de haut.

  function epee(c, pas, course, sombre) {
    c.save();
    c.translate(10, -17);
    c.rotate(0.82 + SIN(pas) * 0.13 * course);
    c.beginPath();
    c.moveTo(-3.5, -5);
    c.lineTo(-3.5, -23);
    c.lineTo(0, -30);
    c.lineTo(3.5, -23);
    c.lineTo(3.5, -5);
    c.closePath();
    forme(c, sombre ? NOIR : ACIER, ENCRE, 1.9);
    if (!sombre) {
      triangle(c, 0, -27, 0, -6, -2.5, -6, BLANC);
      ligne(c, 1, -21, 1, -8, '#648f95', 1.1);
    }
    boite(c, -7, -7, 14, 4, 2, sombre ? NOIR : OR, ENCRE, 1.5);
    boite(c, -2, -3, 4, 7, 1, sombre ? NOIR : '#96532c', ENCRE, 1.3);
    rond(c, 0, 5, 3, sombre ? NOIR : OR, ENCRE, 1.5);
    c.restore();
  }

  function cape(c, onde, bleu, sombre) {
    c.beginPath();
    c.moveTo(-6, -26);
    c.quadraticCurveTo(-14, -24, -22, -19 + onde);
    c.quadraticCurveTo(-18, -15 + onde, -22, -9 + onde);
    c.quadraticCurveTo(-13, -7, -5, -12);
    c.lineTo(2, -21);
    c.closePath();
    forme(c, sombre ? NOIR : bleu ? '#247b99' : ROUGE, ENCRE, 2);
    if (!sombre) {
      c.beginPath();
      c.moveTo(-7, -23);
      c.quadraticCurveTo(-15, -19 + onde, -18, -17 + onde);
      forme(c, null, bleu ? EAU : CORAIL, 3);
    }
  }

  function casque(c, bleu, sombre, onde) {
    const metal = sombre ? NOIR : ACIER;
    const plume = sombre ? NOIR : bleu ? EAU : CORAIL;

    c.beginPath();
    c.moveTo(-2, -39);
    c.quadraticCurveTo(-4, -49, -12, -48 + onde);
    c.quadraticCurveTo(-19, -47 + onde, -16, -41 + onde);
    c.quadraticCurveTo(-12, -45 + onde, -8, -40);
    c.lineTo(-6, -36);
    c.closePath();
    forme(c, plume, ENCRE, 1.8);

    if (!sombre) ligne(c, -13, -46 + onde, -8, -45 + onde,
      bleu ? '#bcf8ff' : '#ff9b57', 1.5);

    c.beginPath();
    c.moveTo(-14, -28);
    c.quadraticCurveTo(-16, -41, -4, -43);
    c.quadraticCurveTo(9, -46, 14, -33);
    c.lineTo(13, -29);
    c.closePath();
    forme(c, metal, ENCRE, 2.2);

    if (!sombre) {
      c.beginPath();
      c.moveTo(-10, -35);
      c.quadraticCurveTo(-7, -40, -2, -40);
      forme(c, null, BLANC, 2);
    }

    boite(c, -15, -34, 31, 6, 3, metal, ENCRE, 2);
    boite(c, -15, -30, 6, 11, 3, metal, ENCRE, 1.8);
    if (!sombre) vis(c, -12, -26, 1.5);

    if (bleu && !sombre) {
      boite(c, -4, -43, 6, 12, 2, '#659fae', ENCRE, 1.4);
      etoile(c, -1, -34, 3.6, BLANC);
    }
  }

  function visage(c, doute, ravi, sombre, cligne, surpris, t) {
    const yy = -25;
    for (let j = 0; j < 2; j++) {
      const x = j ? 8 : -1;
      if (cligne) {
        ligne(c, x - 3, yy, x + 3, yy + 0.3, sombre ? BLANC : ENCRE, 1.8);
      } else if (ravi) {
        joyeux(c, x, yy, 3);
      } else {
        const h = doute || surpris ? 5.8 : 4.8;
        ovale(c, x, yy, 4.5, h, BLANC, sombre ? NOIR : ENCRE, 1.3);
        const regard = doute ? SIN(t * 11) * 1.3 : 1.2;
        rond(c, x + regard, yy + (surpris ? -1 : 0),
          surpris ? 1.3 : 2.1, NOIR);
        rond(c, x + regard + 0.5, yy - 1, 0.6, BLANC);
      }
    }

    if (sombre) return;

    if (doute) {
      ligne(c, -5, -30, 1, -32, ENCRE, 1.7);
      ligne(c, 6, -32, 11, -30, ENCRE, 1.7);
      ovale(c, 13, -21, 1.5, 2.6, EAU, ENCRE, 0.7);
    }

    if (surpris || doute) {
      ovale(c, 5, -17.8, surpris ? 3 : 2.1, surpris ? 3.3 : 2, ENCRE);
    } else {
      c.beginPath();
      c.moveTo(1, -18);
      c.quadraticCurveTo(5, ravi ? -11 : -14, 10, -19);
      c.quadraticCurveTo(5, -17, 1, -18);
      forme(c, ROUGE, ENCRE, 1.4);
    }

    if (!surpris) ovale(c, -6, -20, 2.7, 1.3, '#f29370');
  }

  function naif(c, bleu, sombre, onde, doute, ravi, cligne, surpris, t) {
    boite(c, -10, -24, 21, 15, 6,
      sombre ? NOIR : bleu ? '#378fae' : '#45858c', ENCRE, 2);
    boite(c, -10, -15, 21, 5, 2, sombre ? NOIR : '#774529', ENCRE, 1.5);
    boite(c, -2, -15, 6, 5, 1, sombre ? NOIR : OR, ENCRE, 1);
    rond(c, 0, -26, 14, sombre ? NOIR : PEAU, ENCRE, 2.3);
    ovale(c, 12, -22, 3.6, 3, sombre ? NOIR : PEAU, ENCRE, 1.3);
    casque(c, bleu, sombre, onde * 0.55);
    visage(c, doute, ravi, sombre, cligne, surpris, t);
  }

  function bouclier(c, sombre, t, reduit) {
    c.save();
    c.translate(15, -16);
    c.rotate(reduit ? -0.1 : -0.1 + SIN(t * 32) * 0.045);
    c.beginPath();
    c.moveTo(-8, -11);
    c.quadraticCurveTo(0, -15, 8, -11);
    c.lineTo(8, 0);
    c.quadraticCurveTo(7, 8, 0, 12);
    c.quadraticCurveTo(-8, 7, -8, 0);
    c.closePath();
    forme(c, sombre ? NOIR : '#73b69a', ENCRE, 2.4);
    if (!sombre) {
      ligne(c, -5, -9, 5, -9, '#c6e6c2', 1.6);
      ligne(c, 0, -10, 0, 8, '#3e776b', 2);
      rond(c, 0, -1, 4, '#c8ded0', ENCRE, 1.5);
      rond(c, -1, -2, 1.3, BLANC);
    }
    c.restore();
  }

  function trouillard(c, sombre, ravi, cligne, surpris, t, reduit) {
    const tremble = reduit ? 0 : SIN(t * 35);
    const metal = sombre ? NOIR : '#76b4aa';

    boite(c, -6, -26, 12, 16, 4, sombre ? NOIR : '#68b88b', ENCRE, 2);
    boite(c, -6, -15, 13, 4, 1.5, sombre ? NOIR : '#725034', ENCRE, 1.5);

    c.save();
    c.translate(tremble * 0.6, 0);
    ovale(c, 0, -27, 11, 13, sombre ? NOIR : PEAU, ENCRE, 2);
    c.save();
    c.translate(-1, -1);
    c.scale(0.91, 1);
    visage(c, !ravi && !sombre, ravi, sombre, cligne, surpris, t);
    c.restore();

    c.save();
    c.translate(0, -26);
    c.rotate(0.075 + tremble * 0.025);
    c.beginPath();
    c.moveTo(-18, 0);
    c.quadraticCurveTo(-20, -19, -3, -21);
    c.quadraticCurveTo(17, -23, 18, -2);
    c.closePath();
    forme(c, metal, ENCRE, 2.5);
    boite(c, -20, -5, 40, 7, 3, metal, ENCRE, 2);
    boite(c, -17, -2, 6, 10, 2, metal, ENCRE, 1.7);
    if (!sombre) {
      c.beginPath();
      c.moveTo(-13, -11);
      c.quadraticCurveTo(-10, -17, -3, -17);
      forme(c, null, '#c0e8d4', 2.5);
      vis(c, -14, -1.5, 1.5);
      vis(c, 14, -1.5, 1.5);
    }
    c.restore();

    if (!sombre && !ravi) {
      for (let j = 0; j < 2; j++) {
        const u = (t * 2.1 + j * 0.5) % 1;
        const x = -17 - j * 4 - SIN(u * PI) * 2;
        const y = -29 + u * 15;
        ovale(c, x, y, 1.7, 2.9, EAU, ENCRE, 0.7);
        rond(c, x - 0.4, y - 1, 0.65, BLANC);
      }
    }
    c.restore();
  }

  function fonceur(c, sombre, ravi, cligne, surpris, t, onde) {
    boite(c, -9, -25, 18, 16, 5, sombre ? NOIR : '#df492b', ENCRE, 2);
    boite(c, -9, -15, 19, 5, 2, sombre ? NOIR : '#663824', ENCRE, 1.5);

    if (!sombre) {
      triangle(c, -5, -24, 4, -24, -3, -16, OR);
      triangle(c, -3, -19, 4, -19, 0, -13, OR);
    }

    c.save();
    c.translate(3, -1);
    rond(c, 0, -27, 13, sombre ? NOIR : PEAU, ENCRE, 2.2);
    ovale(c, 12, -23, 3.5, 3, sombre ? NOIR : PEAU, ENCRE, 1.3);

    c.beginPath();
    c.moveTo(-12, -28);
    c.lineTo(-20, -33);
    c.lineTo(-12, -35);
    c.lineTo(-18, -41);
    c.lineTo(-7, -39);
    c.lineTo(-8, -46);
    c.lineTo(1, -41);
    c.quadraticCurveTo(11, -42, 13, -33);
    c.lineTo(-8, -29);
    c.closePath();
    forme(c, sombre ? NOIR : '#71371e', ENCRE, 2);

    const tissu = sombre ? NOIR : '#ff3925';
    triangle(c, -11, -34, -34, -39 + onde, -23, -32 + onde,
      tissu, ENCRE, 1.5);
    triangle(c, -11, -33, -30, -30 - onde, -24, -25 - onde,
      tissu, ENCRE, 1.5);
    boite(c, -14, -37, 28, 7, 3, tissu, ENCRE, 1.8);
    rond(c, -13, -33, 4, tissu, ENCRE, 1.5);

    if (surpris || ravi || sombre) {
      visage(c, false, ravi, sombre, cligne, surpris, t);
    } else {
      for (let j = 0; j < 2; j++) {
        const x = j ? 8 : -1;
        ovale(c, x, -25, 4.7, j ? 5.4 : 6.1, BLANC, ENCRE, 1.4);
        rond(c, x + 1.6, -25 + SIN(t * 25 + j) * 0.65, 1.5, NOIR);
        ligne(c, x - 4, -31 + j * 2, x + 3, -29 - j * 2, ENCRE, 2);
      }
      c.beginPath();
      c.moveTo(-1, -18);
      c.quadraticCurveTo(6, -14, 11, -20);
      c.quadraticCurveTo(8, -12, 2, -15);
      c.closePath();
      forme(c, BLANC, ENCRE, 1.4);
    }
    c.restore();
  }

  function bosse(c, x, y) {
    ovale(c, x, y, 5, 3.5, '#42636d');
    ligne(c, x - 3, y - 3, x, y, ENCRE, 1.4);
    ligne(c, x, y, x - 1, y + 2, ENCRE, 1.4);
    ligne(c, x, y, x + 4, y - 2, ENCRE, 1.4);
    ligne(c, x - 3, y + 3, x + 3, y + 3, '#d9eeee', 1.3);
  }

  function costaud(c, sombre, ravi, cligne, surpris, t, pertes) {
    const acier = sombre ? NOIR : '#98b7c5';
    const ombre = sombre ? NOIR : '#496e82';

    boite(c, -18, -32, 37, 24, 8, ombre, ENCRE, 2.5);
    boite(c, -15, -31, 30, 18, 7, acier, ENCRE, 2);
    boite(c, -16, -15, 32, 6, 2, ombre, ENCRE, 1.8);
    boite(c, -4, -15, 9, 6, 1.5, sombre ? NOIR : OR, ENCRE, 1.5);

    for (let d = -1; d <= 1; d += 2) {
      const x = d * 17;
      boite(c, x - 8, -32, 16, 17, 6, acier, ENCRE, 2.4);
      boite(c, x - 8, -21, 16, 6, 2, ombre, ENCRE, 1.6);
      if (!sombre) {
        ligne(c, x - 4, -29, x + 3, -29, '#dfefed', 2);
        vis(c, x, -24, 1.8);
      }
    }

    if (!sombre) {
      ligne(c, -11, -26, -4, -26, '#e0f2ed', 2.5);
      triangle(c, -5, -24, 5, -24, 0, -18, '#638b9c', ENCRE, 1);
      if (pertes > 0) {
        bosse(c, -16, -26);
        bosse(c, 6, -20);
      }
    }

    c.save();
    c.translate(1, -15);
    c.scale(0.76, 0.76);
    rond(c, 0, -26, 14, sombre ? NOIR : PEAU, ENCRE, 2.4);
    boite(c, -14, -43, 28, 14, 7, ombre, ENCRE, 2.4);
    boite(c, -15, -34, 31, 6, 2.5, acier, ENCRE, 2);
    visage(c, false, ravi, sombre, cligne, surpris, t);
    if (!sombre && !surpris) {
      ligne(c, -6, -30, 1, -28, ENCRE, 2.4);
      ligne(c, 6, -28, 12, -30, ENCRE, 2.4);
    }
    c.restore();
  }

  function brasAffoles(c, h, t, reduit) {
    const fort = h.type === 'costaud';
    for (let d = -1; d <= 1; d += 2) {
      const a = reduit ? 0.75 : 0.7 + SIN(t * 34 + d * 1.2) * 0.95;
      const x = d * (fort ? 18 : 10);
      const xx = x + d * COS(a) * 15;
      const yy = -20 - SIN(a) * 18;
      ligne(c, x, -18, xx, yy, ENCRE, fort ? 10 : 7);
      ligne(c, x, -18, xx, yy, fort ? ACIER : '#55868a', fort ? 6 : 4);
      rond(c, xx, yy, fort ? 5.5 : 4.5, fort ? ACIER : PEAU, ENCRE, 1.6);
    }
  }

  function bonhomme(c, h, fx, v, t, course, ravi, sombre, surpris,
                    porte, assis, chute, basGlu) {
    const type = h.type;
    const peur = type === 'trouillard';
    const rapide = type === 'fonceur';
    const fort = type === 'costaud';
    const bleu = type === 'naif' && h.id % 5 === 0;
    const colle = h.etat === 'marche' && h.colle > 0;
    const doute = h.etat === 'marche' && h.pause > 0;
    const pas = t * (rapide ? 19 : fort ? 11 : 14) *
      (colle ? 0.42 : 1) + v.phase;
    const onde = SIN(pas) * (course ? 2 : 0.6);
    const bal = SIN(pas) * course;
    const cligne = sombre
      ? (h.t > 0.18 && h.t < 0.28) || (h.t > 0.46 && h.t < 0.54)
      : !surpris && !doute && (t + v.phase) % 3.7 < 0.085;

    if (type === 'naif') cape(c, onde, bleu, sombre);

    if (!porte && !peur && !chute && !assis) {
      c.save();
      if (fort) c.translate(7, -1);
      if (rapide) c.rotate(0.32);
      epee(c, pas, course, sombre);
      c.restore();
    }

    for (let j = -1; j <= 1; j += 2) {
      const ecart = fort ? 10 : peur ? 4 : 5;
      let x = j * ecart + bal * j * (rapide ? 7 : 4);
      let y = -MAX(0, j * COS(pas)) * (rapide ? 6 : 4) * course;
      const couleur = sombre ? NOIR : fort ? '#557b8b' : '#386468';

      if (assis) {
        x = j * (fort ? 17 : 13) + 4;
        y = -7;
      } else if (chute) {
        x += j * 6;
        y -= 3 + j * SIN(t * 24) * 3;
      } else if (colle) {
        y -= MAX(0, j * SIN(pas)) * 7;
      }

      if (peur && !assis) {
        const tremble = fx.reduit ? 0 : SIN(t * 38 + j) * 2;
        const genou = j * 4 + tremble + 1.5;
        ligne(c, j * 3, -16, genou, -9, couleur, 3);
        ligne(c, genou, -9, x, y - 5, couleur, 3);
        rond(c, genou, -9, 2, sombre ? NOIR : '#78ad93', ENCRE, 0.8);
      } else {
        ligne(c, j * (fort ? 9 : 4), -12, x, y - 5, couleur, fort ? 8 : 5);
      }

      if (colle && !assis) {
        c.beginPath();
        c.moveTo(x - 4, y - 2);
        c.quadraticCurveTo(x - 5, (y + basGlu) / 2, x - 11, basGlu);
        c.lineTo(x + 2, basGlu);
        c.quadraticCurveTo(x - 1, (y + basGlu) / 2, x + 3, y - 2);
        forme(c, GLU, GLU_F, 1);
        ligne(c, x + 4, y - 2, x, basGlu, '#dfff83', 1.6);
        ovale(c, x - 5, basGlu, 7, 2.4, GLU);
      }

      boite(c, x - 4, y - 6, 11, 6, 2.5,
        sombre ? NOIR : '#a35530', ENCRE, 1.8);
      if (!sombre) ligne(c, x - 2, y - 1, x + 5, y - 1, '#e69949', 1.2);
    }

    if (peur) trouillard(c, sombre, ravi, cligne, surpris, t, fx.reduit);
    else if (rapide) fonceur(c, sombre, ravi, cligne, surpris, t, onde);
    else if (fort) costaud(c, sombre, ravi, cligne, surpris, t, h.pvMax - h.pv);
    else naif(c, bleu, sombre, onde, doute, ravi, cligne, surpris, t);

    if (chute) {
      brasAffoles(c, h, t, fx.reduit);
    } else if (porte) {
      coffre(c, 12, -8, 0.96, t);
      rond(c, 4, -15, 4, PEAU, ENCRE, 1.8);
      rond(c, 22, -15, 4, PEAU, ENCRE, 1.8);
    } else if (peur && !assis) {
      bouclier(c, sombre, t, fx.reduit);
    } else {
      rond(c, fort ? 18 : 10, -15, fort ? 5 : 4,
        sombre ? NOIR : fort ? ACIER : PEAU, ENCRE, 1.7);
    }
  }

  function fantome(c, x, sol, limite, age, t, reduit) {
    const u = borne((age - 0.48) / 0.72);
    if (u <= 0 || u >= 1) return;
    const hauteur = MAX(0, MIN(105, sol - limite - 45));
    const y = sol - 23 - hauteur * doux(u);

    c.save();
    c.translate(x + (reduit ? 0 : SIN(u * 7) * 8), y);
    c.globalAlpha = MIN(1, u * 6, (1 - u) * 4) * 0.86;
    const s = 0.7 + 0.35 * doux(u * 4);
    c.scale(s, s);

    c.beginPath();
    c.moveTo(-11, 9);
    c.lineTo(-11, -2);
    c.bezierCurveTo(-11, -18, 11, -18, 11, -2);
    c.lineTo(11, 10);
    c.quadraticCurveTo(7, 5 + SIN(t * 9), 4, 10);
    c.quadraticCurveTo(0, 5, -3, 10);
    c.quadraticCurveTo(-7, 5 + COS(t * 8), -11, 9);
    c.closePath();
    forme(c, '#c6f2dc', '#337b78', 1.8);

    ovale(c, -4, -3, 1.8, 2.8, ENCRE);
    ovale(c, 4, -3, 1.8, 2.8, ENCRE);
    ligne(c, -7, -8, -2, -6, ENCRE, 1.6);
    ligne(c, 7, -8, 2, -6, ENCRE, 1.6);
    c.beginPath();
    c.moveTo(-4, 4);
    c.quadraticCurveTo(0, 0, 4, 4);
    forme(c, null, ENCRE, 1.6);
    ovale(c, 0, -17, 8, 2.5, null, OR, 1.8);
    c.restore();
  }

  function cendres(c, x, sol, s, age) {
    c.save();
    c.translate(x, sol);
    c.scale(s, s);
    c.globalAlpha = borne((1.2 - age) / 0.24);
    ovale(c, 0, -2, 19, 4, '#142526');
    ovale(c, -5, -4, 11, 5, '#394746');
    ovale(c, 5, -5, 8, 6, '#495654');
    ovale(c, -1, -8, 6, 4, '#52605b');
    rond(c, -7, -5, 1.2, '#97a39a');
    rond(c, 4, -8, 1.2, '#97a39a');
    rond(c, 12, -3, 1, '#97a39a');
    ligne(c, 7, -10, 12, -16, '#6c7971', 2);
    ovale(c, 13, -17, 4, 2, '#683b2d', ENCRE, 1);
    c.restore();
  }

  function mort(c, fx, h, v, g, s, limite, t) {
    const age = h.t;
    const x = h.x;
    const sol = g.sol;

    if (h.cause === 'trappe') {
      const u = borne(age / 0.53);
      if (u < 1) {
        c.save();
        decoupe(c, 0, limite, 360, sol - limite + 2);
        c.translate(x, sol + s * (5 * u + 52 * u * u));
        c.rotate(fx.reduit ? 0 : SIN(u * 12) * 0.13);
        c.scale(s * (1 - 0.26 * u), s * (1 + 0.08 * SIN(u * PI)));
        bonhomme(c, h, fx, v, t, 0, false, false, true,
          false, false, true, 0);
        c.restore();
      }
    } else if (h.cause === 'pics') {
      const u = borne(age / 0.96);
      const hauteur = MAX(0, MIN(95, sol - limite - 53 * s));
      const y = sol - 24 * s - 4 * hauteur * u * (1 - u);
      const xx = x + 33 * u;

      if (age < 1.18) {
        c.save();
        c.translate(xx, y);
        c.rotate(fx.reduit ? 0.35 * SIN(u * PI) : TAU * 1.6 * u);
        c.scale(s, s);
        c.globalAlpha = borne((1.18 - age) / 0.22);
        c.translate(0, 24);
        bonhomme(c, h, fx, v, t, 0, false, false, true,
          false, false, false, 0);
        c.restore();
      }

      if (age < 0.8) {
        for (let j = 0; j < 3; j++) {
          const a = t * 6 + j * TAU / 3;
          etoile(c, xx + COS(a) * 25, y + SIN(a) * 17, 4, OR, a);
        }
      }
    } else if (h.cause === 'presse' || h.cause === 'boulet') {
      const roule = h.cause === 'boulet';
      const u = doux((age - (roule ? 0.22 : 0.36)) / 0.48);
      const levee = SIN(u * PI) * (roule ? 8 : 12);

      c.save();
      c.translate(x, sol - 2 - levee);
      c.rotate(-0.2 * SIN(u * PI));
      c.scale(s * ((roule ? 1.38 : 1.27) - u * 0.2),
        s * ((roule ? 0.09 : 0.12) + u * 0.14));
      c.globalAlpha = borne((1.2 - age) / 0.25);
      bonhomme(c, h, fx, v, t, 0, false, false, true,
        false, false, false, 0);
      c.restore();

      if (age > 0.2 && age < 1.03) {
        for (let j = -1; j <= 1; j += 2) {
          ovale(c, x + j * 6, sol - 7 - levee, 5, 3.3, BLANC, ENCRE, 1);
          rond(c, x + j * 6, sol - 7 - levee, 1.7, NOIR);
        }
      }
    } else {
      const u = doux((age - 0.58) / 0.23);
      if (u < 1) {
        c.save();
        c.translate(x, sol);
        c.scale(s * (1 + u * 0.22), s * (1 - u * 0.94));
        bonhomme(c, h, fx, v, t, 0, false, true, false,
          false, false, false, 0);
        c.restore();
      }

      if (age > 0.64) cendres(c, x, sol, s, age);
      for (let j = 0; j < 3; j++) {
        const a = (age * 1.4 + j / 3) % 1;
        c.save();
        c.globalAlpha = (1 - a) * 0.42;
        rond(c, x + SIN(a * 6 + j) * 8,
          sol - (age < 0.68 ? 40 * s : 10) - a * 30,
          3 + a * 5, '#9baba0');
        c.restore();
      }
    }

    fantome(c, x, sol, limite, age, t, fx.reduit);
  }

  function positionVol(v, h, p) {
    const depart = MIN(325, (v.vol || placeCoffre(p.or)) - 12);
    const u = borne(h.t / 1.16);
    if (u < 0.2) return h.x + (depart - h.x) * doux(u / 0.2);
    if (u < 0.43) return depart - 5 * SIN((u - 0.2) / 0.23 * PI);
    return depart + (420 - depart) * doux((u - 0.43) / 0.57);
  }

  function coeur(c, x, y, plein) {
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.moveTo(0, 5);
    c.bezierCurveTo(-10, -1, -5, -8, 0, -3);
    c.bezierCurveTo(5, -8, 10, -1, 0, 5);
    c.closePath();
    forme(c, plein ? '#ff5b43' : '#25484b',
      plein ? '#ffe4aa' : '#6a8a86', 1.2);
    if (plein) rond(c, -2, -2, 1, BLANC);
    c.restore();
  }

  function heros(c, fx, p, h, g, s, limite, t) {
    const v = aspect(fx, h);

    if (h.etat === 'mort') {
      mort(c, fx, h, v, g, s, limite, t);
      return;
    }

    const vol = h.etat === 'vole';
    const assis = !vol && h.sonne > 0;
    const doute = !vol && !assis && h.pause > 0;
    const colle = !vol && h.colle > 0;
    const rapide = h.type === 'fonceur';
    const fort = h.type === 'costaud';
    const course = !assis && !doute ? 1 : 0;
    const rythme = t * (rapide ? 19 : fort ? 11 : 14) *
      (colle ? 0.42 : 1) + v.phase;
    const marge = MAX(0, g.sol - limite - 52 * s);
    const profondeur = vol ? 0 : MIN(v.decalage, marge);
    const x = vol ? positionVol(v, h, p) : h.x;
    let y = g.sol - profondeur;
    let angle = 0;
    let sx = 1;
    let sy = 1;

    if (vol) {
      y -= 2 * ABS(SIN(rythme));
      if (h.t > 0.2 && h.t < 0.55) {
        y -= MIN(9, marge) * SIN((h.t - 0.2) / 0.35 * PI);
      }
    } else if (assis) {
      y += 5 * s;
      angle = -0.09;
      sy = 0.9 - 0.13 * borne(v.impact / 0.28);
      sx = 1.04;
    } else if (doute) {
      y -= SIN(t * 6) * 0.7;
      angle = -0.085 + 0.02 * SIN(t * 8);
      sx = 1.03;
      sy = 0.97;
    } else {
      y -= ABS(SIN(rythme)) * (colle ? 0.6 : fort ? 1.4 : 2.2);
      sx = 1 + 0.035 * COS(rythme * 2);
      sy = 1 - 0.035 * COS(rythme * 2);
      angle = colle ? -0.09 + 0.04 * SIN(rythme)
        : rapide ? 0.23 : fort ? 0.025 : 0.045;
    }

    if (fx.reduit) {
      angle *= 0.45;
      sx = 1;
      sy = assis ? 0.87 : 1;
    }

    c.save();
    c.globalAlpha = 0.55;
    ovale(c, x, g.sol - 1, (fort ? 22 : 14) * s, 3.5, NOIR);
    c.restore();

    if (rapide && course && !vol && !fx.reduit && !colle) {
      c.save();
      for (let j = 0; j < 3; j++) {
        const u = (t * 5 + j * 0.27) % 1;
        const yy = y - (13 + j * 8) * s;
        const xx = x - (16 + u * 12) * s;
        c.globalAlpha = 0.7 * (1 - u);
        ligne(c, xx, yy, xx - 16, yy + 1, j % 2 ? OR : '#ff8760', 2.5);
      }
      c.restore();
    }

    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(s * sx, s * sy);
    bonhomme(c, h, fx, v, t, course, vol, false,
      assis || colle, vol && h.t >= 0.17, assis, false,
      (g.sol - y) / (s * sy));
    c.restore();

    if (assis) {
      const yy = MAX(limite + 7, y - 48 * s);
      for (let j = 0; j < 3; j++) {
        const a = j * TAU / 3 + (fx.reduit ? 0 : t * 5);
        const xx = x + COS(a) * 20;
        etoile(c, xx, yy + SIN(a) * 4, 5.5, ENCRE, a);
        etoile(c, xx, yy + SIN(a) * 4, 4.4, j === 1 ? BLANC : OR, a);
      }
    }

    if (h.pvMax > 1 && !vol && x > -12 && x < 372) {
      const xx = borne(x, 18, 342);
      const yy = MAX(limite + 8, y - (assis ? 58 : 54) * s);
      if (yy + 7 < y - 43 * s) {
        boite(c, xx - 17, yy - 7, 34, 15, 7, '#092629', '#547a77', 1.2);
        coeur(c, xx - 7, yy, h.pv >= 1);
        coeur(c, xx + 7, yy, h.pv >= 2);
      } else {
        const cy = y - 16 * s;
        boite(c, xx - 14, cy - 6, 28, 13, 6, ENCRE);
        coeur(c, xx - 6, cy, h.pv >= 1);
        coeur(c, xx + 6, cy, h.pv >= 2);
      }
    }
  }

  function effets(c, fx, g) {
    c.save();
    for (const q of fx.particules) {
      if (q.vie <= 0) continue;
      const k = borne(q.vie / q.duree);
      const y = q.type === 3 ? g.haut + q.y * (g.sol - g.haut) : g.sol + q.y;
      if (y < g.haut || y > g.sol + 3) continue;

      if (q.type === 0) {
        c.globalAlpha = k * 0.43;
        rond(c, q.x, y, q.r * (1.6 - k), q.couleur);
      } else if (q.type === 1) {
        c.globalAlpha = MIN(1, k * 3);
        ligne(c, q.x, y, q.x - q.vx * 0.028,
          y - q.vy * 0.028, q.couleur, MAX(0.7, q.r * k));
      } else if (q.type === 2) {
        c.globalAlpha = MIN(1, k * 3);
        etoile(c, q.x, y, q.r * (0.7 + k), q.couleur, q.a);
      } else {
        c.save();
        c.globalAlpha = MIN(1, k * 4);
        c.translate(q.x + SIN(q.a) * 5, y);
        c.rotate(q.a);
        const w = q.r * (0.4 + ABS(COS(q.a)));
        rect(c, -w * 0.5, -q.r, w, q.r * 2, q.couleur);
        c.restore();
      }
    }
    c.restore();
  }

  // Les six pictogrammes utilisent une silhouette commune de 40 unités.

  function icone(c, type, x, y, s, couleur, fond) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);

    switch (type) {
      case 'pics':
        for (let j = -1; j <= 1; j++) {
          const xx = j * 13;
          triangle(c, xx - 6, 12, xx, j ? -11 : -18,
            xx + 6, 12, couleur, couleur, 1.6);
        }
        boite(c, -21, 12, 42, 6, 2, couleur);
        break;

      case 'presse':
        boite(c, -5, -20, 10, 10, 1, couleur);
        boite(c, -20, -12, 40, 15, 3, couleur);
        ligne(c, -11, -7, -5, -4, fond, 2.5);
        ligne(c, 11, -7, 5, -4, fond, 2.5);
        for (let j = -1; j <= 1; j++) {
          triangle(c, j * 12 - 5, 2, j * 12 + 5, 2, j * 12, 9, couleur);
        }
        boite(c, -20, 13, 40, 5, 2, couleur);
        break;

      case 'feu':
        c.beginPath();
        c.moveTo(-2, 19);
        c.bezierCurveTo(-22, 17, -20, 0, -11, -10);
        c.quadraticCurveTo(-11, -1, -5, 0);
        c.quadraticCurveTo(2, -8, -1, -21);
        c.quadraticCurveTo(14, -12, 12, 0);
        c.lineTo(17, -5);
        c.bezierCurveTo(23, 10, 13, 20, -2, 19);
        c.closePath();
        forme(c, couleur);
        c.beginPath();
        c.moveTo(-2, 15);
        c.quadraticCurveTo(-10, 10, -3, 2);
        c.lineTo(0, 6);
        c.lineTo(4, -2);
        c.quadraticCurveTo(12, 14, -2, 15);
        forme(c, fond);
        break;

      case 'trappe':
        ligne(c, -21, -10, -15, -10, couleur, 5);
        ligne(c, 21, -10, 15, -10, couleur, 5);
        ligne(c, -15, -10, -9, 9, couleur, 5);
        ligne(c, 15, -10, 9, 9, couleur, 5);
        rond(c, -15, -10, 4, couleur);
        rond(c, 15, -10, 4, couleur);
        ligne(c, 0, -18, 0, 11, couleur, 4);
        triangle(c, -7, 7, 7, 7, 0, 18, couleur);
        break;

      case 'colle':
        c.beginPath();
        c.moveTo(-17, -13);
        c.quadraticCurveTo(-13, -19, -6, -15);
        c.quadraticCurveTo(2, -21, 8, -15);
        c.quadraticCurveTo(18, -17, 19, -9);
        c.lineTo(19, -4);
        c.quadraticCurveTo(19, 2, 13, 1);
        c.lineTo(13, 8);
        c.quadraticCurveTo(13, 15, 8, 15);
        c.quadraticCurveTo(3, 15, 3, 8);
        c.lineTo(3, 1);
        c.quadraticCurveTo(-1, -3, -4, 1);
        c.lineTo(-4, 13);
        c.quadraticCurveTo(-4, 20, -10, 19);
        c.quadraticCurveTo(-15, 18, -15, 12);
        c.lineTo(-15, 0);
        c.quadraticCurveTo(-22, -4, -17, -13);
        c.closePath();
        forme(c, couleur);
        ovale(c, -8, -9, 5, 2.3, fond);
        rond(c, 16, 15, 3, couleur);
        break;

      case 'boulet':
        rond(c, 4, 0, 17, couleur);
        c.beginPath();
        c.arc(4, 0, 11, PI * 1.12, PI * 1.56);
        forme(c, null, fond, 3);
        rond(c, 10, 6, 2.5, fond);
        ligne(c, -22, -8, -15, -8, couleur, 3);
        ligne(c, -25, 0, -17, 0, couleur, 3);
        ligne(c, -22, 8, -15, 8, couleur, 3);
        break;
    }
    c.restore();
  }

  function commande(c, fx, P, k, g, H, t) {
    const M = racine.Mechant;
    const v = fx.pieges[k];
    const pret = M.pret(P);
    const jauge = borne(M.jauge(P));
    const petit = H < 480;
    const x = k ? 185 : 10;
    const w = 165;
    const h = H - g.boutons - 19;
    const centre = x + w / 2;
    const appui = v.appui > 0 ? SIN(PI * v.appui / 0.19) : 0;
    const pulse = pret && !fx.reduit ? (1 + SIN(t * 4.5)) * 0.5 : 0;
    const y = g.boutons + 7 + appui * 5;
    const bonus = pret && v.pret > 0;
    const couleur = pret ? BRUN : '#d6f1e7';
    const fond = pret ? CORAIL : '#123d42';

    c.save();
    boite(c, x, g.boutons + 13, w, h, 17,
      pret ? '#9c301d' : '#06191b', NOIR, 2);

    if (bonus) {
      boite(c, x - 3, y - 3, w + 6, h + 6, 20, OR, BLANC, 2);
    }

    boite(c, x, y, w, h, 17, fond,
      bonus ? BLANC : pret ? '#ff9862' : '#306165', 2.5);

    if (!pret) {
      c.save();
      cheminBoite(c, x + 1, y + 1, w - 2, h - 2, 16);
      c.clip();
      const rempli = (w - 2) * jauge;
      rect(c, x + 1, y + 1, rempli, h - 2, '#247b78');
      if (rempli > 3 && rempli < w - 3) {
        rect(c, x + rempli - 1, y + 1, 2, h - 2, '#66b6a4');
      }
      c.restore();
    } else {
      c.save();
      c.globalAlpha = 0.28 + pulse * 0.22;
      ligne(c, x + 18, y + 5, x + w - 18, y + 5, '#ffcf8e', 3);
      c.restore();
    }

    const iconeY = y + h * (bonus ? 0.31 : 0.37);
    const taille = (petit ? 0.9 : 1.18) *
      (bonus ? 0.81 : 1) * (1 + pulse * 0.045);

    icone(c, P.type, centre, iconeY, taille, couleur,
      pret ? CORAIL : '#17494b');

    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = couleur;
    c.font = '900 ' + (petit ? 19 : 23) + 'px Fredoka, sans-serif';
    c.fillText(M.TYPES[P.type].nom, centre,
      y + h * (bonus ? 0.62 : 0.77), w - 18);

    if (bonus) {
      const yy = y + h * 0.85;
      boite(c, centre - 42, yy - 10, 84, 20, 9, OR, BRUN, 1.6);
      c.fillStyle = BRUN;
      c.font = '900 15px Fredoka, sans-serif';
      c.fillText('PRÊT !', centre, yy + 0.5, 75);
      for (let d = -1; d <= 1; d += 2) {
        etoile(c, centre + d * 57, yy, 5 + pulse, BLANC, t * 0.7);
      }
    } else if (v.bonus && !pret) {
      // La recharge accélérée reste visible jusqu'au véritable retour à prêt.
      for (let d = -1; d <= 1; d += 2) {
        etoile(c, centre + d * 57, iconeY, 6, OR, t);
      }
    }

    c.restore();
  }

  function disposition(g, H, fx) {
    const petit = H < 480;
    const normale = petit ? 1.21 : 1.61;
    const disponible = g.sol - 122;
    let limite = g.haut;
    let taille = normale;
    let annonce = null;

    if (fx.multi) {
      const hauteur = borne(disponible * 0.32, 20, 55);
      const y = 122 + hauteur / 2;
      limite = 122 + hauteur + 3;
      taille = MIN(normale, MAX(0.65, (g.sol - limite - 2) / 52));
      annonce = { y, hauteur };
    }

    return { taille, limite, annonce };
  }

  function celebration(c, fx, m, annonce) {
    const age = m.age;
    const compact = annonce.hauteur < 33;
    const taille = MIN(40, annonce.hauteur * 0.76);
    const largeur = compact ? 213 : m.n >= 4 ? 277 : 243;
    const x = borne(m.x, largeur / 2 + 9, 351 - largeur / 2);
    const y = annonce.y;
    const entree = doux(age / 0.08);
    const sortie = doux((1.08 - age) / 0.19);
    const rebond = fx.reduit ? 1 :
      0.86 + entree * 0.14 + SIN(age * 19) * 0.07 * (1 - doux(age / 0.4));

    c.save();
    decoupe(c, 0, 121, 360, annonce.hauteur + 2);
    c.translate(x, y);
    c.scale(rebond, rebond);
    c.globalAlpha = sortie * (fx.reduit ? 1 : MAX(0.25, entree));

    const rayon = annonce.hauteur * 0.47;
    c.beginPath();
    for (let j = 0; j < 32; j++) {
      const a = j * TAU / 32;
      const r = j % 2 ? 0.86 : 1;
      const xx = COS(a) * largeur * 0.49 * r;
      const yy = SIN(a) * rayon * r;
      if (j) c.lineTo(xx, yy);
      else c.moveTo(xx, yy);
    }
    c.closePath();
    forme(c, '#e94629', ENCRE, compact ? 1.5 : 3);

    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '900 ' + taille + 'px Fredoka, sans-serif';
    c.lineWidth = compact ? 3 : 6;
    c.strokeStyle = ENCRE;
    c.strokeText(m.texte, 0, 1, largeur - 28);
    c.fillStyle = OR;
    c.fillText(m.texte, 0, 1, largeur - 28);

    for (let d = -1; d <= 1; d += 2) {
      etoile(c, d * largeur * 0.465, -2,
        compact ? 4 : 7, BLANC, age * 3);
    }
    c.restore();
  }

  function bulle(c, fx, p, g, s) {
    const b = fx.bulle;
    if (!b || b.age < 0 || fx.multi) return;

    const h = p.heros.find(o => o.id === b.id);
    if (!h) return;

    const y = 126;
    const bas = y + 38;
    const sommetHeros = g.sol - 56 * s - 29;
    if (bas + 8 >= sommetHeros) return;

    // La place est réservée au-dessus de tous les mécanismes.
    for (const P of p.pieges) {
      if (P.type === 'presse' && bas + 6 >= MAX(g.haut, g.sol - 160 * (s / 1.61))) {
        return;
      }
      if ((P.type === 'colle' || P.type === 'feu') &&
          bas + 6 >= g.sol - 126 * (s / 1.61)) return;
      if (P.type === 'boulet' && bas + 6 >= g.sol - 108) return;
    }
    for (const o of p.heros) {
      if (o.etat === 'mort' && (o.cause === 'pics' || o.t > 0.45) &&
          bas + 6 >= g.sol - 153) return;
    }

    c.save();
    c.font = '700 15px Fredoka, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';

    const w = MIN(246, MAX(70, Math.ceil(c.measureText(b.texte).width) + 24));
    const ancre = h.etat === 'vole' ? positionVol(aspect(fx, h), h, p) : h.x;
    const x = borne(ancre - w / 2, 8, 352 - w);
    const pointe = borne(ancre, x + 15, x + w - 15);

    c.globalAlpha = fx.reduit ? 1 :
      doux(b.age / 0.11) * doux((b.duree - b.age) / 0.15);

    boite(c, x + 1, y + 3, w, 29, 12, NOIR);
    boite(c, x, y, w, 29, 12, BLANC, ENCRE, 2.5);
    triangle(c, pointe - 7, y + 27, pointe + 6, y + 27,
      pointe + 3, y + 36, BLANC, ENCRE, 2);
    ligne(c, pointe - 5, y + 27, pointe + 4, y + 27, BLANC, 3);

    c.fillStyle = ENCRE;
    c.fillText(b.texte, x + w / 2, y + 15, w - 16);
    c.restore();
  }

  function dessiner(ctx, fx, p, W, H, t) {
    const c = ctx;
    const g = geometrie(H);
    const A = AMBIANCES[p.nuit - 1] || AMBIANCES[0];
    const temps = fx.reduit ? 0 : Number.isFinite(t) ? t : fx.temps;
    const d = disposition(g, H, fx);
    const s = d.taille;
    const echellePiege = H < 480 ? 0.77 : 1;
    const content = p.etat === 'gagne';

    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';

    decor(c, g, H, temps, A, p.nuit);

    c.save();
    decoupe(c, 0, g.haut, W, g.boutons - g.haut);

    for (const P of p.pieges) {
      if (P.type === 'boulet') {
        bouletRepos(c, P, g, temps, fx.reduit, content);
      }
    }

    tresor(c, p, g.sol, temps);

    for (const P of p.pieges) {
      switch (P.type) {
        case 'pics':
          pics(c, P, g.sol, echellePiege, temps);
          break;
        case 'presse':
          presse(c, P, g, echellePiege, content);
          break;
        case 'feu':
          gargouille(c, P, g, echellePiege, temps, content);
          break;
        case 'trappe':
          trappe(c, P, p, g.sol);
          break;
        case 'colle':
          grenouille(c, P, g, echellePiege, temps, content);
          break;
      }
    }

    let ordre = fx.ordre;
    if (ordre.length !== p.heros.length ||
        ordre.some(h => !p.heros.includes(h))) {
      ordre = p.heros.slice().sort((a, b) => b.id - a.id);
    }

    c.save();
    decoupe(c, 0, d.limite, W, MAX(1, g.sol - d.limite + 2));

    for (const h of ordre) {
      if (h.etat === 'mort') heros(c, fx, p, h, g, s, d.limite, temps);
    }
    for (const h of ordre) {
      if (h.etat !== 'mort') heros(c, fx, p, h, g, s, d.limite, temps);
    }
    c.restore();

    for (const P of p.pieges) {
      if (P.type === 'boulet') bouletActif(c, P, g.sol);
    }

    effets(c, fx, g);
    c.restore();

    for (let k = 0; k < p.pieges.length; k++) {
      liaison(c, p.pieges[k], k, g);
      zone(c, p.pieges[k], g.sol, temps, fx.reduit);
    }

    bulle(c, fx, p, g, s);

    if (fx.multi && d.annonce) {
      celebration(c, fx, fx.multi, d.annonce);
    }

    for (let k = 0; k < p.pieges.length; k++) {
      commande(c, fx, p.pieges[k], k, g, H, temps);
    }

    c.restore();
  }

  racine.Dessin = { creer, evenement, avancer, dessiner, geometrie };
})(globalThis);
