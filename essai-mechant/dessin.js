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

  // Les répliques des trois pièges suivent leur ordre dans le moteur.
  const PHRASES = {
    naif: {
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
      etage: ['Facile !', 'Par ici !', 'Toujours entier !', 'Ça descend !'],
      vole: ['Pour ma tirelire !', 'Merci pour l’or !', 'Quel accueil !'],
      fini: ['Je ferme en sortant !', 'Merci, patron !', 'Donjon vidé !']
    },

    trouillard: {
      arrive: ['Maman est au courant ?', 'Je reste près du mur.', 'Il fait noir, ici…'],
      retour: ['J’ai pris une bouée.', 'On peut rentrer ?', 'J’ai déjà peur.'],
      doute: [
        ['Le sol a des dents !', 'Mes genoux protestent.'],
        ['Il descend, là, non ?', 'Je vais ramper.'],
        ['Ça tousse, là-bas…', 'J’ai peur du chaud.']
      ],
      esquive: [
        ['Au secours, je vole !', 'Mes pieds sont partis !'],
        ['Je suis encore rond ?', 'Merci, gros casque !'],
        ['Je préfère la pluie !', 'Même pas séché !']
      ],
      mort: [
        ['Je savais bien !', 'Maman, je monte !'],
        ['Je passe sous la porte.', 'Je suis tout fin !'],
        ['J’avais trop chaud…', 'Adieu, mes chaussettes !']
      ],
      lecon: [
        ['Des bottes, par pitié !'],
        ['Encore plus de casque !'],
        ['Une mare, vite !']
      ],
      etage: ['Je respire encore !', 'C’était le dernier ?'],
      vole: ['Je le rends demain !', 'Pardon pour le coffre !'],
      fini: ['Je peux rentrer, là ?', 'Enfin dehors !']
    },

    fonceur: {
      arrive: ['Pas le temps !', 'Poussez-vous !', 'Où sont les freins ?'],
      retour: ['Encore plus vite !', 'Je bats mon record !'],
      doute: [
        ['Un raccourci ?'],
        ['Ça passe en courant !'],
        ['Je double le feu !']
      ],
      esquive: [
        ['Décollage express !', 'Même pas ralenti !'],
        ['Virage serré !', 'Je roule, moi !'],
        ['Trop lent, le feu !', 'À fond les gouttes !']
      ],
      mort: [
        ['Freinage par le bas !', 'Record d’altitude !'],
        ['Arrêt minute.', 'Je suis une crêpe !'],
        ['Cuisson express !', 'J’ai brûlé le départ !']
      ],
      lecon: [
        ['Des semelles turbo !'],
        ['Un bandeau en acier !'],
        ['De l’eau en vitesse !']
      ],
      etage: ['Chrono !', 'En piste !', 'À toute allure !'],
      vole: ['Livraison express !', 'Je file avec ça !'],
      fini: ['Nouveau record !', 'Déjà arrivé !']
    },

    costaud: {
      arrive: ['Je pousse où ?', 'Place aux épaules !', 'J’ai faim de trésor.'],
      retour: ['J’ai doublé la tôle.', 'Ça va cogner !'],
      doute: [
        ['Ça raye mes bottes ?'],
        ['Il est solide, ce truc ?'],
        ['On fait des grillades ?']
      ],
      esquive: [
        ['Léger comme un roc !', 'Ça rebondit, la tôle !'],
        ['Tout en finesse !', 'Roulement de tonneau !'],
        ['Un bain de vapeur !', 'Ça refroidit le fer !']
      ],
      touche: ['Hé ! Ma belle armure !', 'Ça va faire une bosse.', 'Même pas mal… Aïe !'],
      mort: [
        ['Trop lourd pour voler !', 'Mes pauvres bottes !'],
        ['Une galette de fer.', 'Ça fait un peu juste.'],
        ['Acier bien cuit !', 'Je fonds de partout !']
      ],
      lecon: [
        ['Des ressorts costauds !'],
        ['Encore de la tôle !'],
        ['Un seau par épaule !']
      ],
      etage: ['Le sol a tenu !', 'Je passe en force !'],
      vole: ['Un poids plume !', 'Je prends le meuble.'],
      fini: ['Il reste des miettes ?', 'Bon, à table !']
    },

    chef: {
      arrive: ['Admirez ma démarche.', 'Que l’on me déroule…', 'Le héros est arrivé !'],
      retour: ['On m’a réclamé ?', 'Je reviens en majesté.'],
      doute: [
        ['Mes bottes sont neuves.'],
        ['Attention au plumet !'],
        ['Mon teint est fragile.']
      ],
      esquive: [
        ['Quel saut royal !', 'La grâce incarnée.'],
        ['Une révérence, voilà !', 'Sous vos applaudissements !'],
        ['Mon bain est servi.', 'Fraîcheur impériale !']
      ],
      touche: ['Mon or ! Mon beau doré !', 'Qui paiera le polissage ?', 'Quel manque de respect !'],
      mort: [
        ['Je quitte la scène !', 'Ma dignité s’envole !'],
        ['Portrait de profil.', 'Majesté aplatie.'],
        ['Mon superbe plumage !', 'Doré à point.']
      ],
      lecon: [
        ['Des ressorts en or !'],
        ['Une couronne blindée !'],
        ['Une cape de gala humide !']
      ],
      etage: ['Vous pouvez applaudir.', 'Après moi, la gloire !'],
      vole: ['Mon dû, évidemment.', 'Un présent pour moi ?'],
      fini: ['Vive moi !', 'Le triomphe me va bien.']
    }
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
      grince: [0, 0, 0],
      savoirMort: null,
      departVol: 0,
      entree: 0,
      initial: true,
      blessure: false,
      dureeEsquive: 0,
      trio: 0,
      fete: 0,
      pluie: 0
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

  // Les effets ordinaires sont relatifs au sol de leur étage.
  // L'étage -1 utilise des coordonnées normalisées dans tout le donjon.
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

  function debris(fx, i, x, dore) {
    for (let k = 0; k < (fx.reduit ? 4 : 9); k++) {
      const d = k % 2 ? 1 : -1;
      particule(fx, i, x + d * 8, -24,
        d * (30 + hasard(fx) * 105),
        -48 - hasard(fx) * 92,
        310, 0.5 + hasard(fx) * 0.35,
        2.5 + hasard(fx) * 3.5,
        dore ? (k % 3 ? OR : OR_F) : (k % 3 ? ACIER : CLAIR), 3);
    }
  }

  const FESTIF = [OR, BLANC, CORAIL, EAU, VERT, '#ff9c45'];

  function confettis(fx, n, partout) {
    if (fx.reduit) n = Math.ceil(n / 3);
    for (let j = 0; j < n; j++) {
      particule(fx, -1,
        hasard(fx) * 360,
        partout ? hasard(fx) * 0.85 : -0.02,
        (hasard(fx) - 0.5) * 42,
        0.16 + hasard(fx) * 0.24,
        0.035, 2.4 + hasard(fx) * 1.6,
        2 + hasard(fx) * 2.7,
        FESTIF[FLOOR(hasard(fx) * FESTIF.length)], 4);
    }
  }

  function placeCoffre(p, j) {
    return p.orMax === 4 ? 276 + j * 21 : 283 + j * 26;
  }

  function evenement(fx, evt, p) {
    const nom = evt[0];
    const i = evt[1] == null ? p.etage : evt[1];
    const x = position(p.etage, p.x);
    const mots = PHRASES[p.heros.type];

    switch (nom) {
      case 'entre':
        fx.initial = false;
        fx.entree = 0.35;
        fx.savoirMort = null;
        fx.cendres = 0;
        fx.blessure = false;
        fx.dureeEsquive = 0;
        fx.departVol = 0;
        fx.fete = 0;
        parler(fx, p.morts ? mots.retour : mots.arrive,
          0, 1.55, 32, 0.28);
        break;

      case 'tir': {
        fx.impact[i] = false;
        fx.signal[i] = 0.22;
        fx.grince[i] = 0;
        const P = p.defs[i];
        const cx = position(i, P.x);
        eclats(fx, i, cx - P.l / 2, -3, 4, OR, false);
        eclats(fx, i, cx + P.l / 2, -3, 4, OR, false);
        break;
      }

      case 'feinte':
        fx.grince[i] = 0.42;
        break;

      case 'doute':
        parler(fx, mots.doute[i], i, MAX(0.7, p.pause || 0), x);
        break;

      case 'esquive':
        fx.blessure = false;
        fx.dureeEsquive = p.esquive;
        parler(fx, mots.esquive[i], i, 0.95, x);
        bouffee(fx, i, x, -2, 8, i === 2 ? EAU : CLAIR);
        eclats(fx, i, x, -9, 7, i === 2 ? EAU : OR, true);
        break;

      case 'touche':
        fx.blessure = true;
        fx.dureeEsquive = p.esquive;
        choc(fx, 2.8, 0.14);
        debris(fx, i, x, p.heros.type === 'chef');
        eclats(fx, i, x, -23, 10, OR, true);
        bouffee(fx, i, x, -15, 5, CLAIR);
        parler(fx, mots.touche || ['Aïe !'], i, 1.05, x);
        break;

      case 'mort':
        fx.blessure = false;
        fx.savoirMort = [
          niveau(p, 0), niveau(p, 1), niveau(p, 2)
        ];
        // L'équipement nouvellement appris attend le prochain héros.
        fx.savoirMort[i] = MAX(0, fx.savoirMort[i] - 1);
        fx.cendres = 0;
        choc(fx, i === 1 ? 5 : 3.5, 0.18);
        if (!fx.reduit) fx.flash = 0.09;
        eclats(fx, i, x, -22, 18, i === 2 ? CORAIL : OR, true);
        bouffee(fx, i, x, -3, 12, i === 2 ? '#495854' : CLAIR);
        parler(fx, niveau(p, i) === 2 ? mots.lecon[i] : mots.mort[i],
          i, 1.28, x, 0.12);
        break;

      case 'trio':
        fx.trio = 1.32;
        for (let j = 0; j < (fx.reduit ? 12 : 32); j++) {
          const a = hasard(fx) * TAU;
          const v = 55 + hasard(fx) * 105;
          particule(fx, -1, 180, 0.5,
            COS(a) * v, SIN(a) * v / 470,
            0.24, 0.65 + hasard(fx) * 0.6,
            2.8 + hasard(fx) * 4,
            FESTIF[j % FESTIF.length], 2);
        }
        break;

      case 'etage':
        fx.entree = 0.25;
        bouffee(fx, p.etage, p.etage % 2 ? 350 : 10, -2, 8);
        parler(fx, mots.etage, p.etage, 0.95,
          p.etage % 2 ? 325 : 35, 0.15);
        break;

      case 'vole':
        fx.departVol = placeCoffre(p, p.or);
        parler(fx, mots.vole, 2, 1.5, 315, 0.1);
        eclats(fx, 2, fx.departVol, -19, 20, OR, true);
        break;

      case 'gagne':
        fx.fete = 3.8;
        fx.pluie = 0.12;
        fx.bulle = null;
        fx.trio = 0;
        fx.grince.fill(0);
        confettis(fx, 72, true);
        for (let j = 0; j < 3; j++) {
          eclats(fx, j, position(j, p.defs[j].x), -28, 12, OR, true);
        }
        break;

      case 'fini':
        fx.fete = 0;
        fx.trio = 0;
        fx.grince.fill(0);
        parler(fx, mots.fini, 2, 3.4, 315);
        break;
    }
  }

  function avancer(fx, p, dt) {
    if (!(dt > 0) || !Number.isFinite(dt)) return;

    fx.temps += dt;
    fx.entree = MAX(0, fx.entree - dt);
    fx.flash = fx.reduit ? 0 : MAX(0, fx.flash - dt);
    fx.secousse = fx.reduit ? 0 : MAX(0, fx.secousse - dt);
    fx.trio = MAX(0, fx.trio - dt);
    fx.fete = MAX(0, fx.fete - dt);
    if (!fx.secousse) fx.force = 0;
    if (p.esquive <= 0) fx.blessure = false;

    if (fx.initial) {
      fx.initial = false;
      if (p.etat === 'entre') {
        parler(fx, PHRASES[p.heros.type].arrive, 0, 1.55, 30, 0.28);
      }
    }

    if (fx.bulle) {
      fx.bulle.age += dt;
      if (fx.bulle.age > fx.bulle.duree) fx.bulle = null;
    }

    if (fx.fete > 0 && p.etat === 'gagne') {
      fx.pluie -= dt;
      if (fx.pluie <= 0) {
        fx.pluie = 0.15;
        confettis(fx, 5, false);
      }
    }

    for (let i = 0; i < 3; i++) {
      fx.signal[i] = MAX(0, fx.signal[i] - dt);
      fx.grince[i] = MAX(0, fx.grince[i] - dt);

      const P = p.defs[i];
      const age = p.pieges[i];
      const x = position(i, P.x);

      if (age < P.delai) fx.impact[i] = false;

      if (!fx.impact[i] && age >= P.delai &&
          age < P.delai + P.actif) {
        fx.impact[i] = true;
        if (i === 1) {
          choc(fx, 3.6, 0.13);
          bouffee(fx, i, x - P.l / 2 + 3, -3, 7);
          bouffee(fx, i, x + P.l / 2 - 3, -3, 7);
        } else if (i === 0) {
          eclats(fx, i, x, -6, 7, ACIER, false);
          choc(fx, 1.5, 0.08);
        } else {
          eclats(fx, i, x + P.l / 2 - 13, -30, 10, OR, false);
        }
      }
    }

    const F = p.defs[2];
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
      const rapide = p.heros.type === 'fonceur';
      fx.poussiere = fx.reduit ? 0.19 : rapide ? 0.055 : 0.105;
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
      if (q.i < 0 ? q.y > 1.04 : q.y > 7 && q.vy > 0) {
        q.vie = 0;
      }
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

  // Le bouton HTML occupe une découpe fixe, même pendant une secousse.
  function horsBoutons(c, g, W, H) {
    c.beginPath();
    c.rect(0, g.haut, W, H - g.haut);
    for (let i = 0; i < 3; i++) {
      c.rect(6, g.haut + i * g.h + 6, 52, 52);
    }
    c.clip('evenodd');
  }

  // Décor. Les premières nuits conservent les pierres du donjon initial.
  const AMBIANCES = [
    {
      fond: FOND, mur: [ '#153f42', MUR, '#11383c' ],
      joint: JOINT, reflet: '#1c484b',
      dalle: ['#24595b', '#205053'], bord: '#548b87',
      flamme: CORAIL, coeur: OR, halo: '#ffae45',
      tissu: '#225c59', ourlet: '#43877a'
    },
    {
      fond: '#102d33', mur: ['#1b424c', '#193c46', '#143640'],
      joint: '#10313b', reflet: '#28515a',
      dalle: ['#285866', '#234d59'], bord: '#60949c',
      flamme: '#27b8c5', coeur: '#8ff4dc', halo: '#55e6df',
      tissu: '#176a70', ourlet: '#74c5b6'
    },
    {
      fond: '#152c2b', mur: ['#29453e', '#233e39', '#1d3734'],
      joint: '#142f2d', reflet: '#38534a',
      dalle: ['#36574b', '#2c4b43'], bord: '#769786',
      flamme: '#f16a30', coeur: '#ffb840', halo: '#ff8736',
      tissu: '#843b2d', ourlet: '#d58c43'
    },
    {
      fond: '#0b292c', mur: ['#194348', '#153b40', '#103338'],
      joint: '#0d3034', reflet: '#30585a',
      dalle: ['#305959', '#234b4d'], bord: '#b99754',
      flamme: '#ff9b32', coeur: '#ffe894', halo: '#ffd257',
      tissu: '#a43825', ourlet: '#e5b54f'
    }
  ];

  function ambiance(nuit) {
    return nuit === 10 ? 3 : nuit >= 7 ? 2 : nuit >= 4 ? 1 : 0;
  }

  function flammeTorche(c, x, y, t, A) {
    const a = SIN(t * 9 + x);
    const b = SIN(t * 15 + y);

    c.save();
    c.translate(x, y);
    c.globalAlpha = 0.07 + a * 0.012;
    rond(c, 0, -7, 37, A.halo);
    c.globalAlpha = 0.12;
    rond(c, 0, -7, 23, A.halo);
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
    forme(c, A.flamme, ENCRE, 1.5);

    c.beginPath();
    c.moveTo(-3, 0);
    c.quadraticCurveTo(-6, -6, 1 + a * 2, -13);
    c.quadraticCurveTo(6, -5, 3, 0);
    forme(c, A.coeur);
    ovale(c, 0, -2, 2, 3, BLANC);

    for (let k = 0; k < 2; k++) {
      const u = (t * 0.7 + k * 0.51 + x * 0.03) % 1;
      c.globalAlpha = 1 - u;
      rond(c, SIN(t * 3 + k) * 5, -17 - 17 * u,
        1.4 - u, A.coeur);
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

  function dalle(c, x, y, w, h, k, A) {
    boite(c, x + 1, y + 1, w - 2, h - 2, 3,
      A.dalle[k % 3 === 0 ? 0 : 1], ENCRE, 1.5);
    ligne(c, x + 4, y + 2.5, x + w - 4, y + 2.5,
      A.bord, 1.5);
    if (k % 4 === 1) {
      ligne(c, x + 12, y + 4, x + 16, y + 8, A.joint, 1.4);
      ligne(c, x + 16, y + 8, x + 13, y + 12, A.joint, 1.4);
    }
  }

  function banniere(c, x, y, h, A, rang, t) {
    const w = rang === 3 ? 17 : 12;
    const vent = SIN(t * 2 + x) * 1.3;
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.moveTo(-w, 0);
    c.lineTo(w, 0);
    c.lineTo(w + vent, h - 8);
    c.lineTo(vent, h);
    c.lineTo(-w + vent, h - 8);
    c.closePath();
    forme(c, A.tissu, ENCRE, 2);
    ligne(c, -w + 3, 3, -w + 3 + vent, h - 10, A.ourlet, 1.5);
    ligne(c, w - 3, 3, w - 3 + vent, h - 10, A.ourlet, 1.5);
    ligne(c, -w - 3, 1, w + 3, 1, A.ourlet, 3);
    rond(c, -w - 3, 1, 2.5, A.ourlet, ENCRE, 1);
    rond(c, w + 3, 1, 2.5, A.ourlet, ENCRE, 1);

    const yy = h * 0.44;
    if (rang === 3) {
      c.beginPath();
      c.moveTo(-8, yy - 5);
      c.lineTo(-4, yy);
      c.lineTo(0, yy - 8);
      c.lineTo(4, yy);
      c.lineTo(8, yy - 5);
      c.lineTo(6, yy + 5);
      c.lineTo(-6, yy + 5);
      c.closePath();
      forme(c, A.ourlet, ENCRE, 1);
      rond(c, 0, yy + 2, 1.5, A.tissu);
      etoile(c, 0, yy + 13, 3.5, A.ourlet);
    } else if (rang === 2) {
      triangle(c, -6, yy + 5, 0, yy - 7, 6, yy + 5, A.ourlet);
      triangle(c, -3, yy + 5, 0, yy - 1, 3, yy + 5, A.tissu);
    } else {
      etoile(c, 0, yy, 7, A.ourlet, PI / 4);
      rond(c, 0, yy, 2, A.tissu);
    }
    c.restore();
  }

  function assise(c, i, sol, A) {
    rect(c, 0, sol, 360, 18, ENCRE);
    for (let j = 0; j < 9; j++) {
      dalle(c, j * 40, sol, 40, 17, j + i, A);
    }
    rect(c, 0, sol, 360, 2, A.bord);
    rect(c, 0, sol + 16, 360, 2, '#071f22');
  }

  function decor(c, i, haut, sol, t, rang) {
    const A = AMBIANCES[rang];
    const hauteur = sol - haut;
    rect(c, 0, haut, 360, hauteur + 18, A.fond);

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
          A.mur[n < 3 ? 0 : n < 7 ? 1 : 2]);
        if (n === 1 || n === 6) {
          ligne(c, x + 8, y + 3, x + 26, y + 3, A.reflet, 1);
        }
        if (n === 4) {
          ligne(c, x + 39, y + 1, x + 35, y + 8, A.joint, 1.5);
          ligne(c, x + 35, y + 8, x + 42, y + 13, A.joint, 1.5);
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
        boite(c, x + 1, y, 22, 31, 3, A.dalle[1], ENCRE, 1);
        ligne(c, x + 4, y + 3, x + 17, y + 3, A.reflet, 1.5);
        if (rang === 3) {
          rect(c, x + 1, y + 28, 22, 2, '#98723c');
          rond(c, x + 12, y + 14, 3, '#735d36', ENCRE, 1);
        }
      }
      boite(c, x - 3, sol - 15, 30, 16, 2, A.dalle[0], ENCRE, 2);
    }

    rect(c, 0, haut, 360, 5, '#0b282b');
    rect(c, 0, haut + 5, 360, 2, rang === 3 ? '#a98141' : A.reflet);
    rect(c, 0, sol - 8, 360, 8, '#102f32');

    if (rang > 0) {
      const h = MIN(rang === 3 ? 69 : 51, hauteur * 0.48);
      banniere(c, 100, haut + 7, h, A, rang, t);
      if (rang >= 2) banniere(c, 303, haut + 7, h, A, rang, t + 1);
    }

    if (rang === 3) {
      for (let j = 0; j < 8; j++) {
        const x = 26 + j * 44;
        triangle(c, x - 5, haut + 7, x + 5, haut + 7,
          x, haut + 13, '#b48b46', ENCRE, 1);
      }
      for (let j = 0; j < 4; j++) {
        const x = 77 + j * 69;
        const y = haut + 23 + ((j * 37 + i * 19) % 38);
        const r = MAX(0, SIN(t * 2.4 + j * 3 + i)) * 2.6;
        if (r > 0.3) etoile(c, x, y, r, '#d6b66b');
      }
    }

    flammeTorche(c, 48, sol - MIN(67, hauteur * 0.48), t + i, A);
    if (i !== 2) {
      flammeTorche(c, 312, sol - MIN(69, hauteur * 0.49), t + i + 3, A);
    }

    for (let j = 0; j < 5; j++) {
      const x = 26 + ((j * 79 + i * 29) % 306);
      ovale(c, x, sol - 2, 3 + j % 3, 2 + j % 2, A.dalle[0]);
    }

    const mx = i === 1 ? 301 : 66;
    ligne(c, mx, sol - 2, mx, sol - 8, '#679e8d', 2);
    ovale(c, mx, sol - 8, 5, 3, '#38867c', ENCRE, 1);
    rond(c, mx - 1, sol - 9, 1, '#81b8a2');
    c.restore();

    assise(c, i, sol, A);

    const d = i % 2 ? -1 : 1;
    const sortie = d === 1 ? 342 : 18;
    if (i < 2 && (sortie > 58 || sol - 34 > haut + 58)) {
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
    if (age < P.delai) return 1;
    if (age < P.delai + P.actif) return 2;
    if (age < P.recharge) return 3;
    return 0;
  }

  function progression(P, age) {
    return borne((age - P.delai - P.actif) /
      MAX(0.001, P.recharge - P.delai - P.actif));
  }

  function oeilJoyeux(c, x, y, r, couleur = ENCRE) {
    c.beginPath();
    c.moveTo(x - r, y + 1);
    c.quadraticCurveTo(x, y - r * 1.5, x + r, y + 1);
    forme(c, null, couleur, 2.5);
  }

  function temoin(c, x, y, n, etat, recharge, t, content) {
    c.save();
    c.translate(x, y);

    boite(c, -31, -8, 62, 16, 8, '#092629', '#376769', 1.5);

    if (content) {
      oeilJoyeux(c, -20, 1, 5, OR);
    } else {
      c.beginPath();
      c.moveTo(-26, 0);
      c.quadraticCurveTo(-20, -8, -14, 0);
      c.quadraticCurveTo(-20, 8, -26, 0);
      forme(c, n ? BLANC : '#63918c');
      rond(c, -20, 0, 2.4, ENCRE);
    }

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
      forme(c, null, VERT, 1.6);
    }
    c.restore();
  }

  function marquage(c, gauche, droite, sol, etat, age, P, t) {
    const largeur = droite - gauche;
    const couleur = etat === 0 ? '#d9ac51'
      : etat === 1 ? OR
      : etat === 2 ? CORAIL : '#527475';

    c.save();
    // Les bords restent fixes, y compris pendant une feinte.
    decoupe(c, gauche, sol - 46, largeur, 63);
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
      const q = progression(P, age);
      rect(c, gauche + 3, sol + 9, largeur - 6, 3, '#27484a');
      rect(c, gauche + 3, sol + 9, (largeur - 6) * q, 3, VERT);
    } else {
      for (let x = gauche + 6; x < droite - 4; x += 10) {
        ligne(c, x, sol + 10, x + 3, sol + 6, couleur, 2);
      }
    }
    c.restore();
  }

  function pics(c, P, age, sol, t, vibration, content) {
    const etat = phase(P, age);
    const gauche = position(0, P.x) - P.l / 2;
    const nombre = MAX(3, Math.round(P.l / 13));
    const pas = P.l / nombre;
    let hauteur = 4;

    if (etat === 1) {
      hauteur = 4 + 8 * doux(age / P.delai);
    } else if (etat === 2) {
      hauteur = 38 + 2 * SIN((age - P.delai) * 38);
    } else if (etat === 3) {
      const retour = MIN(0.13, MAX(0.001, P.recharge - P.delai - P.actif));
      hauteur = 4 + 34 * (1 - doux((age - P.delai - P.actif) / retour));
    } else {
      hauteur = 4 + SIN(t * 3) * 0.5;
    }

    c.save();
    decoupe(c, gauche, sol - 46, P.l, 53);

    for (let j = 0; j < nombre; j++) {
      const x = gauche + pas * (j + 0.5);
      ovale(c, x, sol + 1, pas * 0.48, 3.8, NOIR, '#467475', 1.5);
      const h = hauteur + (etat === 2 ? (j % 2) * 3 : 0);
      const y = sol - h;
      const xx = x + vibration * (j % 2 ? 1 : -1);
      triangle(c, x - pas * 0.44, sol + 3, xx, y,
        x + pas * 0.44, sol + 3,
        etat === 3 ? '#638a8c' : ACIER, ENCRE, 1.8);
      triangle(c, x - pas * 0.28, sol, xx, y + 3, x, sol,
        etat === 2 ? BLANC : '#d9eddb');
      if (etat === 1) rond(c, xx, y, 1.8, OR);
    }

    if (content) {
      const x = position(0, P.x);
      boite(c, x - 19, sol - 20, 38, 21, 9, '#477b78', ENCRE, 2);
      oeilJoyeux(c, x - 8, sol - 12, 4, BLANC);
      oeilJoyeux(c, x + 8, sol - 12, 4, BLANC);
      c.beginPath();
      c.moveTo(x - 5, sol - 7);
      c.quadraticCurveTo(x, sol - 1, x + 5, sol - 7);
      forme(c, null, ENCRE, 2);
    }
    c.restore();
  }

  function presse(c, P, age, haut, sol, t, vibration, content) {
    const etat = phase(P, age);
    const x = position(1, P.x);
    const l = P.l;
    const gauche = x - l / 2;
    const repos = MIN(haut + 66, sol - 10);
    let bas = repos;

    if (etat === 1) {
      const u = age / P.delai;
      bas = repos - 5 * SIN(PI * u) +
        (sol - repos - 8) * doux((u - 0.48) / 0.52);
    } else if (etat === 2) {
      bas = sol;
    } else if (etat === 3) {
      const retour = MIN(0.27, MAX(0.001, P.recharge - P.delai - P.actif));
      bas = sol + (repos - sol) *
        doux((age - P.delai - P.actif) / retour);
    }

    bas += vibration;
    const y = bas - 36;

    c.save();
    decoupe(c, gauche, haut, l, sol - haut + 1);

    boite(c, gauche + 4, haut - 4, l - 8, 15, 3, CLAIR, ENCRE, 2);
    for (let j = -1; j <= 1; j += 2) {
      const xx = x + j * l * 0.31;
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
    boite(c, gauche + 1, bas - 9, l - 2, 8, 2, '#34595e', ENCRE, 2);

    for (let xx = gauche + 4; xx < gauche + l - 7; xx += 11) {
      ligne(c, xx, bas - 3, xx + 4, bas - 7,
        etat === 3 ? '#65817c' : OR, 3);
    }

    vis(c, gauche + 8, y + 12, 2.3);
    vis(c, gauche + l - 8, y + 12, 2.3);

    const yeux = etat === 2 ? CORAIL : etat === 1 ? OR : BLANC;
    for (let j = -1; j <= 1; j += 2) {
      const xx = x + j * 12;
      if (content) {
        oeilJoyeux(c, xx, y + 14, 6);
        ovale(c, xx + j * 4, y + 19, 3, 1.5, CORAIL);
      } else {
        ovale(c, xx, y + 13, 7, 6, yeux, ENCRE, 1.7);
        rond(c, xx - j * 1.5, y + 14, 2.6, NOIR);
        ligne(c, xx - j * 7, y + 10,
          xx + j * 7, y + 5, ENCRE, 3.5);
      }
    }

    c.beginPath();
    c.moveTo(x - 9, y + (content ? 19 : 23));
    c.quadraticCurveTo(x, y + (content ? 30 : etat === 2 ? 13 : 17),
      x + 9, y + (content ? 19 : 23));
    forme(c, null, ENCRE, 2.5);

    if (etat === 1) {
      rond(c, gauche + 8, y + 21, 2 + SIN(t * 28) * 0.4, CORAIL);
      rond(c, gauche + l - 8, y + 21, 2, CORAIL);
    }
    c.restore();
  }

  function gargouille(c, P, age, haut, sol, t, vibration, content) {
    const etat = phase(P, age);
    const droite = position(2, P.x) + P.l / 2;
    const x = droite + 20;
    const y = sol - MIN(67, (sol - haut) * 0.49);
    const gonfle = etat === 1 ? doux(age / P.delai) : 0;

    c.save();
    c.translate(x, y);
    boite(c, 8, -16, 23, 39, 5, '#245458', ENCRE, 2.5);
    boite(c, 4, 16, 32, 8, 3, '#457577', ENCRE, 2);
    vis(c, 24, -8);
    vis(c, 24, 10);

    c.translate(vibration, -vibration * 0.5);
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
    if (content) {
      oeilJoyeux(c, -10, -7, 6);
      ovale(c, 1, -3, 4, 2, '#f28c66');
    } else {
      ovale(c, -10, -8, 7, 6,
        etat === 1 || etat === 2 ? OR : BLANC, ENCRE, 1.8);
      rond(c, -12, -6, 2.6, ENCRE);
      ligne(c, -18, -14, -3, -10, ENCRE, 3);
    }

    boite(c, -25, -3, 22, 14, 6, '#77a29a', ENCRE, 2);
    rond(c, -20, 1, 1.5, ENCRE);
    rond(c, -14, 0, 1.5, ENCRE);

    const ouverture = etat === 2 ? 9 : 3 + gonfle * 5;
    ovale(c, -20, 10, 9, content ? 5 : ouverture, NOIR, ENCRE, 2);
    if (content) {
      ovale(c, -20, 12, 5, 2.5, CORAIL);
    } else if (etat === 1 || etat === 2) {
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
    // La flamme de contact est découpée aux bornes exactes du moteur.
    decoupe(c, gauche, MIN(bouche - 14, sol - 46),
      P.l, MAX(sol - bouche + 14, 46));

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

    const nombre = MAX(4, Math.ceil(P.l / 12.5));
    const pas = P.l / nombre;
    for (let j = 0; j < nombre; j++) {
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

  function grincement(c, x, y, reste, t, reduit) {
    const u = 1 - reste / 0.42;
    c.save();
    c.translate(x, y - (reduit ? 0 : u * 5));
    c.rotate(reduit ? 0 : -0.1 + SIN(t * 39) * 0.035);
    c.globalAlpha = MIN(1, reste * 10);
    boite(c, -21, -9, 42, 18, 7, '#17383a', '#8fae9f', 1.3);
    c.font = '700 13px Fredoka, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#d4e4cb';
    c.fillText('crac', 0, 0, 34);
    for (let d = -1; d <= 1; d += 2) {
      ligne(c, d * 25, -6, d * 28, -2, '#a2b9ae', 1.5);
      ligne(c, d * 28, -2, d * 25, 2, '#a2b9ae', 1.5);
      ligne(c, d * 25, 2, d * 28, 6, '#a2b9ae', 1.5);
    }
    c.restore();
  }

  function dessinerPiege(c, fx, p, i, haut, sol, t) {
    const P = p.defs[i];
    const age = p.pieges[i];
    const etat = phase(P, age);
    const x = position(i, P.x);
    const gauche = x - P.l / 2;
    const droite = x + P.l / 2;
    const content = p.etat === 'gagne';
    const reste = fx.grince[i];
    const vibration = reste > 0 && !fx.reduit && etat !== 1 && etat !== 2
      ? SIN(t * 99) * 1.6 * borne(reste / 0.12) : 0;

    marquage(c, gauche, droite, sol, etat, age, P, t);

    if (i === 0) pics(c, P, age, sol, t, vibration, content);
    if (i === 1) presse(c, P, age, haut, sol, t, vibration, content);
    if (i === 2) {
      const bouche = gargouille(c, P, age, haut, sol, t, vibration, content);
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
      rect(c, gauche, sol + 14, P.l, 2, BLANC);
      c.restore();
    }

    temoin(c, x, haut + 17, niveau(p, i), etat,
      progression(P, age), t, content);

    if (reste > 0) {
      const yy = i === 1 ? MIN(sol - 15, haut + 81)
        : i === 2 ? sol - MIN(74, (sol - haut) * 0.55) : sol - 29;
      grincement(c, i === 2 ? droite - 26 : x,
        MAX(haut + 39, yy), reste, t, fx.reduit);
    }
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

  function placeVide(c, x, y, s) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    ovale(c, 0, 0, 11, 2.5, '#142b2b');
    boite(c, -10, -18, 20, 17, 4, '#153437', '#54766a', 1.3);
    ligne(c, -9, -9, 9, -9, '#54766a', 1.1);
    boite(c, -2.7, -11, 5.4, 5, 1, '#294b46', '#54766a', 1);
    ligne(c, -5, -15, 5, -4, '#8b7660', 1.6);
    ligne(c, 5, -15, -5, -4, '#8b7660', 1.6);
    c.restore();
  }

  function tresor(c, p, sol, t) {
    const s = p.orMax === 4 ? 0.82 : 1;
    const debut = placeCoffre(p, 0) - 15 * s;
    boite(c, debut, sol - 5, 352 - debut, 7, 3, '#6d4930', ENCRE, 2);
    ligne(c, debut + 3, sol - 5, 349, sol - 5, OR_F, 2);

    for (let j = 0; j < p.orMax; j++) {
      const x = placeCoffre(p, j);
      if (j < p.or) coffre(c, x, sol - 5, s, t + j);
      else placeVide(c, x, sol - 5, s);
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
      forme(c, null, sombre ? NOIR : OR, 2.1);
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
      forme(c, null, mouillee ? EAU : CORAIL, 3);

      if (mouillee) {
        ovale(c, -19, -7 + onde, 1.7, 2.8, EAU);
        ovale(c, -13, -9, 1.2, 2, EAU);
      }
    }
  }

  function casque(c, renforce, sombre, onde) {
    const metal = sombre ? NOIR : renforce ? '#8bb6bc' : ACIER;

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
      forme(c, null, BLANC, 2);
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
        forme(c, null, ENCRE, 2);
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

    if (!surpris) ovale(c, -6, -20, 2.7, 1.3, '#f29370');
  }

  function corpsNaif(c, renforce, sombre, onde, doute, ravi, cligne, surpris, t) {
    boite(c, -10, -24, 21, 15, 6,
      sombre ? NOIR : '#45858c', ENCRE, 2);
    boite(c, -10, -15, 21, 5, 2,
      sombre ? NOIR : '#774529', ENCRE, 1.5);
    boite(c, -2, -15, 6, 5, 1,
      sombre ? NOIR : OR, ENCRE, 1);

    if (!sombre) ligne(c, -6, -20, -2, -20, '#a4d5ca', 2);

    rond(c, 0, -26, 14, sombre ? NOIR : PEAU, ENCRE, 2.3);
    ovale(c, 12, -22, 3.6, 3, sombre ? NOIR : PEAU, ENCRE, 1.3);
    casque(c, renforce, sombre, onde * 0.55);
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

  function trouillard(c, renforce, sombre, ravi, cligne, surpris, t, reduit) {
    const tremble = reduit ? 0 : SIN(t * 35);
    const metal = sombre ? NOIR : '#76b4aa';

    boite(c, -6, -26, 12, 16, 4,
      sombre ? NOIR : '#68b88b', ENCRE, 2);
    boite(c, -6, -15, 13, 4, 1.5,
      sombre ? NOIR : '#725034', ENCRE, 1.5);

    c.save();
    c.translate(tremble * 0.6, 0);
    ovale(c, 0, -27, 11, 13, sombre ? NOIR : PEAU, ENCRE, 2);
    c.save();
    c.translate(-1, -1);
    c.scale(0.91, 1);
    visage(c, !ravi && !sombre, ravi, sombre, cligne, surpris, t);
    c.restore();

    // Le casque glisse jusque sur les yeux.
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
      if (renforce) {
        boite(c, -4, -22, 7, 18, 2, OR, ENCRE, 1.6);
        boite(c, -20, -6, 40, 5, 2, OR, ENCRE, 1.5);
      }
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

  function fonceur(c, renforce, sombre, ravi, cligne, surpris, t, onde) {
    boite(c, -9, -25, 18, 16, 5,
      sombre ? NOIR : '#df492b', ENCRE, 2);
    boite(c, -9, -15, 19, 5, 2,
      sombre ? NOIR : '#663824', ENCRE, 1.5);
    if (!sombre) {
      triangle(c, -5, -24, 4, -24, -3, -16, OR);
      triangle(c, -3, -19, 4, -19, 0, -13, OR);
    }

    c.save();
    c.translate(3, -1);
    rond(c, 0, -27, 13, sombre ? NOIR : PEAU, ENCRE, 2.2);
    ovale(c, 12, -23, 3.5, 3, sombre ? NOIR : PEAU, ENCRE, 1.3);

    const cheveux = sombre ? NOIR : '#71371e';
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
    forme(c, cheveux, ENCRE, 2);

    const tissu = sombre ? NOIR : '#ff3925';
    triangle(c, -11, -34, -34, -39 + onde, -23, -32 + onde,
      tissu, ENCRE, 1.5);
    triangle(c, -11, -33, -30, -30 - onde, -24, -25 - onde,
      tissu, ENCRE, 1.5);
    boite(c, -14, -37, 28, 7, 3, tissu, ENCRE, 1.8);
    rond(c, -13, -33, 4, tissu, ENCRE, 1.5);

    if (renforce && !sombre) {
      boite(c, -5, -38, 13, 8, 2, ACIER, ENCRE, 1.4);
      vis(c, -2, -34, 1.2);
      vis(c, 5, -34, 1.2);
    }

    if (surpris || ravi || sombre) {
      visage(c, false, ravi, sombre, cligne, surpris, t);
    } else {
      for (let j = 0; j < 2; j++) {
        const x = j ? 8 : -1;
        ovale(c, x, -25, 4.7, j ? 5.4 : 6.1, BLANC, ENCRE, 1.4);
        rond(c, x + 1.6, -25 + SIN(t * 25 + j) * 0.65, 1.4, NOIR);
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

  function bosse(c, x, y, dore, s = 1) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    ovale(c, 0, 0, 5, 3.5, dore ? '#995420' : '#42636d');
    c.beginPath();
    c.moveTo(-5, 0);
    c.quadraticCurveTo(-1, 5, 5, 1);
    forme(c, null, dore ? '#ffeb91' : '#d9eeee', 1.5);
    ligne(c, -3, -3, 0, 0, ENCRE, 1.4);
    ligne(c, 0, 0, -1, 2, ENCRE, 1.4);
    ligne(c, 0, 0, 4, -2, ENCRE, 1.4);
    c.restore();
  }

  function costaud(c, renforce, sombre, ravi, cligne, surpris, t, pertes) {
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
      ligne(c, 0, -26, 0, -17, '#668b9a', 1.5);
      triangle(c, -5, -24, 5, -24, 0, -18, '#638b9c', ENCRE, 1);
      if (pertes > 0) {
        bosse(c, -16, -26, false, 1.15);
        bosse(c, 6, -20, false, 0.85);
      }
    }

    // Une toute petite tête coincée entre les épaulières.
    c.save();
    c.translate(1, -15);
    c.scale(0.72, 0.72);
    rond(c, 0, -26, 14, sombre ? NOIR : PEAU, ENCRE, 2.4);
    boite(c, -14, -43, 28, 14, 7, ombre, ENCRE, 2.4);
    boite(c, -15, -34, 31, 6, 2.5, acier, ENCRE, 2);
    if (renforce && !sombre) {
      boite(c, -4, -45, 8, 15, 2, OR, ENCRE, 1.8);
      boite(c, -16, -35, 33, 5, 2, OR, ENCRE, 1.5);
    }
    visage(c, false, ravi, sombre, cligne, surpris, t);
    if (!sombre && !surpris) {
      ligne(c, -6, -30, 1, -28, ENCRE, 2.4);
      ligne(c, 6, -28, 12, -30, ENCRE, 2.4);
    }
    c.restore();
  }

  function capeRoyale(c, onde, mouillee, sombre) {
    c.beginPath();
    c.moveTo(-5, -32);
    c.quadraticCurveTo(-21, -30, -27, -21 + onde);
    c.quadraticCurveTo(-23, -12, -31, -5 + onde);
    c.quadraticCurveTo(-21, -2 + onde, -17, -6);
    c.quadraticCurveTo(-10, -2, -5, -8);
    c.lineTo(3, -27);
    c.closePath();
    forme(c, sombre ? NOIR : mouillee ? '#197e9a' : '#ad281f', ENCRE, 2.3);

    if (!sombre) {
      c.beginPath();
      c.moveTo(-26, -7 + onde);
      c.quadraticCurveTo(-18, -5, -16, -9);
      c.quadraticCurveTo(-10, -5, -6, -10);
      forme(c, null, mouillee ? EAU : OR, 2);
      ligne(c, -10, -27, -20, -15 + onde,
        mouillee ? EAU : '#ef5838', 2.8);
      if (mouillee) {
        ovale(c, -27, -3 + onde, 1.7, 2.8, EAU);
        ovale(c, -17, -5, 1.4, 2.2, EAU);
      }
    }
  }

  function chef(c, renforce, sombre, ravi, cligne, surpris, t, onde, pertes) {
    const dore = sombre ? NOIR : '#ffcb45';
    const ombre = sombre ? NOIR : '#c47c26';

    boite(c, -12, -31, 25, 22, 6, dore, ENCRE, 2.3);
    boite(c, -12, -16, 25, 6, 2, ombre, ENCRE, 1.6);
    boite(c, -3, -16, 7, 6, 1.5, dore, ENCRE, 1.2);

    for (let d = -1; d <= 1; d += 2) {
      const x = d * 12;
      boite(c, x - 6, -31, 13, 12, 5, dore, ENCRE, 2);
      if (!sombre) {
        ligne(c, x - 3, -28, x + 3, -28, '#fff0a0', 2);
        rond(c, x, -22, 1.5, OR_F);
      }
    }

    if (!sombre) {
      triangle(c, -6, -26, 6, -26, 0, -17, OR_F, ENCRE, 1.2);
      etoile(c, 0, -23, 4, BLANC);
      if (pertes >= 1) bosse(c, -12, -24, true);
      if (pertes >= 2) bosse(c, 7, -19, true, 0.9);
    }

    c.save();
    c.translate(0, -6);
    rond(c, 0, -26, 13, sombre ? NOIR : PEAU, ENCRE, 2.2);
    ovale(c, 12, -22, 3.8, 3, sombre ? NOIR : PEAU, ENCRE, 1.3);

    // Le grand plumet retombe en arrière comme une crinière.
    c.beginPath();
    c.moveTo(-2, -39);
    c.bezierCurveTo(0, -58, -22, -61 + onde, -27, -48 + onde);
    c.quadraticCurveTo(-28, -41 + onde, -22, -37 + onde);
    c.quadraticCurveTo(-23, -45 + onde, -16, -44 + onde);
    c.quadraticCurveTo(-11, -49, -6, -38);
    c.closePath();
    forme(c, sombre ? NOIR : '#e83d28', ENCRE, 2);

    if (!sombre) {
      c.beginPath();
      c.moveTo(-5, -45);
      c.quadraticCurveTo(-17, -57 + onde, -23, -46 + onde);
      forme(c, null, '#ff9a4e', 2.5);
    }

    c.beginPath();
    c.moveTo(-14, -30);
    c.quadraticCurveTo(-16, -46, 0, -46);
    c.quadraticCurveTo(12, -46, 14, -32);
    c.closePath();
    forme(c, dore, ENCRE, 2.3);
    boite(c, -15, -35, 31, 6, 2.5, ombre, ENCRE, 1.8);
    boite(c, -14, -30, 5, 11, 2, dore, ENCRE, 1.6);
    boite(c, -5, -48, 8, 17, 2, dore, ENCRE, 1.6);

    if (!sombre) {
      ligne(c, -10, -38, -7, -41, BLANC, 2);
      ligne(c, -2, -45, -2, -38, '#fff1a0', 1.8);
      rond(c, -1, -33, 3, CORAIL, ENCRE, 1.2);
      if (renforce) {
        boite(c, -16, -36, 33, 5, 2, ACIER, ENCRE, 1.6);
        vis(c, -10, -33.5, 1.4);
        vis(c, 10, -33.5, 1.4);
      }
      if (pertes >= 2) bosse(c, 7, -39, true, 0.72);
    }

    visage(c, false, ravi, sombre, cligne, surpris, t);

    if (!sombre && !surpris && !ravi) {
      ligne(c, -5, -28, 2, -27, ENCRE, 2);
      ligne(c, 5, -27, 11, -29, ENCRE, 2);
      c.beginPath();
      c.moveTo(4, -19);
      c.quadraticCurveTo(-3, -14, -7, -19);
      c.quadraticCurveTo(-4, -16, 3, -21);
      c.quadraticCurveTo(10, -17, 14, -20);
      c.quadraticCurveTo(11, -15, 4, -19);
      forme(c, '#754020', ENCRE, 1);
    }
    c.restore();
  }

  function protectionEau(c, t) {
    c.save();
    c.globalAlpha *= 0.26;
    ovale(c, 0, -23, 23, 27, EAU);
    c.restore();
    c.save();
    c.globalAlpha *= 0.95;
    c.beginPath();
    c.arc(0, -23, 23, PI * 0.94, PI * 1.89);
    forme(c, null, '#b5f9f4', 3);
    for (let j = 0; j < 5; j++) {
      const a = j * TAU / 5 + t * 5;
      ovale(c, COS(a) * 24, -23 + SIN(a) * 25, 1.8, 3, EAU);
    }
    c.restore();
  }

  function bonhomme(c, p, fx, t, course, doute, ravi,
                    sombre, surpris, esquive, porte) {
    const savoir = p.etat === 'mort' && fx.savoirMort
      ? fx.savoirMort : p.savoir;

    const ressort = FLOOR(savoir[0]) >= 2;
    const renforce = FLOOR(savoir[1]) >= 2;
    const mouillee = FLOOR(savoir[2]) >= 2;
    const type = p.heros.type;
    const peur = type === 'trouillard';
    const rapide = type === 'fonceur';
    const fort = type === 'costaud';
    const royal = type === 'chef';
    const pertes = p.heros.pvMax - p.heros.pv;
    const pas = t * (14 + MIN(5, p.morts * 0.2)) *
      (rapide ? 1.35 : fort ? 0.8 : 1);
    const onde = SIN(pas) * (course ? 2 : 0.6);
    const bal = SIN(pas) * course;
    const cligne = sombre
      ? (p.t > 0.18 && p.t < 0.28) || (p.t > 0.46 && p.t < 0.54)
      : !surpris && !doute && (t + 0.31) % 3.7 < 0.085;

    if (royal) {
      capeRoyale(c, onde, mouillee, sombre);
    } else if (type === 'naif' || mouillee) {
      cape(c, onde, mouillee, sombre);
    }

    if (!porte && !peur) {
      c.save();
      if (fort) c.translate(8, -1);
      if (royal) c.translate(3, -3);
      if (rapide) c.rotate(0.38);
      epee(c, pas, course, sombre);
      c.restore();
    }

    for (let j = -1; j <= 1; j += 2) {
      const ecart = fort ? 10 : peur ? 4 : 5;
      const x = j * ecart + bal * j * (rapide ? 7 : 4);
      const y = -MAX(0, j * COS(pas)) * (rapide ? 6 : 4) * course;
      const couleur = sombre ? NOIR : fort ? '#557b8b' : '#386468';

      if (peur) {
        const tremble = fx.reduit ? 0 : SIN(t * 38 + j) * 2.1;
        const genou = j * 4 + tremble + 1.5;
        ligne(c, j * 3, -16, genou, -9, couleur, 3);
        ligne(c, genou, -9, x, y - 5, couleur, 3);
        rond(c, genou, -9, 2, sombre ? NOIR : '#78ad93', ENCRE, 0.8);
      } else {
        ligne(c, j * (fort ? 9 : 4), -12, x, y - 5,
          couleur, fort ? 8 : 5);
      }

      botte(c, x, y, ressort, sombre,
        esquive && p.etage === 0 ? 1 : ABS(bal) * 0.3);
    }

    if (peur) {
      trouillard(c, renforce, sombre, ravi, cligne, surpris, t, fx.reduit);
    } else if (rapide) {
      fonceur(c, renforce, sombre, ravi, cligne, surpris, t, onde);
    } else if (fort) {
      costaud(c, renforce, sombre, ravi, cligne, surpris, t, pertes);
    } else if (royal) {
      chef(c, renforce, sombre, ravi, cligne, surpris, t, onde, pertes);
    } else {
      corpsNaif(c, renforce, sombre, onde, doute, ravi, cligne, surpris, t);
    }

    if (porte) {
      coffre(c, 13, -9, 0.88, t);
      rond(c, 5, -15, 4, PEAU, ENCRE, 1.8);
      rond(c, 22, -15, 4, PEAU, ENCRE, 1.8);
    } else if (peur) {
      bouclier(c, sombre, t, fx.reduit);
    } else {
      rond(c, fort ? 18 : royal ? 13 : 10, -15,
        fort ? 5 : 4, sombre ? NOIR : royal ? OR : fort ? ACIER : PEAU,
        ENCRE, 1.7);
    }

    if (mouillee && !sombre && esquive && p.etage === 2) {
      protectionEau(c, t);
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
    forme(c, null, ENCRE, 1.6);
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
      const altitude = MAX(0, MIN(79, sol - haut -
        (p.heros.type === 'chef' ? 73 : 60)));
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
          etoile(c, xx + COS(a) * 22, y + SIN(a) * 15, 3.5, OR, a);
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
    const depart = fx.departVol || placeCoffre(p, p.or);
    if (u < 0.24) return 370 + (depart - 370) * doux(u / 0.24);
    if (u < 0.50) return depart - 9 * SIN((u - 0.24) / 0.26 * PI);
    return depart + (399 - depart) * doux((u - 0.5) / 0.5);
  }

  function coeur(c, x, y, plein) {
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.moveTo(0, 4);
    c.bezierCurveTo(-8, -1, -4, -7, 0, -3);
    c.bezierCurveTo(4, -7, 8, -1, 0, 4);
    c.closePath();
    forme(c, plein ? '#ff5b43' : '#25484b',
      plein ? '#ffe4aa' : '#6a8a86', 1);
    if (plein) rond(c, -1.9, -1.7, 0.9, BLANC);
    c.restore();
  }

  function vies(c, p, x, y, haut) {
    const n = p.heros.pvMax;
    if (n <= 1 || x < -5 || x > 365) return;

    const w = n * 11 + 6;
    let xx = borne(x, w / 2 + 3, 357 - w / 2);
    const yy = MAX(haut + 9, y - (p.heros.type === 'chef' ? 73 : 55));

    if (yy - 8 < haut + 58 && yy + 8 > haut + 6) {
      xx = MAX(xx, 61 + w / 2);
    }

    boite(c, xx - w / 2, yy - 7, w, 14, 7, '#092629', '#547a77', 1.2);
    for (let j = 0; j < n; j++) {
      coeur(c, xx + (j - (n - 1) / 2) * 11, yy, j < p.heros.pv);
    }
  }

  function vitesse(c, x, y, d, t) {
    c.save();
    c.translate(x, y);
    c.scale(d, 1);
    for (let j = 0; j < 4; j++) {
      const u = (t * 5 + j * 0.27) % 1;
      const yy = -12 - j * 7;
      const xx = -13 - u * 18;
      c.globalAlpha = 0.65 * (1 - u);
      ligne(c, xx, yy, xx - 10 - j * 3, yy + 1,
        j % 2 ? OR : '#ff8760', j % 2 ? 1.4 : 2.3);
    }
    c.restore();
  }

  function heros(c, fx, p, g, t) {
    if (p.etat === 'fini' || p.etat === 'gagne') return;

    const i = p.etage;
    const sol = g.sol[i];
    const haut = g.haut + i * g.h;
    const vol = p.etat === 'vole';
    const type = p.heros.type;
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
    const touche = p.etat === 'marche' && p.esquive > 0 && fx.blessure;
    const esquive = p.etat === 'marche' && p.esquive > 0 && !touche;
    const course = (p.etat === 'marche' && !doute) || vol ? 1 : 0;
    const rythme = t * (14 + MIN(5, p.morts * 0.2)) *
      (type === 'fonceur' ? 1.35 : type === 'costaud' ? 0.8 : 1);

    if (vol) {
      x = positionVol(fx, p);
      d = p.t < 0.41 ? -1 : 1;
      y -= 3 * ABS(SIN(rythme));
      if (p.t > 0.4 && p.t < 0.85) {
        y -= 13 * SIN((p.t - 0.4) / 0.45 * PI);
      }
    } else if (p.etat === 'entre') {
      y -= 1.5 * SIN(t * 5);
    } else if (doute) {
      y -= SIN(t * 6) * 0.8;
      angle = -0.09 + 0.025 * SIN(t * 8);
      sx = 1.04;
      sy = 0.97;
    } else {
      const rebond = ABS(SIN(rythme));
      y -= rebond * (type === 'costaud' ? 1.8 : p.elan ? 4 : 2.7);
      sx = 1 + 0.045 * COS(rythme * 2);
      sy = 1 - 0.045 * COS(rythme * 2);
      angle = type === 'fonceur' ? 0.31
        : type === 'chef' ? -0.035
        : type === 'costaud' ? 0.035
        : p.elan ? 0.14 : 0.065;
    }

    if (esquive) {
      const P = p.defs[i];
      const duree = fx.dureeEsquive || P.delai + P.actif + 0.04;
      const u = borne(1 - p.esquive / duree);

      if (i === 0) {
        const montee = doux(u / 0.23);
        const descente = doux((1 - u) / 0.23);
        const saut = MIN(montee, descente);
        const marge = type === 'chef' ? 74 : 56;
        y = sol - MAX(0, MIN(57, sol - haut - marge)) * saut;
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

    if (touche) {
      const age = MAX(0, fx.dureeEsquive - p.esquive);
      const recul = 1 - doux(age / 0.28);
      angle -= recul * (fx.reduit ? 0.08 : 0.31);
      y -= recul * (fx.reduit ? 1 : 6);
      sx += recul * 0.08;
      sy -= recul * 0.09;
    }

    c.save();
    c.globalAlpha = 0.50;
    ovale(c, x, sol - 1,
      (type === 'costaud' ? 22 : 14) - MIN(6, (sol - y) * 0.1),
      3.3, NOIR);
    c.restore();

    if (type === 'fonceur' && course && !vol && !fx.reduit) {
      vitesse(c, x, y, d, t);
    }

    c.save();
    c.translate(x, y);
    c.scale(d, 1);

    if (touche && !fx.reduit) {
      c.globalAlpha = 0.56 + 0.44 * ABS(SIN(p.esquive * 21));
    }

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
      false, touche, esquive, vol && p.t >= 0.35);
    c.restore();

    if (touche) {
      const r = 3 + SIN(t * 15);
      for (let j = 0; j < 3; j++) {
        const a = t * 5 + j * TAU / 3;
        etoile(c, x + COS(a) * 23, y - 30 + SIN(a) * 14, r, OR, a);
      }
    }

    vies(c, p, x, y, haut);

    if (doute) {
      c.save();
      const xx = x - d * (type === 'costaud' ? 27 : 20);
      const yy = y - (type === 'chef' ? 56 : 49) + SIN(t * 5);
      c.translate(xx, yy);
      c.beginPath();
      c.moveTo(-4, -5);
      c.bezierCurveTo(-4, -12, 7, -11, 5, -5);
      c.quadraticCurveTo(4, -3, 0, -2);
      c.lineTo(0, 0);
      forme(c, null, OR, 3);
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
      const y = q.i < 0 ? g.haut + q.y * g.h * 3 : g.sol[q.i] + q.y;

      if (q.i >= 0 &&
          (y < g.haut + 1 + q.i * g.h || y > g.sol[q.i] + 8)) continue;

      if (q.type === 0) {
        c.globalAlpha = k * 0.46;
        rond(c, q.x, y, q.r * (1.6 - k), q.couleur);
      } else if (q.type === 1) {
        c.globalAlpha = MIN(1, k * 3);
        ligne(c, q.x, y,
          q.x - q.vx * 0.028,
          y - q.vy * 0.028,
          q.couleur, MAX(0.7, q.r * k));
      } else if (q.type === 2) {
        c.globalAlpha = MIN(1, k * 3);
        etoile(c, q.x, y, q.r * (0.7 + k), q.couleur, q.a);
      } else if (q.type === 3) {
        c.save();
        c.globalAlpha = MIN(1, k * 4);
        c.translate(q.x, y);
        c.rotate(q.a);
        const r = q.r;
        c.beginPath();
        c.moveTo(-r, -r * 0.5);
        c.lineTo(r * 0.5, -r);
        c.lineTo(r, r * 0.5);
        c.lineTo(-r * 0.4, r);
        c.closePath();
        forme(c, q.couleur, ENCRE, 1.2);
        ligne(c, -r * 0.6, -r * 0.3, r * 0.2, -r * 0.6, BLANC, 1);
        c.restore();
      } else {
        c.save();
        c.globalAlpha = MIN(1, k * 4);
        c.translate(q.x + SIN(q.a) * 5, y);
        c.rotate(q.a);
        const w = q.r * (0.4 + ABS(COS(q.a)));
        boite(c, -w * 0.5, -q.r, w, q.r * 2, 1, q.couleur);
        c.restore();
      }
    }
    c.restore();
  }

  // Les trois miniatures reprennent les formes et les couleurs des pièges.
  function iconePiege(c, i, x, y) {
    c.save();
    c.translate(x, y);
    rond(c, 0, 0, 15, '#10383a', '#ddaa46', 1.8);
    if (i === 0) {
      for (let j = -1; j <= 1; j++) {
        const xx = j * 6;
        triangle(c, xx - 3, 6, xx, j ? -6 : -10, xx + 3, 6,
          ACIER, ENCRE, 1);
      }
      boite(c, -10, 5, 20, 4, 1, CLAIR, ENCRE, 1);
    } else if (i === 1) {
      rect(c, -3, -11, 6, 7, CLAIR);
      boite(c, -10, -6, 20, 13, 3, '#89aaa9', ENCRE, 1.5);
      oeilJoyeux(c, -4, -1, 2);
      oeilJoyeux(c, 4, -1, 2);
      ligne(c, -8, 5, 8, 5, OR, 2);
    } else {
      c.beginPath();
      c.moveTo(-7, 5);
      c.quadraticCurveTo(-11, -1, -4, -7);
      c.lineTo(-3, -2);
      c.quadraticCurveTo(3, -5, 1, -12);
      c.quadraticCurveTo(13, -3, 7, 6);
      c.quadraticCurveTo(0, 12, -7, 5);
      forme(c, CORAIL, ENCRE, 1.3);
      ovale(c, 0, 3, 4.5, 5.5, OR);
      ovale(c, 0, 5, 2, 2.7, BLANC);
    }
    c.restore();
  }

  function celebration(c, fx, g, W) {
    if (fx.trio <= 0) return;
    const age = 1.32 - fx.trio;
    const entree = doux(age / 0.16);
    const sortie = doux(fx.trio / 0.19);
    const s = fx.reduit ? 1 :
      0.78 + 0.22 * entree + 0.075 * SIN(age * 20) * (1 - doux(age / 0.6));

    c.save();
    c.translate(W / 2, g.haut + g.h * 1.5);
    c.scale(s, s);
    c.globalAlpha = sortie * (fx.reduit ? 1 : entree);

    for (let j = 0; j < 12; j++) {
      const a = j * TAU / 12 + (fx.reduit ? 0 : age * 0.35);
      const x = COS(a) * 107;
      const y = SIN(a) * 54;
      etoile(c, x, y, 4 + 2 * SIN(j + age * 9),
        j % 2 ? BLANC : OR, a);
    }

    boite(c, -103, -38, 206, 82, 19, '#071e21');
    boite(c, -103, -42, 206, 82, 19, '#123d3e', OR, 3);
    boite(c, -98, -37, 196, 72, 15, null, '#54786a', 1.2);

    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '900 25px Fredoka, sans-serif';
    c.fillStyle = OR;
    c.fillText('TRIO !', 0, -24, 170);
    c.font = '700 15px Fredoka, sans-serif';
    c.fillStyle = BLANC;
    c.fillText('Ils paniquent', 0, -4, 175);

    for (let j = 0; j < 3; j++) {
      iconePiege(c, j, (j - 1) * 40, 19);
    }

    etoile(c, -76, -20, 7, OR, age);
    etoile(c, 76, -20, 7, OR, -age);
    c.restore();
  }

  // Le texte se replie dans les marges du piège.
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
    if (fx.trio > 0 && b.i === 1) return;

    const i = b.i;
    const P = p.defs[i];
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

    // À gauche, la bulle commence toujours après le bouton et son contour.
    const dispoG = FLOOR(gauche - 70);
    const dispoD = FLOOR(W - droite - 15);
    let aGauche = xHeros >= centre;
    if (xHeros < gauche - 4) aGauche = false;
    if (xHeros > droite + 4) aGauche = true;
    if (dispoG < 72) aGauche = false;
    if (dispoD < 72 && dispoG > dispoD) aGauche = true;

    c.save();
    c.font = POLICE;
    c.textAlign = 'center';
    c.textBaseline = 'middle';

    let limite = aGauche ? dispoG : dispoD;
    if (limite < 43) {
      c.restore();
      return;
    }

    lignesBulle(c, b, limite);

    // Sur les étages bas, privilégier la marge qui donne le moins de lignes.
    if (b.lignes.length > 3) {
      const autre = aGauche ? dispoD : dispoG;
      if (autre > limite) {
        aGauche = !aGauche;
        limite = autre;
        lignesBulle(c, b, limite);
      }
    }

    const w = b.largeur;
    const interligne = MIN(16, MAX(12, (sol - haut - 30) / b.lignes.length));
    const h = b.lignes.length * interligne + 12;
    const x = aGauche ? gauche - 8 - w : droite + 8;
    const y = MAX(haut + 3,
      MIN(haut + 10, H - h - 12, sol - h - 12));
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
        y + 6 + (j + 0.5) * interligne,
        w - 14
      );
    }
    c.restore();
  }

  function dessiner(ctx, fx, p, W, H, t) {
    const c = ctx;
    const g = geometrie(H);
    const temps = fx.temps;
    const rang = ambiance(p.nuit);
    const A = AMBIANCES[rang];

    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';

    rect(c, 0, 0, W, H, A.fond);

    c.save();
    decoupe(c, 0, 64, W, H - 64);

    // Seul le décor tremble. Les coordonnées de jeu restent exactes.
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
      decor(c, i, haut, sol, temps, rang);
      c.restore();

      if (dx || dy) assise(c, i, sol, A);

      if (i === 2) tresor(c, p, sol, temps);
      dessinerPiege(c, fx, p, i, haut, sol, temps);
    }

    c.save();
    horsBoutons(c, g, W, H);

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
    celebration(c, fx, g, W);

    c.restore();
    c.restore();
    c.restore();
  }

  return { creer, evenement, avancer, dessiner, geometrie };
})();

globalThis.Dessin = { creer, evenement, avancer, dessiner, geometrie };
