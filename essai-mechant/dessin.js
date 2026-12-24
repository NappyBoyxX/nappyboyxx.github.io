const { creer, evenement, avancer, dessiner, geometrie } = (() => {
  'use strict';

  const TAU = Math.PI * 2;
  const PI = Math.PI;
  const SIN = Math.sin;
  const COS = Math.cos;
  const ABS = Math.abs;
  const MIN = Math.min;
  const MAX = Math.max;
  const FLOOR = Math.floor;

  const ENCRE = '#082225';
  const NOIR = '#06191b';
  const FOND = '#0d2c30';
  const MUR = '#123b3e';
  const PIERRE = '#1b5154';
  const JOINT = '#103438';
  const BORD = '#347071';
  const CLAIR = '#609392';
  const ACIER = '#b7d5d4';
  const BLANC = '#fff8dc';
  const OR = '#ffd257';
  const OR_F = '#bf7426';
  const CORAIL = '#ff5a36';
  const ROUGE = '#b93625';
  const PEAU = '#ffcc91';
  const EAU = '#62dfed';
  const VERT = '#8ee5ac';
  const POLICE = '600 14px Fredoka, sans-serif';

  // Les valeurs de secours permettent aussi de prévisualiser le dessin seul.
  const DEFAUT = [
    { x: 195, l: 78, delai: 0.08, actif: 0.28, recharge: 0.7 },
    { x: 165, l: 84, delai: 0.20, actif: 0.16, recharge: 0.7 },
    { x: 200, l: 112, delai: 0.28, actif: 0.40, recharge: 1.05 }
  ];

  function piege(i) {
    return globalThis.Mechant
      ? globalThis.Mechant.PIEGES[i]
      : DEFAUT[i];
  }

  function geometrie(H) {
    const h = (H - 72) / 3;
    return {
      haut: 64,
      h,
      sol: [
        64 + h - 18,
        64 + 2 * h - 18,
        64 + 3 * h - 18
      ]
    };
  }

  function borne(x, a = 0, b = 1) {
    return MAX(a, MIN(b, x));
  }

  function doux(x) {
    x = borne(x);
    return x * x * (3 - 2 * x);
  }

  function position(i, x) {
    return i % 2 ? 360 - x : x;
  }

  function niveau(p, i) {
    return borne(FLOOR(p.savoir[i]), 0, 4);
  }

  function hasard(fx) {
    fx.graine = (Math.imul(fx.graine, 1664525) + 1013904223) >>> 0;
    return fx.graine / 4294967296;
  }

  const PHRASES = {
    arrive: [
      'À moi le magot !',
      'Même pas peur !',
      'Je connais le chemin !',
      'Un petit donjon !',
      'Ça sent la fortune !'
    ],
    retour: [
      'Cette fois, promis !',
      'J’ai un plan !',
      'On recommence !',
      'J’ai pris des notes.',
      'Je suis presque prêt.'
    ],
    doute: [
      ['Ça pique, ici ?', 'Drôle de carrelage…', 'Mes pieds hésitent.'],
      ['Le plafond bouge ?', 'Il me regarde…', 'Pas très haut, ici.'],
      ['Ça sent le grillé.', 'Un petit courant d’air ?', 'Il a mauvaise haleine.']
    ],
    esquive: [
      ['Boïïïng !', 'Merci les ressorts !', 'Je vole !'],
      ['Même pas une bosse !', 'Casque breveté !', 'Tout en souplesse !'],
      ['Bien au frais !', 'Douche gratuite !', 'J’ai prévu le coup !']
    ],
    mort: [
      ['Aïe, mes fesses !', 'Ça décoiffe !', 'Je décolle !'],
      ['Je suis tout plat.', 'Quelle pression !', 'Format de poche !'],
      ['Un peu trop cuit.', 'Je sens le toast.', 'Mes sourcils !']
    ],
    lecon: [
      ['Des ressorts !', 'Il me faut des bottes.'],
      ['Un casque plus dur !', 'Je vais me blinder.'],
      ['Vite, de l’eau !', 'Une cape trempée !']
    ],
    etage: [
      'Facile !',
      'Par ici !',
      'Toujours entier !',
      'Ça descend !'
    ],
    vole: [
      'Pour ma tirelire !',
      'Merci pour l’or !',
      'Quel accueil !',
      'Je prends celui-là !'
    ],
    fini: [
      'Je ferme en sortant !',
      'Merci, patron !',
      'Donjon vidé !'
    ]
  };

  function creer(reduit) {
    const particules = [];
    for (let i = 0; i < 128; i++) {
      particules.push({
        vie: 0, duree: 1, i: 0,
        x: 0, y: 0, vx: 0, vy: 0,
        g: 0, r: 0, a: 0, va: 0,
        couleur: BLANC, type: 0
      });
    }

    return {
      reduit: !!reduit,
      temps: 0,
      graine: 891723,
      particules,
      prochain: 0,
      secousse: 0,
      force: 0,
      flash: 0,
      poussiere: 0,
      braises: 0,
      cendres: 0,
      bulle: null,
      derniere: '',
      impact: [false, false, false],
      signal: [0, 0, 0],
      savoirMort: null,
      departVol: 0,
      entree: 0,
      initial: true
    };
  }

  function parler(fx, choix, i, duree, ancre, retard = 0) {
    let k = FLOOR(hasard(fx) * choix.length);
    if (choix[k] === fx.derniere && choix.length > 1) {
      k = (k + 1) % choix.length;
    }
    const texte = choix[k];
    fx.derniere = texte;
    fx.bulle = {
      texte, i, duree, age: -retard,
      ancre, lignes: null, largeur: 0, limite: 0
    };
  }

  function choc(fx, force, duree) {
    if (fx.reduit) return;
    fx.force = MAX(fx.force, force);
    fx.secousse = MAX(fx.secousse, duree);
  }

  // Toutes les ordonnées d'effets sont relatives au sol de leur étage.
  function particule(fx, i, x, y, vx, vy, g, vie, r, couleur, type) {
    const q = fx.particules[fx.prochain];
    fx.prochain = (fx.prochain + 1) % fx.particules.length;
    q.i = i;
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
    q.va = (hasard(fx) - 0.5) * 13;
  }

  function bouffee(fx, i, x, y, n, couleur = '#80aaa0') {
    if (fx.reduit) n = Math.ceil(n / 2);
    for (let k = 0; k < n; k++) {
      particule(
        fx, i,
        x + (hasard(fx) - 0.5) * 16, y,
        (hasard(fx) - 0.5) * 108,
        -8 - hasard(fx) * 35,
        -8, 0.23 + hasard(fx) * 0.28,
        2 + hasard(fx) * 4, couleur, 0
      );
    }
  }

  function eclats(fx, i, x, y, n, couleur, etoiles) {
    if (fx.reduit) n = Math.ceil(n / 2);
    for (let k = 0; k < n; k++) {
      const a = -PI * hasard(fx);
      const v = 36 + hasard(fx) * 108;
      particule(
        fx, i, x, y,
        COS(a) * v, SIN(a) * v - 18,
        250,
        0.32 + hasard(fx) * 0.38,
        1.5 + hasard(fx) * 2.8,
        k % 3 === 0 ? BLANC : couleur,
        etoiles && k % 3 === 0 ? 2 : 1
      );
    }
  }

  function evenement(fx, evt, p) {
    const nom = evt[0];
    const i = evt[1] == null ? p.etage : evt[1];
    const x = position(p.etage, p.x);

    switch (nom) {
      case 'entre':
        fx.initial = false;
        fx.entree = 0.35;
        fx.savoirMort = null;
        fx.cendres = 0;
        parler(fx, p.morts ? PHRASES.retour : PHRASES.arrive,
          0, 1.55, 32, 0.28);
        break;

      case 'tir': {
        fx.impact[i] = false;
        fx.signal[i] = 0.22;
        const P = piege(i);
        const cx = position(i, P.x);
        eclats(fx, i, cx - P.l / 2, -3, 4, OR, false);
        eclats(fx, i, cx + P.l / 2, -3, 4, OR, false);
        break;
      }

      case 'doute':
        parler(fx, PHRASES.doute[i], i,
          MAX(0.7, p.pause || 0), x);
        break;

      case 'esquive':
        parler(fx, PHRASES.esquive[i], i, 0.95, x);
        bouffee(fx, i, x, -2, 8, i === 2 ? EAU : CLAIR);
        eclats(fx, i, x, -9, 7, i === 2 ? EAU : OR, true);
        break;

      case 'mort':
        fx.savoirMort = [
          niveau(p, 0), niveau(p, 1), niveau(p, 2)
        ];
        // L'équipement nouvellement appris apparaît à la tentative suivante.
        fx.savoirMort[i] = MAX(0, fx.savoirMort[i] - 1);
        fx.cendres = 0;
        choc(fx, i === 1 ? 5 : 3.5, 0.18);
        if (!fx.reduit) fx.flash = 0.09;
        eclats(fx, i, x, -22, 18, i === 2 ? CORAIL : OR, true);
        bouffee(fx, i, x, -3, 12, i === 2 ? '#495854' : CLAIR);
        parler(fx,
          niveau(p, i) === 2 ? PHRASES.lecon[i] : PHRASES.mort[i],
          i, 1.28, x, 0.12);
        break;

      case 'etage':
        fx.entree = 0.25;
        bouffee(fx, p.etage, p.etage % 2 ? 350 : 10, -2, 8);
        parler(fx, PHRASES.etage, p.etage, 0.95,
          p.etage % 2 ? 325 : 35, 0.15);
        break;

      case 'vole':
        fx.departVol = 283 + p.or * 26;
        parler(fx, PHRASES.vole, 2, 1.5, 315, 0.1);
        eclats(fx, 2, fx.departVol, -19, 20, OR, true);
        break;

      case 'fini':
        parler(fx, PHRASES.fini, 2, 3.4, 315);
        break;
    }
  }

  function avancer(fx, p, dt) {
    if (!(dt > 0) || !Number.isFinite(dt)) return;

    fx.temps += dt;
    fx.entree = MAX(0, fx.entree - dt);
    fx.flash = fx.reduit ? 0 : MAX(0, fx.flash - dt);
    fx.secousse = fx.reduit ? 0 : MAX(0, fx.secousse - dt);
    if (!fx.secousse) fx.force = 0;

    if (fx.initial) {
      fx.initial = false;
      if (p.etat === 'entre') {
        parler(fx, PHRASES.arrive, 0, 1.55, 30, 0.28);
      }
    }

    if (fx.bulle) {
      fx.bulle.age += dt;
      if (fx.bulle.age > fx.bulle.duree) fx.bulle = null;
    }

    for (let i = 0; i < 3; i++) {
      fx.signal[i] = MAX(0, fx.signal[i] - dt);

      const P = piege(i);
      const age = p.pieges[i];
      const x = position(i, P.x);

      if (age < P.delai) fx.impact[i] = false;

      if (!fx.impact[i] && age >= P.delai &&
          age < P.delai + P.actif) {
        fx.impact[i] = true;
        if (i === 1) {
          choc(fx, 3.6, 0.13);
          bouffee(fx, i, x - 39, -3, 7);
          bouffee(fx, i, x + 39, -3, 7);
        } else if (i === 0) {
          eclats(fx, i, x, -6, 7, ACIER, false);
          choc(fx, 1.5, 0.08);
        } else {
          eclats(fx, i, x + 43, -30, 10, OR, false);
        }
      }
    }

    const F = piege(2);
    const feu = p.pieges[2];
    fx.braises -= dt;

    if (feu >= F.delai && feu < F.delai + F.actif &&
        fx.braises <= 0) {
      fx.braises = fx.reduit ? 0.08 : 0.035;
      const x = F.x + (hasard(fx) - 0.5) * F.l * 0.9;
      particule(fx, 2, x, -27, -12, -32 - hasard(fx) * 40,
        -20, 0.32, 2, OR, 1);
    }

    fx.poussiere -= dt;
    if (p.etat === 'marche' && !(p.pause > 0) &&
        p.esquive <= 0 && fx.poussiere <= 0) {
      fx.poussiere = fx.reduit ? 0.19 : 0.105;
      const d = p.etage % 2 ? -1 : 1;
      const x = position(p.etage, p.x);
      particule(fx, p.etage, x - d * 9, -3,
        -d * (13 + hasard(fx) * 12), -12, -5,
        0.32, 2.5, '#8eaaa0', 0);
    }

    if (p.etat === 'mort' && p.cause === 2 &&
        p.t > 0.69 && fx.cendres === 0) {
      fx.cendres = 1;
      bouffee(fx, 2, position(2, p.x), -9, 13, '#526462');
    }

    for (let k = 0; k < fx.particules.length; k++) {
      const q = fx.particules[k];
      if (q.vie <= 0) continue;
      q.vie -= dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt + q.g * dt * dt * 0.5;
      q.vy += q.g * dt;
      q.a += q.va * dt;
      if (q.y > 7 && q.vy > 0) q.vie = 0;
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

  function boite(c, x, y, w, h, r, couleur, trait = null, ep = 2) {
    r = MAX(0, MIN(r, w * 0.5, h * 0.5));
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
    c.strokeStyle = couleur;
    c.lineWidth = ep;
    c.stroke();
  }

  function triangle(c, x1, y1, x2, y2, x3, y3,
                    couleur, trait = null, ep = 2) {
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
      const ang = a + j * PI / 4;
      const rayon = j % 2 ? r * 0.32 : r;
      const px = x + COS(ang) * rayon;
      const py = y + SIN(ang) * rayon;
      if (j === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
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

  // Décor.
  function flammeTorche(c, x, y, t) {
    const a = SIN(t * 9 + x);
    const b = SIN(t * 15 + y);

    c.save();
    c.translate(x, y);
    c.globalAlpha = 0.07 + a * 0.012;
    rond(c, 0, -7, 37, '#ffae45');
    c.globalAlpha = 0.12;
    rond(c, 0, -7, 23, '#ffae45');
    c.globalAlpha = 1;

    boite(c, -5, 4, 10, 14, 3, ENCRE);
    ligne(c, 0, 11, 0, 0, '#9a5732', 5);
    boite(c, -7, -1, 14, 6, 2, CLAIR, ENCRE, 2);

    c.beginPath();
    c.moveTo(-5, 0);
    c.quadraticCurveTo(-11, -7, -4, -15 + a * 2);
    c.quadraticCurveTo(-3, -9, 0, -10);
    c.quadraticCurveTo(4 + a * 3, -16, 1 + b * 3, -23);
    c.quadraticCurveTo(12, -12, 7, -3);
    c.quadraticCurveTo(3, 2, -5, 0);
    forme(c, CORAIL, '#692d21', 1.5);

    c.beginPath();
    c.moveTo(-3, 0);
    c.quadraticCurveTo(-6, -6, 1 + a * 2, -13);
    c.quadraticCurveTo(6, -5, 3, 0);
    forme(c, OR);
    ovale(c, 0, -2, 2, 3, BLANC);

    for (let k = 0; k < 2; k++) {
      const u = (t * 0.7 + k * 0.51 + x * 0.03) % 1;
      c.globalAlpha = 1 - u;
      rond(c, SIN(t * 3 + k) * 5, -17 - 17 * u,
        1.4 - u, OR);
    }
    c.restore();
  }

  function arche(c, x, y, w, h) {
    const r = w * 0.5;
    c.beginPath();
    c.moveTo(x - r, y);
    c.lineTo(x - r, y - h + r);
    c.arc(x, y - h + r, r, PI, TAU);
    c.lineTo(x + r, y);
    c.closePath();
    forme(c, '#0b292d', '#215357', 5);

    for (let k = -1; k <= 1; k++) {
      const xx = x + k * w * 0.21;
      ligne(c, xx, y - h + 8, xx, y - 2, '#163b3e', 3);
    }
    ligne(c, x - r + 2, y - h * 0.45,
      x + r - 2, y - h * 0.45, '#163b3e', 3);
    boite(c, x - r - 5, y - 3, w + 10, 6, 2, '#24575a', ENCRE, 1);
  }

  function chaine(c, x, y, longueur) {
    for (let j = 0; j < longueur; j += 8) {
      ovale(c, x, y + j + 4, j % 16 ? 2 : 3.5, 5,
        null, '#0b292c', 2);
    }
  }

  function dalle(c, x, y, w, h, k) {
    boite(c, x + 1, y + 1, w - 2, h - 2, 3,
      k % 3 === 0 ? '#24595b' : '#205053', ENCRE, 1.5);
    ligne(c, x + 4, y + 2.5, x + w - 4, y + 2.5,
      '#437779', 2);
    if (k % 4 === 1) {
      ligne(c, x + 12, y + 4, x + 16, y + 8, JOINT, 1.4);
      ligne(c, x + 16, y + 8, x + 13, y + 12, JOINT, 1.4);
    }
  }

  function decor(c, i, haut, sol, t) {
    const hauteur = sol - haut;
    rect(c, 0, haut, 360, hauteur + 18, FOND);

    c.save();
    decoupe(c, 0, haut, 360, hauteur);

    const pas = 29;
    for (let j = 0; j < hauteur / pas + 1; j++) {
      const y = haut + j * pas;
      const offset = j % 2 ? -31 : -3;
      for (let k = 0; k < 7; k++) {
        const x = offset + k * 62;
        const n = (j * 17 + k * 13 + i * 7) % 11;
        boite(c, x + 1, y + 1, 59, pas - 2, 4,
          n < 3 ? '#153f42' : n < 7 ? MUR : '#11383c');
        if (n === 1 || n === 6) {
          ligne(c, x + 8, y + 3, x + 26, y + 3, '#1c484b', 1);
        }
        if (n === 4) {
          ligne(c, x + 39, y + 1, x + 35, y + 8, JOINT, 1.5);
          ligne(c, x + 35, y + 8, x + 42, y + 13, JOINT, 1.5);
        }
      }
    }

    const ah = MIN(83, hauteur * 0.58);
    arche(c, i === 1 ? 76 : 96, sol - 13, 35, ah);
    if (i !== 2) arche(c, 279, sol - 13, 35, ah * 0.87);

    chaine(c, i === 1 ? 126 : 36, haut, MIN(36, hauteur * 0.25));
    chaine(c, 326, haut, MIN(49, hauteur * 0.31));

    for (let k = 0; k < 2; k++) {
      const x = k ? 343 : -7;
      rect(c, x, haut, 24, hauteur, '#103336');
      for (let y = haut + 2; y < sol; y += 33) {
        boite(c, x + 1, y, 22, 31, 3, '#1a484b', '#0d3032', 1);
        ligne(c, x + 4, y + 3, x + 17, y + 3, '#27585b', 1.5);
      }
      boite(c, x - 3, sol - 15, 30, 16, 2, '#245457', ENCRE, 2);
    }

    rect(c, 0, haut, 360, 5, '#0b282b');
    rect(c, 0, haut + 5, 360, 2, '#174447');
    rect(c, 0, sol - 8, 360, 8, '#102f32');

    flammeTorche(c, 48, sol - MIN(67, hauteur * 0.48), t + i);
    if (i !== 2) {
      flammeTorche(c, 312, sol - MIN(69, hauteur * 0.49), t + i + 3);
    }

    // Petits champignons et gravats au pied des murs.
    for (let j = 0; j < 5; j++) {
      const x = 26 + ((j * 79 + i * 29) % 306);
      ovale(c, x, sol - 2, 3 + j % 3, 2 + j % 2, '#255456');
    }

    const mx = i === 1 ? 301 : 66;
    ligne(c, mx, sol - 2, mx, sol - 8, '#679e8d', 2);
    ovale(c, mx, sol - 8, 5, 3, '#38867c', ENCRE, 1);
    rond(c, mx - 1, sol - 9, 1, '#81b8a2');

    c.restore();

    rect(c, 0, sol, 360, 18, ENCRE);
    for (let j = 0; j < 9; j++) {
      dalle(c, j * 40, sol, 40, 17, j + i);
    }
    rect(c, 0, sol, 360, 2, '#548b87');
    rect(c, 0, sol + 16, 360, 2, '#071f22');

    // Les ouvertures latérales rappellent le sens du trajet.
    const d = i % 2 ? -1 : 1;
    const sortie = d === 1 ? 342 : 18;
    if (i < 2) {
      c.save();
      c.translate(sortie, sol - 27);
      c.scale(d, 1);
      ligne(c, -7, -5, 1, 2, '#639690', 3);
      ligne(c, 1, 2, -7, 9, '#639690', 3);
      ligne(c, 1, -5, 9, 2, '#639690', 3);
      ligne(c, 9, 2, 1, 9, '#639690', 3);
      c.restore();
    }
  }

  // État mécanique commun aux trois pièges.
  function phase(P, age) {
    if (age >= P.recharge) return 0;
    if (age < P.delai) return 1;
    if (age < P.delai + P.actif) return 2;
    return 3;
  }

  function temoin(c, x, y, n, etat, recharge, t) {
    c.save();
    c.translate(x, y);

    boite(c, -31, -8, 62, 16, 8, '#092629', '#376769', 1.5);

    // Petit œil et quatre perles de mémoire.
    c.beginPath();
    c.moveTo(-26, 0);
    c.quadraticCurveTo(-20, -8, -14, 0);
    c.quadraticCurveTo(-20, 8, -26, 0);
    forme(c, n ? BLANC : '#63918c');
    rond(c, -20, 0, 2.4, ENCRE);

    for (let j = 0; j < 4; j++) {
      const xx = -7 + j * 8;
      rond(c, xx, 0, 3.1,
        j < n ? OR : '#244649',
        j < n ? '#fee99a' : '#497579', 1);
      if (j < n) rond(c, xx - 0.7, -0.8, 0.8, BLANC);
    }

    const couleur = etat === 0 ? VERT
      : etat === 1 ? OR
      : etat === 2 ? CORAIL : CLAIR;

    rond(c, 25, 0, 3.8, ENCRE, '#426b69', 1);
    rond(c, 25, 0, etat === 1 ? 3 + SIN(t * 30) * 0.5 : 2.8, couleur);

    if (etat === 3) {
      c.beginPath();
      c.arc(25, 0, 3.8, -PI / 2, TAU * recharge - PI / 2);
      c.strokeStyle = VERT;
      c.lineWidth = 1.6;
      c.stroke();
    }

    c.restore();
  }

  function marquage(c, gauche, droite, sol, etat, age, P, t) {
    const largeur = droite - gauche;
    const couleur = etat === 0 ? '#d9ac51'
      : etat === 1 ? OR
      : etat === 2 ? CORAIL : '#527475';

    c.save();

    // Les deux bords intérieurs coïncident avec les bornes du moteur.
    rect(c, gauche, sol + 1, largeur, 13, '#09272a');
    rect(c, gauche, sol + 1, largeur, 2, couleur);

    if (etat === 1 || etat === 2) {
      c.globalAlpha = etat === 1 ? 0.10 + 0.06 * SIN(t * 30) : 0.13;
      rect(c, gauche, sol - 44, largeur, 44, couleur);
      c.globalAlpha = 1;
    }

    for (let j = 0; j < 2; j++) {
      const x = j ? droite : gauche;
      const d = j ? -1 : 1;

      rect(c, j ? x - 2 : x, sol - 5, 2, 13, couleur);
      triangle(c, x, sol - 5, x + d * 7, sol - 5,
        x + d * 3.5, sol - 10, couleur);
    }

    if (etat === 3) {
      const q = borne((age - P.delai - P.actif) /
        (P.recharge - P.delai - P.actif));
      rect(c, gauche + 3, sol + 9, largeur - 6, 3, '#27484a');
      rect(c, gauche + 3, sol + 9, (largeur - 6) * q, 3, VERT);
    } else {
      for (let x = gauche + 6; x < droite - 4; x += 10) {
        ligne(c, x, sol + 10, x + 3, sol + 6, couleur, 2);
      }
    }

    c.restore();
  }

  function pics(c, P, age, sol, t) {
    const etat = phase(P, age);
    const gauche = position(0, P.x) - P.l / 2;
    const pas = P.l / 6;
    let hauteur = 4;

    if (etat === 1) {
      hauteur = 4 + 8 * doux(age / P.delai);
    } else if (etat === 2) {
      hauteur = 38 + 2 * SIN((age - P.delai) * 38);
    } else if (etat === 3) {
      hauteur = 4 + 34 * (1 - doux((age - P.delai - P.actif) / 0.13));
    } else {
      hauteur = 4 + SIN(t * 3) * 0.5;
    }

    c.save();
    decoupe(c, gauche, sol - 46, P.l, 53);

    for (let j = 0; j < 6; j++) {
      const x = gauche + pas * (j + 0.5);
      ovale(c, x, sol + 1, pas * 0.48, 3.8, NOIR, '#467475', 1.5);

      const h = hauteur + (etat === 2 ? (j % 2) * 3 : 0);
      const y = sol - h;
      triangle(c, x - 5.7, sol + 3, x, y, x + 5.7, sol + 3,
        etat === 3 ? '#638a8c' : ACIER, ENCRE, 1.8);
      triangle(c, x - 3.6, sol, x, y + 3, x, sol,
        etat === 2 ? BLANC : '#d9eddb');
      if (etat === 1) rond(c, x, y, 1.8, OR);
    }
    c.restore();
  }

  function presse(c, P, age, haut, sol, t) {
    const etat = phase(P, age);
    const x = position(1, P.x);
    const l = P.l;
    const gauche = x - l / 2;
    const repos = haut + 66;
    let bas = repos;

    if (etat === 1) {
      const u = age / P.delai;
      bas = repos - 5 * SIN(PI * u) +
        (sol - repos - 8) * doux((u - 0.48) / 0.52);
    } else if (etat === 2) {
      bas = sol;
    } else if (etat === 3) {
      bas = sol + (repos - sol) *
        doux((age - P.delai - P.actif) / 0.27);
    }

    const y = bas - 36;

    c.save();
    decoupe(c, gauche, haut, l, sol - haut + 1);

    boite(c, gauche + 4, haut - 4, l - 8, 15, 3, CLAIR, ENCRE, 2);
    for (let j = -1; j <= 1; j += 2) {
      const xx = x + j * 26;
      boite(c, xx - 5, haut + 7, 10,
        MAX(5, y - haut + 2), 2, '#497477', ENCRE, 2);

      for (let yy = haut + 11; yy < y; yy += 9) {
        ligne(c, xx - 4, yy, xx + 4, yy + 3, '#90b2ad', 2);
      }
    }

    boite(c, x - 11, haut + 5, 22, MAX(6, y - haut + 3),
      3, '#31585c', ENCRE, 2);
    rect(c, x - 6, haut + 8, 4, MAX(2, y - haut - 5), '#6f9997');

    boite(c, gauche + 1.5, y, l - 3, 32, 6,
      etat === 3 ? '#557879' : '#719698', ENCRE, 3);
    boite(c, gauche + 5, y + 3, l - 10, 5, 2, '#a1beb8');
    boite(c, gauche + 2, bas - 9, l - 4, 8, 2, '#34595e', ENCRE, 2);

    for (let j = 0; j < 7; j++) {
      const xx = gauche + 4 + j * 11;
      ligne(c, xx, bas - 3, xx + 4, bas - 7,
        etat === 3 ? '#65817c' : OR, 3);
    }

    vis(c, gauche + 8, y + 12, 2.3);
    vis(c, gauche + l - 8, y + 12, 2.3);

    const yeux = etat === 2 ? CORAIL : etat === 1 ? OR : BLANC;
    for (let j = -1; j <= 1; j += 2) {
      const xx = x + j * 12;
      ovale(c, xx, y + 13, 7, 6, yeux, ENCRE, 1.7);
      rond(c, xx - j * 1.5, y + 14, 2.6, NOIR);
      ligne(c, xx - j * 7, y + 10,
        xx + j * 7, y + 5, ENCRE, 3.5);
    }

    c.beginPath();
    c.moveTo(x - 9, y + 23);
    c.quadraticCurveTo(x, y + (etat === 2 ? 13 : 17), x + 9, y + 23);
    c.strokeStyle = ENCRE;
    c.lineWidth = 2.5;
    c.stroke();

    if (etat === 1) {
      rond(c, gauche + 8, y + 21, 2 + SIN(t * 28) * 0.4, CORAIL);
      rond(c, gauche + l - 8, y + 21, 2, CORAIL);
    }

    c.restore();
  }

  function gargouille(c, P, age, haut, sol, t) {
    const etat = phase(P, age);
    const droite = position(2, P.x) + P.l / 2;
    const x = droite + 20;
    const y = sol - MIN(67, (sol - haut) * 0.49);
    const gonfle = etat === 1 ? doux(age / P.delai) : 0;

    c.save();
    c.translate(x, y);

    // Console de pierre et cou enroulé.
    boite(c, 8, -16, 23, 39, 5, '#245458', ENCRE, 2.5);
    boite(c, 4, 16, 32, 8, 3, '#457577', ENCRE, 2);
    vis(c, 24, -8);
    vis(c, 24, 10);

    c.beginPath();
    c.moveTo(18, 12);
    c.quadraticCurveTo(34, -13, 9, -19);
    c.lineTo(-8, -6);
    c.lineTo(-2, 12);
    c.closePath();
    forme(c, '#386a6b', ENCRE, 2.5);

    triangle(c, -12, -12, -18, -28, 1, -18,
      '#86aaa1', ENCRE, 2);
    triangle(c, 4, -16, 17, -27, 15, -7,
      '#86aaa1', ENCRE, 2);

    boite(c, -19, -20, 34, 33, 11, '#62918c', ENCRE, 2.5);

    ovale(c, 3, 1, 11 + gonfle * 4, 10 + gonfle * 3,
      '#467b77', ENCRE, 2);
    ovale(c, -10, -8, 7, 6,
      etat === 1 || etat === 2 ? OR : BLANC, ENCRE, 1.8);
    rond(c, -12, -6, 2.6, ENCRE);
    ligne(c, -18, -14, -3, -10, ENCRE, 3);

    boite(c, -25, -3, 22, 14, 6, '#77a29a', ENCRE, 2);
    rond(c, -20, 1, 1.5, ENCRE);
    rond(c, -14, 0, 1.5, ENCRE);

    const ouverture = etat === 2 ? 9 : 3 + gonfle * 5;
    ovale(c, -20, 10, 9, ouverture, NOIR, ENCRE, 2);
    if (etat === 1 || etat === 2) {
      ovale(c, -20, 11, 6, ouverture * 0.65,
        etat === 1 ? CORAIL : OR);
      rond(c, -21, 12, 2 + gonfle, BLANC);
    }
    triangle(c, -25, 6, -21, 6, -23, 11, BLANC);
    triangle(c, -16, 6, -12, 6, -15, 11, BLANC);

    if (etat === 3) {
      const u = borne((age - P.delai - P.actif) / 0.32);
      c.globalAlpha = 1 - u;
      rond(c, -24 - u * 9, 5 - u * 12, 3 + u * 4, '#93aaa0');
    }

    c.restore();

    if (etat === 1) {
      const u = age / P.delai;
      for (let j = 0; j < 3; j++) {
        const a = t * 10 + j * TAU / 3;
        const r = 13 * (1 - u) + 4;
        rond(c, droite - 4 + COS(a) * r,
          y + 12 + SIN(a) * r, 1.6, OR);
      }
    }

    return y + 11;
  }

  function feu(c, P, age, sol, bouche, t) {
    if (phase(P, age) !== 2) return;

    const x = position(2, P.x);
    const gauche = x - P.l / 2;
    const droite = x + P.l / 2;

    c.save();
    // Aucune flamme de contact ne dépasse la zone mortelle.
    decoupe(c, gauche, bouche - 14, P.l, sol - bouche + 14);

    c.beginPath();
    c.moveTo(droite, bouche - 6);
    c.quadraticCurveTo(droite - 24, bouche + 3, droite - 37, sol - 31);
    c.lineTo(droite - 10, sol - 10);
    c.quadraticCurveTo(droite - 7, bouche + 17, droite, bouche + 7);
    c.closePath();
    forme(c, CORAIL);

    c.beginPath();
    c.moveTo(droite, bouche - 2);
    c.quadraticCurveTo(droite - 19, bouche + 7, droite - 29, sol - 20);
    c.lineTo(droite - 16, sol - 13);
    c.lineTo(droite, bouche + 4);
    forme(c, OR);

    rect(c, gauche, sol - 15, P.l, 15, '#e74524');

    const pas = P.l / 9;
    for (let j = 0; j < 9; j++) {
      const xx = gauche + (j + 0.5) * pas;
      const h = 31 + 7 * SIN(t * 19 + j * 2.4)
        + 4 * COS(t * 13 + j);
      const s = SIN(t * 16 + j) * 5;

      c.beginPath();
      c.moveTo(xx - 11, sol);
      c.quadraticCurveTo(xx - 15, sol - h * 0.52,
        xx - 5, sol - h * 0.73);
      c.quadraticCurveTo(xx - 7, sol - h * 0.41,
        xx - 2, sol - h * 0.47);
      c.quadraticCurveTo(xx + 3, sol - h * 0.74,
        xx + s, sol - h);
      c.quadraticCurveTo(xx + 17, sol - h * 0.48, xx + 10, sol);
      c.closePath();
      forme(c, CORAIL);

      c.beginPath();
      c.moveTo(xx - 8, sol);
      c.quadraticCurveTo(xx - 10, sol - h * 0.25,
        xx + s * 0.5, sol - h * 0.71);
      c.quadraticCurveTo(xx + 11, sol - h * 0.26, xx + 7, sol);
      c.closePath();
      forme(c, OR);

      ovale(c, xx, sol - 4, 6, 5 + 2 * SIN(j + t * 15), '#fff1ab');
    }

    c.restore();
  }

  function dessinerPiege(c, fx, p, i, haut, sol, t) {
    const P = piege(i);
    const age = p.pieges[i];
    const etat = phase(P, age);
    const x = position(i, P.x);
    const gauche = x - P.l / 2;
    const droite = x + P.l / 2;

    marquage(c, gauche, droite, sol, etat, age, P, t);

    if (i === 0) pics(c, P, age, sol, t);
    if (i === 1) presse(c, P, age, haut, sol, t);
    if (i === 2) {
      const bouche = gargouille(c, P, age, haut, sol, t);
      feu(c, P, age, sol, bouche, t);
    }

    if (etat === 1) {
      const u = borne(age / P.delai);
      const yy = sol - 16 - u * 4;
      for (let j = -1; j <= 1; j += 2) {
        const xx = x + j * (P.l / 2 - 7);
        ligne(c, xx, yy - 8, xx, yy - 3, OR, 2.5);
        rond(c, xx, yy + 1, 1.5, OR);
      }
    }

    if (fx.signal[i] > 0 && !fx.reduit) {
      c.save();
      c.globalAlpha = fx.signal[i] * 1.9;
      ligne(c, gauche, sol + 15, droite, sol + 15, BLANC, 2);
      c.restore();
    }

    const recharge = borne((age - P.delai - P.actif) /
      (P.recharge - P.delai - P.actif));

    temoin(c, x, haut + 17, niveau(p, i), etat, recharge, t);
  }

  // Trésor.
  function coffre(c, x, y, echelle, t, brillant = true) {
    c.save();
    c.translate(x, y);
    c.scale(echelle, echelle);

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
      if (a > 0.3) etoile(c, 8, -19, a * 5, BLANC, t * 0.5);
    }
    c.restore();
  }

  function tresor(c, p, sol, t) {
    boite(c, 267, sol - 5, 83, 7, 3, '#6d4930', ENCRE, 2);
    ligne(c, 270, sol - 5, 347, sol - 5, OR_F, 2);

    for (let j = 0; j < 3; j++) {
      const x = 283 + 26 * j;
      if (j < p.or) {
        coffre(c, x, sol - 5, 1, t + j);
      } else {
        ovale(c, x, sol - 5, 9, 2, '#352f25');
        if (j === 0) rond(c, x, sol - 7, 1.5, OR_F);
      }
    }
  }

  // Le héros est dessiné dans un repère local orienté vers la droite.
  function epee(c, t, course, sombre) {
    c.save();
    c.translate(10, -17);
    c.rotate(0.79 + SIN(t) * 0.14 * course);

    c.beginPath();
    c.moveTo(-4, -5);
    c.lineTo(-4, -26);
    c.lineTo(0, -34);
    c.lineTo(4, -26);
    c.lineTo(4, -5);
    c.closePath();
    forme(c, sombre ? NOIR : ACIER, ENCRE, 2);

    if (!sombre) {
      triangle(c, 0, -31, 0, -6, -3, -6, BLANC);
      ligne(c, 1, -25, 1, -8, '#648f95', 1.2);
    }
    boite(c, -8, -7, 16, 4, 2, sombre ? NOIR : OR, ENCRE, 1.6);
    boite(c, -2, -3, 4, 7, 1, sombre ? NOIR : '#96532c', ENCRE, 1.3);
    rond(c, 0, 5, 3, sombre ? NOIR : OR, ENCRE, 1.5);
    c.restore();
  }

  function botte(c, x, y, ressort, sombre, extension) {
    c.save();
    c.translate(x, y);
    if (ressort) {
      const h = 4 + extension * 4;
      c.beginPath();
      c.moveTo(-3, -h - 3);
      c.lineTo(3, -h * 0.75 - 3);
      c.lineTo(-3, -h * 0.5 - 3);
      c.lineTo(3, -h * 0.25 - 3);
      c.lineTo(-3, -3);
      c.strokeStyle = sombre ? NOIR : OR;
      c.lineWidth = 2.1;
      c.stroke();
      boite(c, -5, -3, 12, 3, 1.5, sombre ? NOIR : ACIER, ENCRE, 1);
      boite(c, -4, -h - 7, 10, 5, 2, sombre ? NOIR : '#85432a', ENCRE, 1.5);
    } else {
      boite(c, -4, -6, 11, 6, 2.5,
        sombre ? NOIR : '#a35530', ENCRE, 1.8);
      if (!sombre) ligne(c, -2, -1, 5, -1, '#e69949', 1.2);
    }
    c.restore();
  }

  function cape(c, onde, mouillee, sombre) {
    c.beginPath();
    c.moveTo(-6, -26);
    c.quadraticCurveTo(-14, -24, -22, -19 + onde);
    c.quadraticCurveTo(-18, -15 + onde, -22, -9 + onde);
    c.quadraticCurveTo(-13, -7, -5, -12);
    c.lineTo(2, -21);
    c.closePath();

    forme(c, sombre ? NOIR : mouillee ? '#218ea5' : ROUGE, ENCRE, 2);

    if (!sombre) {
      c.beginPath();
      c.moveTo(-7, -23);
      c.quadraticCurveTo(-15, -19 + onde, -18, -17 + onde);
      c.strokeStyle = mouillee ? EAU : CORAIL;
      c.lineWidth = 3;
      c.stroke();

      if (mouillee) {
        ovale(c, -19, -7 + onde, 1.7, 2.8, EAU);
        ovale(c, -13, -9, 1.2, 2, EAU);
      }
    }
  }

  function casque(c, renforce, sombre, onde) {
    const metal = sombre ? NOIR : renforce ? '#8bb6bc' : ACIER;

    // Plumet en forme de point d'interrogation.
    c.beginPath();
    c.moveTo(-2, -39);
    c.quadraticCurveTo(-4, -49, -12, -48 + onde);
    c.quadraticCurveTo(-19, -47 + onde, -16, -41 + onde);
    c.quadraticCurveTo(-12, -45 + onde, -8, -40);
    c.lineTo(-6, -36);
    c.closePath();
    forme(c, sombre ? NOIR : CORAIL, ENCRE, 1.8);

    if (!sombre) {
      ligne(c, -13, -46 + onde, -8, -45 + onde, '#ff9b57', 1.5);
    }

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
      c.strokeStyle = BLANC;
      c.lineWidth = 2;
      c.stroke();
    }

    boite(c, -15, -34, 31, 6, 3, metal, ENCRE, 2);
    boite(c, -15, -30, 6, 11, 3, metal, ENCRE, 1.8);

    if (!sombre) {
      vis(c, -12, -26, 1.5);
      if (renforce) {
        boite(c, -6, -44, 8, 14, 2, OR, ENCRE, 1.7);
        boite(c, -16, -35, 33, 5, 2, OR, ENCRE, 1.6);
        vis(c, -10, -32.5, 1.4);
        vis(c, 10, -32.5, 1.4);
        ligne(c, -2, -42, -2, -37, BLANC, 1.5);
      }
    }
  }

  function visage(c, doute, ravi, sombre, cligne, surpris, t) {
    const yy = -25;

    for (let j = 0; j < 2; j++) {
      const x = j ? 8 : -1;
      if (cligne) {
        ligne(c, x - 3, yy, x + 3, yy + 0.3,
          sombre ? BLANC : ENCRE, 1.8);
      } else if (ravi) {
        c.beginPath();
        c.moveTo(x - 3, yy + 1);
        c.quadraticCurveTo(x, yy - 5, x + 3, yy + 1);
        c.strokeStyle = ENCRE;
        c.lineWidth = 2;
        c.stroke();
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
      ovale(c, 5, -17.8, surpris ? 3 : 2.1,
        surpris ? 3.3 : 2, ENCRE);
    } else {
      c.beginPath();
      c.moveTo(1, -18);
      c.quadraticCurveTo(5, ravi ? -11 : -14, 10, -19);
      c.quadraticCurveTo(5, -17, 1, -18);
      forme(c, ROUGE, ENCRE, 1.4);
    }

    if (!surpris) {
      ovale(c, -6, -20, 2.7, 1.3, '#f29370');
    }
  }

  function bonhomme(c, p, fx, t, course, doute, ravi,
                    sombre, surpris, esquive, porte) {
    const savoir = p.etat === 'mort' && fx.savoirMort
      ? fx.savoirMort : p.savoir;

    const ressort = FLOOR(savoir[0]) >= 2;
    const renforce = FLOOR(savoir[1]) >= 2;
    const mouillee = FLOOR(savoir[2]) >= 2;
    const pas = t * (14 + MIN(5, p.morts * 0.2));
    const onde = SIN(pas) * (course ? 2 : 0.6);
    const bal = SIN(pas) * course;
    const cligne = sombre
      ? (p.t > 0.18 && p.t < 0.28) || (p.t > 0.46 && p.t < 0.54)
      : !surpris && !doute && (t + 0.31) % 3.7 < 0.085;

    cape(c, onde, mouillee, sombre);

    if (!porte) epee(c, pas, course, sombre);

    for (let j = -1; j <= 1; j += 2) {
      const x = j * 5 + bal * j * 4;
      const y = -MAX(0, j * COS(pas)) * 4 * course;
      ligne(c, j * 4, -12, x, y - 5, sombre ? NOIR : '#386468', 5);
      botte(c, x, y, ressort, sombre,
        esquive && p.etage === 0 ? 1 : ABS(bal) * 0.3);
    }

    boite(c, -10, -24, 21, 15, 6,
      sombre ? NOIR : '#45858c', ENCRE, 2);
    boite(c, -10, -15, 21, 5, 2,
      sombre ? NOIR : '#774529', ENCRE, 1.5);
    boite(c, -2, -15, 6, 5, 1,
      sombre ? NOIR : OR, ENCRE, 1);

    if (!sombre) {
      ligne(c, -6, -20, -2, -20, '#a4d5ca', 2);
    }

    rond(c, 0, -26, 14, sombre ? NOIR : PEAU, ENCRE, 2.3);
    ovale(c, 12, -22, 3.6, 3, sombre ? NOIR : PEAU, ENCRE, 1.3);

    casque(c, renforce, sombre, onde * 0.55);
    visage(c, doute, ravi, sombre, cligne, surpris, t);

    if (porte) {
      coffre(c, 13, -9, 0.88, t);
      rond(c, 5, -15, 4, PEAU, ENCRE, 1.8);
      rond(c, 22, -15, 4, PEAU, ENCRE, 1.8);
    } else {
      rond(c, 10, -15, 4, sombre ? NOIR : PEAU, ENCRE, 1.7);
    }

    if (mouillee && !sombre && esquive && p.etage === 2) {
      c.save();
      c.globalAlpha = 0.26;
      ovale(c, 0, -23, 23, 27, EAU);
      c.globalAlpha = 0.95;
      c.beginPath();
      c.arc(0, -23, 23, PI * 0.94, PI * 1.89);
      c.strokeStyle = '#b5f9f4';
      c.lineWidth = 3;
      c.stroke();
      for (let j = 0; j < 5; j++) {
        const a = j * TAU / 5 + t * 5;
        ovale(c, COS(a) * 24, -23 + SIN(a) * 25, 1.8, 3, EAU);
      }
      c.restore();
    }
  }

  function fantome(c, x, sol, haut, age, t, reduit) {
    const u = borne((age - 0.52) / 0.98);
    if (u <= 0 || u >= 1) return;

    const h = MIN(101, sol - haut - 27);
    const y = sol - 24 - h * doux(u);
    const xx = x + (reduit ? 0 : SIN(u * 7) * 9);

    c.save();
    c.translate(xx, y);
    c.globalAlpha = MIN(1, u * 6, (1 - u) * 4) * 0.88;
    const s = 0.65 + 0.35 * doux(u * 4);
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
    c.strokeStyle = ENCRE;
    c.lineWidth = 1.6;
    c.stroke();

    ovale(c, 0, -17, 8, 2.5, null, OR, 1.8);
    c.restore();
  }

  function tasCendres(c, x, sol, u) {
    c.save();
    c.translate(x, sol);
    c.scale(0.6 + u * 0.4, 0.6 + u * 0.4);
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

  function mort(c, fx, p, x, sol, haut, t) {
    const age = p.t;
    const d = p.etage % 2 ? -1 : 1;

    if (p.cause === 0) {
      const u = borne(age / 0.96);
      const altitude = MIN(79, sol - haut - 60);
      const y = sol - 23 - 4 * altitude * u * (1 - u);
      const xx = x + d * 34 * u;

      if (age < 1.18) {
        c.save();
        c.translate(xx, y);
        c.rotate(fx.reduit ? 0.35 * SIN(u * PI) : TAU * 1.65 * u);
        c.scale(d, 1);
        if (age > 0.96) c.globalAlpha = borne(1 - (age - 0.96) / 0.22);
        c.translate(0, 23);
        bonhomme(c, p, fx, t, 0, false, false, false, true, false, false);
        c.restore();
      }

      if (age < 0.8) {
        for (let j = 0; j < 3; j++) {
          const a = t * 6 + j * TAU / 3;
          etoile(c, xx + COS(a) * 22, y + SIN(a) * 15,
            3.5, OR, a);
        }
      }
    } else if (p.cause === 1) {
      const u = doux((age - 0.36) / 0.48);
      const levee = SIN(u * PI) * 12;

      if (age < 1.23) {
        c.save();
        c.translate(x, sol - 1 - levee);
        c.rotate(-d * 0.33 * SIN(u * PI));
        c.scale(d * (1.38 - u * 0.22), 0.11 + u * 0.12);
        c.globalAlpha = borne((1.23 - age) / 0.25);
        bonhomme(c, p, fx, t, 0, false, false, false, true, false, false);
        c.restore();

        if (age > 0.2 && age < 1.03) {
          for (let j = -1; j <= 1; j += 2) {
            ovale(c, x + j * 5, sol - 5 - levee, 4, 2.8, BLANC, ENCRE, 1);
            rond(c, x + j * 5, sol - 5 - levee, 1.3, NOIR);
          }
        }
      }
    } else {
      const u = doux((age - 0.61) / 0.2);
      if (u < 1) {
        c.save();
        c.translate(x, sol);
        c.scale(d * (1 + u * 0.22), 1 - u * 0.93);
        bonhomme(c, p, fx, t, 0, false, false, true, false, false, false);
        c.restore();
      }
      if (age > 0.64) tasCendres(c, x, sol, u);

      for (let j = 0; j < 3; j++) {
        const v = (age * 1.4 + j / 3) % 1;
        c.save();
        c.globalAlpha = (1 - v) * 0.42;
        rond(c, x + SIN(v * 6 + j) * 7,
          sol - (age < 0.68 ? 43 : 10) - v * 31,
          3 + v * 5, '#9baba0');
        c.restore();
      }
    }

    fantome(c, x, sol, haut, age, t, fx.reduit);
  }

  function positionVol(fx, p) {
    const u = borne(p.t / 1.7);
    const depart = fx.departVol || 283 + p.or * 26;
    if (u < 0.24) return 370 + (depart - 370) * doux(u / 0.24);
    if (u < 0.50) return depart - 9 * SIN((u - 0.24) / 0.26 * PI);
    return depart + (399 - depart) * doux((u - 0.5) / 0.5);
  }

  function heros(c, fx, p, g, t) {
    if (p.etat === 'fini') return;

    const i = p.etage;
    const sol = g.sol[i];
    const haut = g.haut + i * g.h;
    const vol = p.etat === 'vole';
    let d = i % 2 ? -1 : 1;
    let x = position(i, p.x);
    let y = sol;
    let sx = 1;
    let sy = 1;
    let angle = 0;

    if (p.etat === 'mort') {
      mort(c, fx, p, x, sol, haut, t);
      return;
    }

    const doute = p.etat === 'marche' && p.pause > 0;
    const esquive = p.etat === 'marche' && p.esquive > 0;
    const course = (p.etat === 'marche' && !doute) || vol ? 1 : 0;
    const rythme = t * (14 + MIN(5, p.morts * 0.2));

    if (vol) {
      x = positionVol(fx, p);
      d = p.t < 0.41 ? -1 : 1;
      y -= 3 * ABS(SIN(rythme));
      if (p.t > 0.4 && p.t < 0.85) {
        y -= 13 * SIN((p.t - 0.4) / 0.45 * PI);
      }
    } else if (p.etat === 'entre') {
      // Le moteur le place à -10 pendant le délai d'entrée.
      y -= 1.5 * SIN(t * 5);
    } else if (doute) {
      y -= SIN(t * 6) * 0.8;
      angle = -0.09 + 0.025 * SIN(t * 8);
      sx = 1.04;
      sy = 0.97;
    } else {
      const rebond = ABS(SIN(rythme));
      y -= rebond * (p.elan ? 4 : 2.7);
      sx = 1 + 0.045 * COS(rythme * 2);
      sy = 1 - 0.045 * COS(rythme * 2);
      angle = p.elan ? 0.14 : 0.065;
    }

    if (esquive) {
      const P = piege(i);
      const duree = P.delai + P.actif + 0.04;
      const u = borne(1 - p.esquive / duree);

      if (i === 0) {
        const montee = doux(u / 0.23);
        const descente = doux((1 - u) / 0.23);
        const saut = MIN(montee, descente);
        y = sol - MIN(57, sol - haut - 56) * saut;
        sy = 1 + 0.11 * SIN(u * TAU);
        sx = 1 / sy;
        angle = -0.2 * SIN(u * PI);
      } else if (i === 1) {
        const roule = SIN(PI * u);
        y = sol - 4 * roule;
        angle = fx.reduit ? 0.2 * roule : TAU * doux(u);
        sy = 1 - 0.39 * roule;
        sx = 1 + 0.07 * roule;
      } else {
        y = sol - 13 * SIN(u * PI);
        angle = -0.12 * SIN(u * PI);
      }
    }

    c.save();
    c.globalAlpha = 0.50;
    ovale(c, x, sol - 1, 14 - MIN(6, (sol - y) * 0.1), 3.3, NOIR);
    c.restore();

    c.save();
    c.translate(x, y);
    c.scale(d, 1);

    if (esquive && i === 1) {
      c.translate(0, -17);
      c.rotate(angle);
      c.scale(sx, sy);
      c.translate(0, 17);
    } else {
      c.rotate(angle);
      c.scale(sx, sy);
    }

    bonhomme(c, p, fx, t, course, doute, vol,
      false, false, esquive, vol && p.t >= 0.35);
    c.restore();

    if (doute) {
      c.save();
      c.translate(x - d * 17, y - 49 + SIN(t * 5));
      c.beginPath();
      c.moveTo(-4, -5);
      c.bezierCurveTo(-4, -12, 7, -11, 5, -5);
      c.quadraticCurveTo(4, -3, 0, -2);
      c.lineTo(0, 0);
      c.strokeStyle = OR;
      c.lineWidth = 3;
      c.stroke();
      rond(c, 0, 4, 1.7, OR);
      c.restore();
    }
  }

  function effets(c, fx, g) {
    c.save();
    for (let j = 0; j < fx.particules.length; j++) {
      const q = fx.particules[j];
      if (q.vie <= 0) continue;
      const k = borne(q.vie / q.duree);
      const y = g.sol[q.i] + q.y;
      if (y < 65 + q.i * g.h || y > g.sol[q.i] + 8) continue;

      if (q.type === 0) {
        c.globalAlpha = k * 0.46;
        rond(c, q.x, y, q.r * (1.6 - k), q.couleur);
      } else if (q.type === 1) {
        c.globalAlpha = MIN(1, k * 3);
        ligne(c, q.x, y,
          q.x - q.vx * 0.028,
          y - q.vy * 0.028,
          q.couleur, MAX(0.7, q.r * k));
      } else {
        c.globalAlpha = MIN(1, k * 3);
        etoile(c, q.x, y, q.r * (0.7 + k), q.couleur, q.a);
      }
    }
    c.restore();
  }

  // Les bulles utilisent exclusivement l'une des deux marges du piège.
  // Le texte se replie dans la marge disponible, jamais sur la cible.
  function lignesBulle(c, b, limite) {
    if (b.lignes && b.limite === limite) return;

    const mots = b.texte.split(' ');
    const lignes = [];
    const maxTexte = limite - 18;
    let ligneCourante = '';

    for (let j = 0; j < mots.length; j++) {
      const essai = ligneCourante
        ? ligneCourante + ' ' + mots[j] : mots[j];

      if (ligneCourante && c.measureText(essai).width > maxTexte) {
        lignes.push(ligneCourante);
        ligneCourante = mots[j];
      } else {
        ligneCourante = essai;
      }
    }
    if (ligneCourante) lignes.push(ligneCourante);

    let largeur = 0;
    for (let j = 0; j < lignes.length; j++) {
      largeur = MAX(largeur, c.measureText(lignes[j]).width);
    }

    b.limite = limite;
    b.lignes = lignes;
    b.largeur = MIN(limite, MAX(43, Math.ceil(largeur) + 18));
  }

  function bulle(c, fx, p, g, W, H) {
    const b = fx.bulle;
    if (!b || b.age < 0 || b.age >= b.duree) return;

    const i = b.i;
    const P = piege(i);
    const centre = position(i, P.x);
    const gauche = centre - P.l / 2;
    const droite = centre + P.l / 2;
    const haut = g.haut + i * g.h;
    const sol = g.sol[i];
    let xHeros = b.ancre;

    if (p.etage === i) {
      xHeros = p.etat === 'vole'
        ? positionVol(fx, p)
        : position(i, p.x);
    }

    const dispoG = FLOOR(gauche - 15);
    const dispoD = FLOOR(W - droite - 15);

    // La marge opposée au héros garantit aussi la lisibilité en plein saut.
    let aGauche = xHeros >= centre;
    if (xHeros < gauche - 4) aGauche = false;
    if (xHeros > droite + 4) aGauche = true;

    const limite = aGauche ? dispoG : dispoD;

    c.save();
    c.font = POLICE;
    c.textAlign = 'center';
    c.textBaseline = 'middle';

    lignesBulle(c, b, limite);

    const w = b.largeur;
    const h = b.lignes.length * 16 + 12;
    const x = aGauche ? gauche - 8 - w : droite + 8;
    const y = borne(haut + 10, 68, MIN(H - h - 12, sol - h - 15));
    const pointe = borne(xHeros, x + 13, x + w - 13);

    const apparition = fx.reduit ? 1 : doux(b.age / 0.11);
    const sortie = fx.reduit ? 1 : doux((b.duree - b.age) / 0.14);
    c.globalAlpha = apparition * sortie;

    boite(c, x + 1, y + 3, w, h, 11, '#071e21');
    boite(c, x, y, w, h, 11, BLANC, ENCRE, 2.3);

    c.beginPath();
    c.moveTo(pointe - 5, y + h - 1);
    c.lineTo(pointe + (aGauche ? 6 : -6), y + h + 7);
    c.lineTo(pointe + 5, y + h - 1);
    forme(c, BLANC, ENCRE, 2);
    ligne(c, pointe - 4, y + h - 1, pointe + 4, y + h - 1, BLANC, 3);

    c.fillStyle = '#17383a';
    for (let j = 0; j < b.lignes.length; j++) {
      c.fillText(
        b.lignes[j],
        x + w / 2,
        y + 14 + j * 16,
        w - 14
      );
    }
    c.restore();
  }

  function dessiner(ctx, fx, p, W, H, t) {
    const c = ctx;
    const g = geometrie(H);
    const temps = fx.temps;

    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';

    rect(c, 0, 0, W, H, FOND);

    c.save();
    decoupe(c, 0, 64, W, H - 64);

    // La secousse est réservée au décor.
    // Les cibles, le héros et les repères conservent leurs coordonnées.
    let dx = 0;
    let dy = 0;
    if (!fx.reduit && fx.secousse > 0) {
      const force = fx.force * borne(fx.secousse / 0.16);
      dx = SIN(temps * 153) * force;
      dy = COS(temps * 189) * force * 0.65;
    }

    for (let i = 0; i < 3; i++) {
      const haut = g.haut + i * g.h;
      const sol = g.sol[i];

      c.save();
      decoupe(c, 0, haut, W, g.h);
      c.translate(dx, dy);
      decor(c, i, haut, sol, temps);
      c.restore();

      // Une assise fixe évite de laisser apparaître des trous en secousse.
      if (dx || dy) {
        rect(c, 0, sol, W, 18, ENCRE);
        for (let j = 0; j < 9; j++) {
          dalle(c, 40 * j, sol, 40, 17, j + i);
        }
        rect(c, 0, sol, W, 2, '#548b87');
      }

      if (i === 2) tresor(c, p, sol, temps);
      dessinerPiege(c, fx, p, i, haut, sol, temps);
    }

    heros(c, fx, p, g, temps);
    effets(c, fx, g);

    if (!fx.reduit && fx.flash > 0) {
      c.save();
      c.globalAlpha = 0.17 * borne(fx.flash / 0.09);
      const i = p.cause >= 0 ? p.cause : p.etage;
      rect(c, 0, g.haut + i * g.h, W, g.h, '#ffe6ad');
      c.restore();
    }

    bulle(c, fx, p, g, W, H);
    c.restore();
    c.restore();
  }

  return { creer, evenement, avancer, dessiner, geometrie };
})();

globalThis.Dessin = { creer, evenement, avancer, dessiner, geometrie };
