(function (racine) {
  'use strict';

  const PI = Math.PI;
  const TAU = PI * 2;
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
  const GLU = '#9bea42';
  const GLU_F = '#398c49';
  const POLICE = '600 14px Fredoka, sans-serif';
  const FESTIF = [OR, BLANC, CORAIL, EAU, VERT, '#ff9c45'];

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
    return P.t < P.recharge ? 3 : 0;
  }

  function placeCoffre(p, j) {
    return p.orMax === 4 ? 276 + j * 21 : 283 + j * 26;
  }

  const PHRASES = {
    naif: {
      arrive: ['À moi le magot !', 'Même pas peur !', 'Je connais le chemin !'],
      retour: ['Cette fois, promis !', 'J’ai un plan !', 'J’ai pris des notes.'],
      etage: ['Facile !', 'Toujours entier !', 'Ça descend !'],
      vole: ['Pour ma tirelire !', 'Merci pour l’or !'],
      fini: ['Je ferme en sortant !', 'Donjon vidé !'],
      tombe: ['Un raccourci !', 'Où est le sol ?'],
      colle: ['Mes bottes !', 'Ça fait floc !'],
      atterrit: ['J’ai vu des étoiles !', 'Je suis arrivé ?'],
      doute: {
        pics: ['Ça pique, ici ?', 'Drôle de carrelage…'],
        presse: ['Le plafond bouge ?', 'Il me regarde…'],
        feu: ['Ça sent le grillé.', 'Il a mauvaise haleine.'],
        trappe: ['Ça sonne creux…'],
        colle: ['C’est de la menthe ?']
      },
      esquive: {
        pics: ['Boïïïng !', 'Merci les ressorts !'],
        presse: ['Même pas une bosse !', 'Casque breveté !'],
        feu: ['Bien au frais !', 'Douche gratuite !'],
        trappe: ['Je vole !', 'Hop là !'],
        boulet: ['Saute-mouton !']
      },
      mort: {
        pics: ['Aïe, mes fesses !', 'Je décolle !'],
        presse: ['Quelle pression !', 'Format de poche !'],
        feu: ['Un peu trop cuit.', 'Mes sourcils !'],
        boulet: ['Je suis une galette !']
      }
    },
    trouillard: {
      arrive: ['Maman est au courant ?', 'Il fait noir, ici…'],
      retour: ['J’ai pris une bouée.', 'On peut rentrer ?'],
      etage: ['Je respire encore !', 'C’était le dernier ?'],
      vole: ['Je le rends demain !', 'Pardon pour le coffre !'],
      fini: ['Je peux rentrer, là ?', 'Enfin dehors !'],
      tombe: ['MAMAAAAN !'],
      colle: ['Lâchez mes pieds !'],
      atterrit: ['Je suis vivant ?'],
      doute: {
        pics: ['Le sol a des dents !', 'Mes genoux protestent.'],
        presse: ['Il descend, là, non ?', 'Je vais ramper.'],
        feu: ['Ça tousse, là-bas…', 'J’ai peur du chaud.'],
        trappe: ['Je veux un pont !'],
        colle: ['Elle va me manger ?']
      },
      esquive: {
        pics: ['Au secours, je vole !'],
        presse: ['Je suis encore rond ?'],
        feu: ['Je préfère la pluie !'],
        trappe: ['Fermez le trou !'],
        boulet: ['Pas la grosse bille !']
      },
      mort: {
        pics: ['Je savais bien !', 'Maman, je monte !'],
        presse: ['Je passe sous la porte.'],
        feu: ['Adieu, mes chaussettes !'],
        boulet: ['Je suis tout fin !']
      }
    },
    fonceur: {
      arrive: ['Pas le temps !', 'Poussez-vous !', 'Où sont les freins ?'],
      retour: ['Encore plus vite !', 'Je bats mon record !'],
      etage: ['Chrono !', 'En piste !', 'À toute allure !'],
      vole: ['Livraison express !', 'Je file avec ça !'],
      fini: ['Nouveau record !', 'Déjà arrivé !'],
      tombe: ['Descente express !'],
      colle: ['Mes freins marchent !'],
      atterrit: ['Arrêt minute…'],
      doute: {
        pics: ['Un raccourci ?'],
        presse: ['Ça passe en courant !'],
        feu: ['Je double le feu !'],
        trappe: ['Je saute où ?'],
        colle: ['Une piste verte !']
      },
      esquive: {
        pics: ['Décollage express !'],
        presse: ['Virage serré !'],
        feu: ['Trop lent, le feu !'],
        trappe: ['Sans les pieds !'],
        boulet: ['Trop lente, la bille !']
      },
      mort: {
        pics: ['Record d’altitude !'],
        presse: ['Je suis une crêpe !'],
        feu: ['J’ai brûlé le départ !'],
        boulet: ['Freinage brutal !']
      }
    },
    costaud: {
      arrive: ['Je pousse où ?', 'Place aux épaules !', 'J’ai faim de trésor.'],
      retour: ['J’ai doublé la tôle.', 'Ça va cogner !'],
      etage: ['Le sol a tenu !', 'Je passe en force !'],
      vole: ['Un poids plume !', 'Je prends le meuble.'],
      fini: ['Il reste des miettes ?', 'Bon, à table !'],
      touche: ['Hé ! Ma belle armure !', 'Ça va faire une bosse.', 'Même pas mal… Aïe !'],
      tombe: ['J’étais trop lourd ?'],
      colle: ['Même mes muscles ?'],
      atterrit: ['Qui a bougé le sol ?'],
      doute: {
        pics: ['Ça raye mes bottes ?'],
        presse: ['Il est solide, ce truc ?'],
        feu: ['On fait des grillades ?'],
        trappe: ['Ça tient combien ?'],
        colle: ['De la soupe ?']
      },
      esquive: {
        pics: ['Léger comme un roc !'],
        presse: ['Roulement de tonneau !'],
        feu: ['Un bain de vapeur !'],
        trappe: ['Tout en finesse !'],
        boulet: ['Plus lourd que moi !']
      },
      mort: {
        pics: ['Trop lourd pour voler !'],
        presse: ['Une galette de fer.'],
        feu: ['Acier bien cuit !'],
        boulet: ['Ma tôle est pliée !']
      }
    }
  };

  const LECONS = {
    pics: ['Des ressorts !', 'Il me faut des bottes.'],
    presse: ['Un casque plus dur !', 'Je vais me blinder.'],
    feu: ['Vite, de l’eau !', 'Une cape trempée !'],
    boulet: ['Il faut sauter plus haut !']
  };

  function creer(reduit) {
    const particules = [];
    for (let j = 0; j < 128; j++) {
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
      heros: new Map(),
      pieges: [],
      bulles: [null, null, null],
      multiples: [null, null, null],
      derniere: '',
      secousse: 0,
      force: 0,
      flash: [0, 0, 0],
      fete: 0,
      pluie: 0,
      ordre: [],
      presents: new Set(),
      dernierVoleur: null
    };
  }

  function aspect(fx, h) {
    let v = fx.heros.get(h.id);
    if (!v) {
      v = {
        id: h.id,
        blessure: false,
        dureeEsquive: 0,
        esquive: '',
        poussiere: 0,
        cendres: false,
        departVol: 0,
        savoirMort: null,
        decalage: 0,
        rang: 0,
        entre: 0,
        pose: 0,
        phase: (h.id * 2.399963) % TAU
      };
      fx.heros.set(h.id, v);
    }
    return v;
  }

  function mecanisme(fx, k) {
    if (!fx.pieges[k]) {
      fx.pieges[k] = {
        impact: false, signal: 0, braises: 0, trace: 0
      };
    }
    return fx.pieges[k];
  }

  function parler(fx, h, choix, duree, retard = 0) {
    if (!choix || !choix.length) return;
    let j = FLOOR(hasard(fx) * choix.length);
    if (choix[j] === fx.derniere && choix.length > 1) {
      j = (j + 1) % choix.length;
    }
    fx.derniere = choix[j];
    for (let i = 0; i < 3; i++) {
      const b = fx.bulles[i];
      if (b && b.id === h.id) fx.bulles[i] = null;
    }
    fx.bulles[h.etage] = {
      id: h.id, texte: choix[j], age: -retard, duree,
      ancre: racine.Mechant.ecran(h.etage, h.x),
      mesures: Object.create(null)
    };
  }

  function choc(fx, force, duree) {
    if (fx.reduit) return;
    fx.force = MAX(fx.force, force);
    fx.secousse = MAX(fx.secousse, duree);
  }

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
      particule(fx, i, x + (hasard(fx) - 0.5) * 16, y,
        (hasard(fx) - 0.5) * 108, -8 - hasard(fx) * 35,
        -8, 0.23 + hasard(fx) * 0.28,
        2 + hasard(fx) * 4, couleur, 0);
    }
  }

  function eclats(fx, i, x, y, n, couleur, etoiles) {
    if (fx.reduit) n = Math.ceil(n / 2);
    for (let k = 0; k < n; k++) {
      const a = -PI * hasard(fx);
      const v = 36 + hasard(fx) * 108;
      particule(fx, i, x, y, COS(a) * v, SIN(a) * v - 18,
        250, 0.32 + hasard(fx) * 0.38, 1.5 + hasard(fx) * 2.8,
        k % 3 === 0 ? BLANC : couleur, etoiles && k % 3 === 0 ? 2 : 1);
    }
  }

  function debris(fx, i, x) {
    for (let k = 0; k < (fx.reduit ? 4 : 9); k++) {
      const d = k % 2 ? 1 : -1;
      particule(fx, i, x + d * 8, -24,
        d * (30 + hasard(fx) * 105),
        -48 - hasard(fx) * 92, 310,
        0.5 + hasard(fx) * 0.35,
        2.5 + hasard(fx) * 3.5,
        k % 3 ? ACIER : CLAIR, 3);
    }
  }

  function confettis(fx, n, partout) {
    if (fx.reduit) n = Math.ceil(n / 3);
    for (let j = 0; j < n; j++) {
      particule(fx, -1, hasard(fx) * 360,
        partout ? hasard(fx) * 0.85 : -0.02,
        (hasard(fx) - 0.5) * 42,
        0.16 + hasard(fx) * 0.24,
        0.035, 2.4 + hasard(fx) * 1.6,
        2 + hasard(fx) * 2.7,
        FESTIF[FLOOR(hasard(fx) * FESTIF.length)], 4);
    }
  }

  function evenement(fx, evt, p) {
    const M = racine.Mechant;
    const nom = evt[0];

    if (nom === 'tir') {
      const P = p.pieges[evt[1]];
      if (!P) return;
      const v = mecanisme(fx, evt[1]);
      v.impact = false;
      v.signal = 0.22;
      v.braises = v.trace = 0;
      eclats(fx, P.etage, P.x - P.l / 2, -3, 4, OR, false);
      eclats(fx, P.etage, P.x + P.l / 2, -3, 4, OR, false);
      return;
    }

    if (nom === 'multi') {
      const P = p.pieges[evt[2]];
      if (!P) return;
      const n = evt[1];
      const b = M.boulet(P);
      const x = b == null ? P.x : M.ecran(P.etage, b);
      fx.multiples[P.etage] = {
        x, age: 0, n,
        texte: n >= 4 ? 'CARNAGE !' : n === 3 ? 'TRIPLÉ !' : 'DOUBLÉ !'
      };
      fx.bulles[P.etage] = null;
      choc(fx, n >= 4 ? 5 : 3.8, 0.17);
      for (let j = 0; j < (fx.reduit ? 9 : 26); j++) {
        const a = hasard(fx) * TAU;
        const v = 55 + hasard(fx) * 124;
        particule(fx, P.etage, x, -48,
          COS(a) * v, SIN(a) * v - 30,
          165, 0.42 + hasard(fx) * 0.38,
          2.8 + hasard(fx) * 4,
          FESTIF[j % FESTIF.length], 2);
      }
      return;
    }

    if (nom === 'gagne') {
      fx.bulles.fill(null);
      fx.fete = 3.8;
      fx.pluie = 0.12;
      confettis(fx, 65, true);
      for (const P of p.pieges) {
        eclats(fx, P.etage, P.x, -28, 10, OR, true);
      }
      return;
    }

    if (nom === 'fini') {
      fx.fete = 0;
      fx.bulles.fill(null);
      const h = p.heros.find(o => o.id === fx.dernierVoleur);
      if (h) parler(fx, h, PHRASES[h.type].fini, 3.4);
      return;
    }

    const h = p.heros.find(o => o.id === evt[1]);
    if (!h) return;
    const v = aspect(fx, h);
    const i = h.etage;
    const x = M.ecran(i, h.x);
    const P = p.pieges[evt[2]];
    const type = P ? P.type : h.cause;
    const mots = PHRASES[h.type];

    switch (nom) {
      case 'entre':
        v.entre = 0.35;
        parler(fx, h, p.morts ? mots.retour : mots.arrive, 1.55, 0.22);
        break;

      case 'doute':
        parler(fx, h, mots.doute[type], MAX(0.7, h.pause));
        break;

      case 'esquive':
        v.blessure = false;
        v.esquive = type;
        v.dureeEsquive = h.esquive;
        parler(fx, h, mots.esquive[type], 0.95);
        bouffee(fx, i, x, -2, 7, type === 'feu' ? EAU : CLAIR);
        eclats(fx, i, x, -9, 6, type === 'feu' ? EAU : OR, true);
        break;

      case 'touche':
        v.blessure = true;
        v.dureeEsquive = h.esquive;
        choc(fx, 2.8, 0.14);
        debris(fx, i, x);
        eclats(fx, i, x, -23, 10, OR, true);
        bouffee(fx, i, x, -15, 5, CLAIR);
        parler(fx, h, mots.touche || ['Aïe !'], 1.05);
        break;

      case 'mort':
        v.blessure = false;
        v.cendres = false;
        v.savoirMort = {
          pics: M.niveau(p, 'pics'),
          presse: M.niveau(p, 'presse'),
          feu: M.niveau(p, 'feu')
        };
        if (type in v.savoirMort) {
          v.savoirMort[type] = MAX(0, v.savoirMort[type] - 1);
        }
        choc(fx, type === 'presse' || type === 'boulet' ? 5 : 3.5, 0.18);
        if (!fx.reduit) fx.flash[i] = 0.09;
        eclats(fx, i, x, -22, 16, type === 'feu' ? CORAIL : OR, true);
        bouffee(fx, i, x, -3, 10, type === 'feu' ? '#495854' : CLAIR);
        parler(fx, h, M.niveau(p, type) === 2 && LECONS[type]
          ? LECONS[type] : mots.mort[type], 1.25, 0.1);
        break;

      case 'tombe':
        v.blessure = false;
        v.decalage = 0;
        parler(fx, h, mots.tombe, 0.44);
        bouffee(fx, i, x, -2, 7);
        break;

      case 'atterrit':
        v.pose = 0.24;
        choc(fx, 2.5, 0.12);
        bouffee(fx, i, x, -2, 12);
        eclats(fx, i, x, -12, 8, OR, true);
        parler(fx, h, mots.atterrit, 1.05);
        break;

      case 'colle':
        parler(fx, h, mots.colle, 1.05);
        eclats(fx, i, x, -3, 9, GLU, false);
        break;

      case 'etage':
        v.entre = 0.25;
        v.decalage = 0;
        bouffee(fx, i, i % 2 ? 350 : 10, -2, 7);
        parler(fx, h, mots.etage, 0.95, 0.12);
        break;

      case 'vole': {
        let j = p.or;
        for (const autre of p.heros) {
          if (autre.etat === 'vole' && autre.id > h.id && autre.t === h.t) j++;
        }
        v.departVol = placeCoffre(p, MIN(p.orMax - 1, j));
        fx.dernierVoleur = h.id;
        parler(fx, h, mots.vole, 1.48, 0.1);
        eclats(fx, 2, v.departVol, -19, 18, OR, true);
        break;
      }
    }
  }

  function avancer(fx, p, dt) {
    if (!(dt > 0) || !Number.isFinite(dt)) return;
    const M = racine.Mechant;
    fx.temps += dt;
    fx.secousse = fx.reduit ? 0 : MAX(0, fx.secousse - dt);
    if (!fx.secousse) fx.force = 0;
    fx.fete = MAX(0, fx.fete - dt);

    for (let i = 0; i < 3; i++) {
      fx.flash[i] = fx.reduit ? 0 : MAX(0, fx.flash[i] - dt);
      const b = fx.bulles[i];
      if (b && (b.age += dt) >= b.duree) fx.bulles[i] = null;
      const m = fx.multiples[i];
      if (m && (m.age += dt) >= 0.88) fx.multiples[i] = null;
    }

    if (fx.fete > 0 && p.etat === 'gagne') {
      fx.pluie -= dt;
      if (fx.pluie <= 0) {
        fx.pluie = 0.15;
        confettis(fx, 5, false);
      }
    }

    fx.pieges.length = p.pieges.length;
    for (let k = 0; k < p.pieges.length; k++) {
      const P = p.pieges[k];
      const v = mecanisme(fx, k);
      const i = P.etage;
      const x = P.x;
      v.signal = MAX(0, v.signal - dt);
      v.braises -= dt;
      v.trace -= dt;

      if (!actif(P)) {
        v.impact = false;
        continue;
      }

      if (!v.impact) {
        v.impact = true;
        switch (P.type) {
          case 'presse':
            choc(fx, 3.6, 0.13);
            bouffee(fx, i, x - P.l / 2 + 3, -3, 7);
            bouffee(fx, i, x + P.l / 2 - 3, -3, 7);
            break;
          case 'pics':
            eclats(fx, i, x, -6, 7, ACIER, false);
            choc(fx, 1.5, 0.08);
            break;
          case 'feu':
            eclats(fx, i, x + P.l / 2 - 13, -30, 10, OR, false);
            break;
          case 'trappe':
            bouffee(fx, i, x, -2, 9, '#b8956a');
            choc(fx, 1.8, 0.09);
            break;
          case 'colle':
            eclats(fx, i, x, -4, 13, GLU, false);
            break;
          case 'boulet':
            bouffee(fx, i, x, -6, 12);
            choc(fx, 2.6, 0.14);
            break;
        }
      }

      if (P.type === 'feu' && v.braises <= 0) {
        v.braises = fx.reduit ? 0.09 : 0.035;
        particule(fx, i, x + (hasard(fx) - 0.5) * P.l * 0.9,
          -27, -12, -32 - hasard(fx) * 40, -20, 0.32, 2, OR, 1);
      }

      if (P.type === 'boulet' && v.trace <= 0) {
        const b = M.boulet(P);
        if (b != null) {
          v.trace = fx.reduit ? 0.14 : 0.055;
          bouffee(fx, i, M.ecran(i, b), -2, 2);
        }
      }
    }

    fx.presents.clear();
    fx.ordre.length = 0;
    for (const h of p.heros) {
      fx.presents.add(h.id);
      fx.ordre.push(h);
      const v = aspect(fx, h);
      v.entre = MAX(0, v.entre - dt);
      v.pose = MAX(0, v.pose - dt);
      v.poussiere -= dt;
      if (h.esquive <= 0) v.blessure = false;

      const x = M.ecran(h.etage, h.x);
      if (p.etat === 'joue' && h.etat === 'marche' &&
          h.pause <= 0 && h.sonne <= 0 && h.esquive <= 0 &&
          v.poussiere <= 0) {
        const rapide = h.type === 'fonceur';
        v.poussiere = fx.reduit ? 0.22 : rapide ? 0.07 : 0.135;
        const d = h.etage % 2 ? -1 : 1;
        particule(fx, h.etage, x - d * 9, -3,
          -d * (13 + hasard(fx) * 12), -12, -5,
          0.32, 2.5, h.colle > 0 ? GLU : '#8eaaa0', 0);
      }

      if (h.etat === 'mort' && h.cause === 'feu' &&
          h.t > 0.69 && !v.cendres) {
        v.cendres = true;
        bouffee(fx, h.etage, x, -9, 12, '#526462');
      }
    }

    for (const id of fx.heros.keys()) {
      if (!fx.presents.has(id)) fx.heros.delete(id);
    }
    for (let i = 0; i < 3; i++) {
      const b = fx.bulles[i];
      if (b && !fx.presents.has(b.id)) fx.bulles[i] = null;
    }

    // Le plus ancien garde sa place au premier plan.
    // Les voisins se décalent progressivement, sans suivre leurs dépassements.
    fx.ordre.sort((a, b) => a.id - b.id);
    for (let j = 0; j < fx.ordre.length; j++) {
      const h = fx.ordre[j];
      const v = aspect(fx, h);
      let rang = 0;
      if (h.etat === 'marche') {
        let occupes = 0;
        for (let k = 0; k < j; k++) {
          const o = fx.ordre[k];
          if (o.etage !== h.etage || o.etat !== 'marche') continue;
          if (ABS(o.x - h.x) < 33) {
            occupes |= 1 << aspect(fx, o).rang;
          }
        }
        while (rang < 4 && (occupes & (1 << rang))) rang++;
      }
      v.rang = rang;
      const cible = -rang * 6;
      v.decalage += (cible - v.decalage) * MIN(1, dt * 13);
    }
    fx.ordre.sort((a, b) => b.id - a.id);

    for (const q of fx.particules) {
      if (q.vie <= 0) continue;
      q.vie -= dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt + q.g * dt * dt * 0.5;
      q.vy += q.g * dt;
      q.a += q.va * dt;
      if (q.i < 0 ? q.y > 1.04 : q.y > 7 && q.vy > 0) q.vie = 0;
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
    forme(c, null, couleur, ep);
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
      if (!j) c.moveTo(px, py);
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

  function oeilJoyeux(c, x, y, r, couleur = ENCRE) {
    c.beginPath();
    c.moveTo(x - r, y + 1);
    c.quadraticCurveTo(x, y - r * 1.5, x + r, y + 1);
    forme(c, null, couleur, 2.5);
  }

  // Les anciennes nuits 1–3, 4–6 et 10.
  const AMBIANCES = [
    {
      fond: FOND, mur: ['#153f42', MUR, '#11383c'],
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
      fond: '#0b292c', mur: ['#194348', '#153b40', '#103338'],
      joint: '#0d3034', reflet: '#30585a',
      dalle: ['#305959', '#234b4d'], bord: '#b99754',
      flamme: '#ff9b32', coeur: '#ffe894', halo: '#ffd257',
      tissu: '#a43825', ourlet: '#e5b54f'
    }
  ];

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
      rond(c, SIN(t * 3 + k) * 5, -17 - 17 * u, 1.4 - u, A.coeur);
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

  function banniere(c, x, y, h, A, royal, t) {
    const w = royal ? 17 : 12;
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
    if (royal) {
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
    } else {
      etoile(c, 0, yy, 7, A.ourlet, PI / 4);
      rond(c, 0, yy, 2, A.tissu);
    }
    c.restore();
  }

  function assise(c, i, sol, A) {
    rect(c, 0, sol, 360, 18, ENCRE);
    for (let j = 0; j < 9; j++) {
      const x = j * 40;
      boite(c, x + 1, sol + 1, 38, 15, 3,
        A.dalle[(j + i) % 3 === 0 ? 0 : 1], ENCRE, 1.5);
      ligne(c, x + 4, sol + 2.5, x + 36, sol + 2.5, A.bord, 1.5);
      if ((j + i) % 4 === 1) {
        ligne(c, x + 12, sol + 4, x + 16, sol + 8, A.joint, 1.4);
        ligne(c, x + 16, sol + 8, x + 13, sol + 12, A.joint, 1.4);
      }
    }
    rect(c, 0, sol, 360, 2, A.bord);
    rect(c, 0, sol + 16, 360, 2, '#071f22');
  }

  function decor(c, i, haut, sol, t, nuit, A) {
    const hauteur = sol - haut;
    const royal = nuit === 3;
    rect(c, 0, haut, 360, hauteur + 18, A.fond);
    c.save();
    decoupe(c, 0, haut, 360, hauteur);
    for (let j = 0; j < hauteur / 29 + 1; j++) {
      const y = haut + j * 29;
      const offset = j % 2 ? -31 : -3;
      for (let k = 0; k < 7; k++) {
        const x = offset + k * 62;
        const n = (j * 17 + k * 13 + i * 7) % 11;
        boite(c, x + 1, y + 1, 59, 27, 4,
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
        if (royal) {
          rect(c, x + 1, y + 28, 22, 2, '#98723c');
          rond(c, x + 12, y + 14, 3, '#735d36', ENCRE, 1);
        }
      }
      boite(c, x - 3, sol - 15, 30, 16, 2, A.dalle[0], ENCRE, 2);
    }

    rect(c, 0, haut, 360, 5, '#0b282b');
    rect(c, 0, haut + 5, 360, 2, royal ? '#a98141' : A.reflet);
    rect(c, 0, sol - 8, 360, 8, '#102f32');

    if (nuit > 1) {
      const h = MIN(royal ? 69 : 51, hauteur * 0.48);
      banniere(c, 100, haut + 7, h, A, royal, t);
      if (royal) banniere(c, 303, haut + 7, h, A, true, t + 1);
    }
    if (royal) {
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

    if (i < 2) {
      const d = i % 2 ? -1 : 1;
      c.save();
      c.translate(d === 1 ? 342 : 18, sol - 27);
      c.scale(d, 1);
      for (let j = 0; j < 2; j++) {
        ligne(c, -7 + j * 8, -5, 1 + j * 8, 2, '#639690', 3);
        ligne(c, 1 + j * 8, 2, -7 + j * 8, 9, '#639690', 3);
      }
      c.restore();
    }
  }

  // Chaque piège a son propre témoin de savoir et de disponibilité.
  function temoin(c, P, p, haut, t) {
    const etat = phase(P);
    const n = racine.Mechant.niveau(p, P.type);
    const pret = etat === 0;
    const dort = etat === 3;
    const x = borne(P.x, 33, 327);
    const bord = pret ? OR : dort ? '#416266' : CORAIL;
    c.save();
    c.translate(x, haut + 18);
    boite(c, -30, -9, 60, 18, 8, '#092629', bord, pret ? 2.3 : 1.5);

    for (let j = 0; j < 2; j++) {
      const xx = -22 + j * 10;
      if (dort) {
        ligne(c, xx - 3, 0, xx + 3, 0, '#668587', 2);
      } else if (p.etat === 'gagne') {
        oeilJoyeux(c, xx, 0, 3.5, OR);
      } else {
        ovale(c, xx, -1, 4.3, 5, pret ? BLANC : OR, ENCRE, 1);
        rond(c, xx + 0.4, -0.5, 2, NOIR);
        rond(c, xx - 0.4, -1.5, 0.7, BLANC);
      }
    }
    for (let j = 0; j < 4; j++) {
      const xx = -2 + j * 8;
      rond(c, xx, -1, 2.9, j < n ? OR : '#244649',
        j < n ? '#fee99a' : '#497579', 1);
    }
    if (pret) {
      etoile(c, 25, -6, 3.4 + SIN(t * 4) * 0.7, BLANC, t * 0.4);
    } else if (dort) {
      rect(c, -24, 5, 48, 2, '#26494a');
      rect(c, -24, 5, 48 * borne(P.t / P.recharge), 2, VERT);
    }
    c.restore();
  }

  function marquage(c, P, sol, t) {
    const etat = phase(P);
    const x = P.x - P.l / 2;
    const couleur = etat === 0 ? OR : etat === 1 ? '#ffad40'
      : etat === 2 ? P.type === 'colle' ? GLU : CORAIL : '#527475';
    c.save();
    decoupe(c, x, sol - 46, P.l, 64);
    rect(c, x, sol + 1, P.l, 15, '#09272a');
    rect(c, x, sol, P.l, etat === 0 ? 3 : 2, couleur);
    if ((etat === 1 || etat === 2) && P.type !== 'boulet') {
      c.globalAlpha = etat === 1 ? 0.1 + 0.05 * SIN(t * 30) : 0.12;
      rect(c, x, sol - 44, P.l, 44, couleur);
      c.globalAlpha = 1;
    }
    for (let j = 0; j < 2; j++) {
      const xx = x + P.l * j;
      const d = j ? -1 : 1;
      rect(c, j ? xx - 2 : xx, sol - 5, 2, 18, couleur);
      triangle(c, xx, sol - 5, xx + d * 7, sol - 5,
        xx + d * 3.5, sol - 10, couleur);
    }
    if (etat === 3) {
      rect(c, x + 3, sol + 10, P.l - 6, 4, '#27484a');
      rect(c, x + 3, sol + 10, (P.l - 6) * borne(P.t / P.recharge), 4, VERT);
    } else {
      for (let xx = x + 5; xx < x + P.l - 4; xx += 10) {
        ligne(c, xx, sol + 11, xx + 3, sol + 7, couleur, 2);
      }
    }
    c.restore();
  }

  function pics(c, P, sol, t, content) {
    const etat = phase(P);
    const gauche = P.x - P.l / 2;
    const nombre = MAX(3, Math.round(P.l / 13));
    const pas = P.l / nombre;
    let hauteur = 4;
    if (etat === 1) hauteur += 8 * doux(P.t / P.delai);
    else if (etat === 2) hauteur = 38 + 2 * SIN((P.t - P.delai) * 38);
    else if (etat === 3) hauteur += 34 * (1 - doux((P.t - P.delai - P.actif) / 0.13));
    else hauteur += SIN(t * 3) * 0.5;

    c.save();
    decoupe(c, gauche, sol - 46, P.l, 53);
    for (let j = 0; j < nombre; j++) {
      const x = gauche + pas * (j + 0.5);
      const y = sol - hauteur - (etat === 2 ? (j % 2) * 3 : 0);
      ovale(c, x, sol + 1, pas * 0.48, 3.8, NOIR, '#467475', 1.5);
      triangle(c, x - pas * 0.44, sol + 3, x, y,
        x + pas * 0.44, sol + 3,
        etat === 3 ? '#638a8c' : ACIER, ENCRE, 1.8);
      triangle(c, x - pas * 0.28, sol, x, y + 3, x, sol,
        etat === 2 ? BLANC : '#d9eddb');
      if (etat === 1) rond(c, x, y, 1.8, OR);
    }
    if (content) {
      boite(c, P.x - 19, sol - 20, 38, 21, 9, '#477b78', ENCRE, 2);
      oeilJoyeux(c, P.x - 8, sol - 12, 4, BLANC);
      oeilJoyeux(c, P.x + 8, sol - 12, 4, BLANC);
    }
    c.restore();
  }

  function basPresse(P, haut, sol) {
    const repos = MIN(haut + 66, sol - 10);
    const etat = phase(P);
    if (etat === 1) {
      const u = P.t / P.delai;
      return repos - 5 * SIN(PI * u) +
        (sol - repos - 8) * doux((u - 0.48) / 0.52);
    }
    if (etat === 2) return sol;
    if (etat === 3) {
      return sol + (repos - sol) * doux((P.t - P.delai - P.actif) / 0.27);
    }
    return repos;
  }

  function presse(c, P, haut, sol, t, content) {
    const etat = phase(P);
    const x = P.x;
    const l = P.l;
    const gauche = x - l / 2;
    const bas = basPresse(P, haut, sol);
    const y = bas - 36;
    c.save();
    decoupe(c, gauche, haut, l, sol - haut + 1);
    boite(c, gauche + 4, haut - 4, l - 8, 15, 3, CLAIR, ENCRE, 2);
    for (let j = -1; j <= 1; j += 2) {
      const xx = x + j * l * 0.31;
      boite(c, xx - 5, haut + 7, 10, MAX(5, y - haut + 2),
        2, '#497477', ENCRE, 2);
      for (let yy = haut + 11; yy < y; yy += 9) {
        ligne(c, xx - 4, yy, xx + 4, yy + 3, '#90b2ad', 2);
      }
    }
    boite(c, x - 11, haut + 5, 22, MAX(6, y - haut + 3),
      3, '#31585c', ENCRE, 2);
    rect(c, x - 6, haut + 8, 4, MAX(2, y - haut - 5), '#6f9997');
    boite(c, gauche + 1.5, y, l - 3, 32, 6,
      etat === 3 ? '#557879' : '#719698', etat === 0 ? OR : ENCRE, 3);
    boite(c, gauche + 5, y + 3, l - 10, 5, 2,
      etat === 3 ? '#658689' : '#a1beb8');
    boite(c, gauche + 1, bas - 9, l - 2, 8, 2, '#34595e', ENCRE, 2);
    for (let xx = gauche + 4; xx < gauche + l - 7; xx += 11) {
      ligne(c, xx, bas - 3, xx + 4, bas - 7,
        etat === 3 ? '#65817c' : OR, 3);
    }
    vis(c, gauche + 8, y + 12, 2.3);
    vis(c, gauche + l - 8, y + 12, 2.3);
    for (let j = -1; j <= 1; j += 2) {
      const xx = x + j * 12;
      if (content) {
        oeilJoyeux(c, xx, y + 14, 6);
        ovale(c, xx + j * 4, y + 19, 3, 1.5, CORAIL);
      } else if (etat === 3) {
        ligne(c, xx - 5, y + 14, xx + 5, y + 14, ENCRE, 2.5);
      } else {
        ovale(c, xx, y + 13, 7, 6,
          etat === 2 ? CORAIL : etat === 1 ? OR : BLANC, ENCRE, 1.7);
        rond(c, xx - j * 1.5, y + 14, 2.6, NOIR);
        ligne(c, xx - j * 7, y + 10, xx + j * 7, y + 5, ENCRE, 3.5);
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

  function gargouille(c, P, haut, sol, t, content) {
    const etat = phase(P);
    const droite = P.x + P.l / 2;
    const x = droite + 20;
    const y = sol - MIN(67, (sol - haut) * 0.49);
    const gonfle = etat === 1 ? doux(P.t / P.delai) : 0;
    c.save();
    c.translate(x, y);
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
    triangle(c, -12, -12, -18, -28, 1, -18, '#86aaa1', ENCRE, 2);
    triangle(c, 4, -16, 17, -27, 15, -7, '#86aaa1', ENCRE, 2);
    boite(c, -19, -20, 34, 33, 11,
      etat === 3 ? '#426766' : '#62918c', etat === 0 ? OR : ENCRE, 2.5);
    ovale(c, 3, 1, 11 + gonfle * 4, 10 + gonfle * 3,
      '#467b77', ENCRE, 2);
    if (content) {
      oeilJoyeux(c, -10, -7, 6);
      ovale(c, 1, -3, 4, 2, '#f28c66');
    } else if (etat === 3) {
      ligne(c, -16, -7, -5, -7, ENCRE, 2.5);
    } else {
      ovale(c, -10, -8, 7, 6, etat ? OR : BLANC, ENCRE, 1.8);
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
      ovale(c, -20, 11, 6, ouverture * 0.65, etat === 1 ? CORAIL : OR);
      rond(c, -21, 12, 2 + gonfle, BLANC);
    }
    triangle(c, -25, 6, -21, 6, -23, 11, BLANC);
    triangle(c, -16, 6, -12, 6, -15, 11, BLANC);
    if (etat === 3) {
      const u = borne((P.t - P.delai - P.actif) / 0.32);
      c.globalAlpha = 1 - u;
      rond(c, -24 - u * 9, 5 - u * 12, 3 + u * 4, '#93aaa0');
    }
    c.restore();
    if (etat === 1) {
      for (let j = 0; j < 3; j++) {
        const a = t * 10 + j * TAU / 3;
        const r = 13 * (1 - P.t / P.delai) + 4;
        rond(c, droite - 4 + COS(a) * r, y + 12 + SIN(a) * r, 1.6, OR);
      }
    }
    return y + 11;
  }

  function feu(c, P, sol, bouche, t) {
    if (!actif(P)) return;
    const gauche = P.x - P.l / 2;
    const droite = P.x + P.l / 2;
    c.save();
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
      const h = 31 + 7 * SIN(t * 19 + j * 2.4) + 4 * COS(t * 13 + j);
      const s = SIN(t * 16 + j) * 5;
      c.beginPath();
      c.moveTo(xx - 11, sol);
      c.quadraticCurveTo(xx - 15, sol - h * 0.52,
        xx - 5, sol - h * 0.73);
      c.quadraticCurveTo(xx - 7, sol - h * 0.41,
        xx - 2, sol - h * 0.47);
      c.quadraticCurveTo(xx + 3, sol - h * 0.74, xx + s, sol - h);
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

  function ouvertureTrappe(P, p) {
    if (actif(P)) return doux((P.t - P.delai) / 0.055);
    if (P.t < P.delai) return 0;
    let ouverture = 1 - doux((P.t - P.delai - P.actif) / 0.17);
    for (const h of p.heros) {
      if (h.etat === 'tombe' && h.etage === P.etage &&
          ABS(racine.Mechant.ecran(h.etage, h.x) - P.x) < P.l / 2) {
        ouverture = MAX(ouverture, 1 - doux((h.t - 0.29) / 0.14));
      }
    }
    return ouverture;
  }

  function trappe(c, P, p, sol) {
    const u = ouvertureTrappe(P, p);
    const demi = P.l / 2;
    const pret = phase(P) === 0;
    const bois = phase(P) === 3 ? '#76523c' : '#a85e30';
    c.save();
    decoupe(c, P.x - demi, sol - 3, P.l, 43);
    rect(c, P.x - demi, sol, P.l, 18, NOIR);
    rect(c, P.x - demi + 3, sol + 4, P.l - 6, 14, '#0a2022');

    for (let d = -1; d <= 1; d += 2) {
      c.save();
      c.translate(P.x + d * demi, sol + 1);
      c.scale(-d, 1);
      c.rotate(u * 1.43);
      boite(c, 0, -1, demi - 0.5, 13, 2, bois, ENCRE, 1.6);
      rect(c, 2, 0, demi - 4, 2, pret ? OR : '#d38b4c');
      ligne(c, 4, 6, demi - 3, 6, '#663d29', 1.4);
      ligne(c, 9, 3.5, demi - 7, 3.5, '#d69758', 1);
      ligne(c, 12, 9, demi - 4, 9, '#825031', 1.2);
      ovale(c, demi - 10, 8, 3, 1.5, '#653c29');
      boite(c, 1, 1, 8, 10, 2, '#658184', ENCRE, 1.4);
      vis(c, 5, 6, 1.7);
      boite(c, demi - 6, 1, 5, 10, 1, '#71898a', ENCRE, 1);
      c.restore();
      rond(c, P.x + d * (demi - 3), sol + 3, 3.5, ACIER, ENCRE, 1.5);
      rond(c, P.x + d * (demi - 3), sol + 3, 1.2, ENCRE);
    }
    if (!pret && !actif(P)) {
      rect(c, P.x - demi + 3, sol + 14, P.l - 6, 3, '#27484a');
      rect(c, P.x - demi + 3, sol + 14,
        (P.l - 6) * borne(P.t / P.recharge), 3, VERT);
    }
    c.restore();
  }

  function hauteurGrenouille(haut, sol) {
    return MIN(sol - 28, haut + 54);
  }

  function grenouille(c, P, haut, sol, t, content) {
    const etat = phase(P);
    const x = P.x;
    const y = hauteurGrenouille(haut, sol);
    const crache = etat === 1 || (etat === 2 && P.t - P.delai < 0.22);
    const gonfle = etat === 1 ? doux(P.t / P.delai) : 0;
    const pierre = etat === 3 ? '#42645a' : '#658f76';
    c.save();
    c.translate(x, y);
    boite(c, -24, -20, 48, 35, 7, '#2d5550', ENCRE, 2.5);
    for (let d = -1; d <= 1; d += 2) {
      rond(c, d * 15, -12, 10, pierre, ENCRE, 2.3);
      if (etat === 3) {
        ligne(c, d * 15 - 5, -12, d * 15 + 5, -12, ENCRE, 2.5);
      } else if (content) {
        oeilJoyeux(c, d * 15, -12, 4);
      } else {
        rond(c, d * 15, -12, 6.5, '#e5ef9e', ENCRE, 1.6);
        ovale(c, d * 15, -11, 2.2, 4.5, NOIR);
        rond(c, d * 15 - 1, -13, 1, BLANC);
      }
    }
    ovale(c, 0, 2, 25 + gonfle * 3, 15 + gonfle * 2,
      pierre, etat === 0 ? OR : ENCRE, 2.4);
    for (let d = -1; d <= 1; d += 2) {
      ovale(c, d * 17, 3, 5 + gonfle * 2, 4, '#8eae7a');
      rond(c, d * 4, -4, 1.5, ENCRE);
      rond(c, d * 21, 0, 1.3, '#b1c294');
    }
    ovale(c, 0, 7, crache ? 13 : 16, crache ? 8 : 4, NOIR, ENCRE, 1.5);
    if (etat !== 3) {
      ovale(c, 0, 9, crache ? 10 : 9, crache ? 5 : 2, GLU_F);
      ovale(c, -3, 9, 5, 1.6, GLU);
    }
    c.restore();

    if (crache) {
      const u = etat === 1 ? doux(P.t / P.delai) : 1;
      const bas = y + 10 + (sol - y - 13) * u;
      c.beginPath();
      c.moveTo(x - 5, y + 9);
      c.quadraticCurveTo(x + 4, y + 26, x - 8, bas);
      c.lineTo(x + 8, bas);
      c.quadraticCurveTo(x + 5, y + 25, x + 5, y + 9);
      forme(c, GLU, GLU_F, 1.5);
      ligne(c, x - 2, y + 10, x - 1, bas, '#e6ff99', 1.8);
      ovale(c, x, bas, 8, 4, GLU);
    }

    if (etat !== 2) return;
    const gauche = x - P.l / 2;
    c.save();
    decoupe(c, gauche, sol - 20, P.l, 24);
    boite(c, gauche, sol - 7, P.l, 10, 5, GLU_F, ENCRE, 1.5);
    ovale(c, x, sol - 4, P.l / 2, 5.5, GLU);
    for (let j = 0; j < 7; j++) {
      const xx = gauche + (j + 0.5) * P.l / 7;
      const a = t * 4 + j * 2.1;
      const r = 2.2 + 1.7 * SIN(a);
      ovale(c, xx, sol - 6, 5 + r, 2 + r, GLU);
      ovale(c, xx - 1, sol - 7 - r * 0.45, r, 1.1, '#ecffa3');
      if (j % 2 === 0) {
        const u = (t * 1.1 + j * 0.37) % 1;
        rond(c, xx + SIN(a) * 2, sol - 6 - u * 12,
          2.5 * (1 - u), '#dfff82', GLU_F, 0.7);
      }
    }
    ligne(c, gauche + 8, sol - 3, gauche + P.l * 0.39,
      sol - 3, '#eaffac', 1.6);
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
      if (content) {
        oeilJoyeux(c, d * 6, -3, 4);
      } else {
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

  function niche(c, P, sol, t, content, reduit) {
    const M = racine.Mechant;
    const r = M.RAYON;
    const x = P.x;
    const etat = phase(P);
    arche(c, x, sol, r * 2 + 8, r * 2 + 17);
    boite(c, x - r - 4, sol - 5, r * 2 + 8, 6, 2,
      '#4f6866', ENCRE, 1.6);
    if (etat === 0 || etat === 1) {
      const a = etat === 1 && !reduit ? SIN(t * 44) * 0.13 : 0;
      roche(c, x, sol - r, r, a, etat === 0, content);
    } else {
      for (let j = -1; j <= 1; j++) {
        ligne(c, x + j * 10, sol - 35, x + j * 10, sol - 6, '#284848', 2);
      }
    }
  }

  function boulet(c, P, sol) {
    const M = racine.Mechant;
    const b = M.boulet(P);
    if (b == null) return;
    const r = M.RAYON;
    const x = M.ecran(P.etage, b);
    const depart = M.ecran(P.etage, M.LARGEUR - 10);
    ovale(c, x, sol - 1, r * 0.95, 3.2, NOIR);
    roche(c, x, sol - r, r, (x - depart) / r, false, false);
  }

  function dessinerPiege(c, fx, p, k, g, t) {
    const P = p.pieges[k];
    const v = mecanisme(fx, k);
    const haut = g.haut + P.etage * g.h;
    const sol = g.sol[P.etage];
    const content = p.etat === 'gagne';
    const gauche = P.x - P.l / 2;
    marquage(c, P, sol, t);
    switch (P.type) {
      case 'pics':
        pics(c, P, sol, t, content);
        break;
      case 'presse':
        presse(c, P, haut, sol, t, content);
        break;
      case 'feu': {
        const bouche = gargouille(c, P, haut, sol, t, content);
        feu(c, P, sol, bouche, t);
        break;
      }
      case 'trappe':
        trappe(c, P, p, sol);
        break;
      case 'colle':
        grenouille(c, P, haut, sol, t, content);
        break;
      case 'boulet':
        niche(c, P, sol, t, content, fx.reduit);
        break;
    }
    if (phase(P) === 1) {
      const yy = sol - 16 - borne(P.t / P.delai) * 4;
      for (let j = -1; j <= 1; j += 2) {
        const xx = P.x + j * (P.l / 2 - 7);
        ligne(c, xx, yy - 8, xx, yy - 3, OR, 2.5);
        rond(c, xx, yy + 1, 1.5, OR);
      }
    }
    if (v.signal > 0 && !fx.reduit) {
      c.save();
      c.globalAlpha = v.signal * 1.9;
      rect(c, gauche, sol + 14, P.l, 2, BLANC);
      c.restore();
    }
    temoin(c, P, p, haut, t);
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

  // Les héros sont dessinés dans un repère local orienté vers la droite.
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
      boite(c, -4, -6, 11, 6, 2.5, sombre ? NOIR : '#a35530', ENCRE, 1.8);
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
    if (!sombre) ligne(c, -13, -46 + onde, -8, -45 + onde, '#ff9b57', 1.5);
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
        ligne(c, x - 3, yy, x + 3, yy + 0.3, sombre ? BLANC : ENCRE, 1.8);
      } else if (ravi) {
        oeilJoyeux(c, x, yy, 3);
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

  function corpsNaif(c, renforce, sombre, onde, doute, ravi, cligne, surpris, t) {
    boite(c, -10, -24, 21, 15, 6, sombre ? NOIR : '#45858c', ENCRE, 2);
    boite(c, -10, -15, 21, 5, 2, sombre ? NOIR : '#774529', ENCRE, 1.5);
    boite(c, -2, -15, 6, 5, 1, sombre ? NOIR : OR, ENCRE, 1);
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

  function bosse(c, x, y, s) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    ovale(c, 0, 0, 5, 3.5, '#42636d');
    c.beginPath();
    c.moveTo(-5, 0);
    c.quadraticCurveTo(-1, 5, 5, 1);
    forme(c, null, '#d9eeee', 1.5);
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
        bosse(c, -16, -26, 1.15);
        bosse(c, 6, -20, 0.85);
      }
    }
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

  function brasAffoles(c, h, t, reduit) {
    const fort = h.type === 'costaud';
    for (let d = -1; d <= 1; d += 2) {
      const a = reduit ? 0.65 : 0.6 + SIN(t * 32 + d * 1.2) * 0.85;
      const x = d * (fort ? 18 : 10);
      const xx = x + d * COS(a) * 15;
      const yy = -20 - SIN(a) * 17;
      ligne(c, x, -18, xx, yy, ENCRE, fort ? 10 : 7);
      ligne(c, x, -18, xx, yy, fort ? ACIER : '#55868a', fort ? 6 : 4);
      rond(c, xx, yy, fort ? 5.5 : 4.5, fort ? ACIER : PEAU, ENCRE, 1.6);
    }
  }

  function bonhomme(c, p, h, fx, v, t, course, doute, ravi,
                    sombre, surpris, esquive, porte, assis = false, chute = false) {
    const M = racine.Mechant;
    const savoir = h.etat === 'mort' ? v.savoirMort : null;
    const ressort = (savoir ? savoir.pics : M.niveau(p, 'pics')) >= 2;
    const renforce = (savoir ? savoir.presse : M.niveau(p, 'presse')) >= 2;
    const mouillee = (savoir ? savoir.feu : M.niveau(p, 'feu')) >= 2;
    const type = h.type;
    const peur = type === 'trouillard';
    const rapide = type === 'fonceur';
    const fort = type === 'costaud';
    const pas = t * (14 + MIN(5, p.morts * 0.2)) *
      (rapide ? 1.35 : fort ? 0.8 : 1) + v.phase;
    const onde = SIN(pas) * (course ? 2 : 0.6);
    const bal = SIN(pas) * course;
    const cligne = sombre
      ? (h.t > 0.18 && h.t < 0.28) || (h.t > 0.46 && h.t < 0.54)
      : !surpris && !doute && (t + v.phase) % 3.7 < 0.085;
    if (type === 'naif' || mouillee) cape(c, onde, mouillee, sombre);

    if (!porte && !peur && !chute && !assis) {
      c.save();
      if (fort) c.translate(8, -1);
      if (rapide) c.rotate(0.38);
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
      } else if (h.colle > 0 && h.etat === 'marche') {
        y -= MAX(0, j * SIN(pas)) * 5;
      }
      if (peur && !assis) {
        const tremble = fx.reduit ? 0 : SIN(t * 38 + j) * 2.1;
        const genou = j * 4 + tremble + 1.5;
        ligne(c, j * 3, -16, genou, -9, couleur, 3);
        ligne(c, genou, -9, x, y - 5, couleur, 3);
        rond(c, genou, -9, 2, sombre ? NOIR : '#78ad93', ENCRE, 0.8);
      } else {
        ligne(c, j * (fort ? 9 : 4), -12, x, y - 5, couleur, fort ? 8 : 5);
      }

      if (h.colle > 0 && h.etat === 'marche' && !assis) {
        const bas = -v.decalage + 2;
        c.beginPath();
        c.moveTo(x - 3, y - 2);
        c.quadraticCurveTo(x - 5, (y + bas) / 2, x - 9, bas);
        c.lineTo(x + 2, bas);
        c.quadraticCurveTo(x, (y + bas) / 2, x + 3, y - 2);
        forme(c, GLU, GLU_F, 1);
        ligne(c, x + 4, y - 1, x + 1, bas, '#caff67', 1.5);
        ovale(c, x - 5, bas, 7, 2.4, GLU);
      }
      botte(c, x, y, ressort, sombre,
        esquive && v.esquive === 'pics' ? 1 : ABS(bal) * 0.3);
    }

    if (peur) {
      trouillard(c, renforce, sombre, ravi, cligne, surpris, t, fx.reduit);
    } else if (rapide) {
      fonceur(c, renforce, sombre, ravi, cligne, surpris, t, onde);
    } else if (fort) {
      costaud(c, renforce, sombre, ravi, cligne, surpris, t, h.pvMax - h.pv);
    } else {
      corpsNaif(c, renforce, sombre, onde, doute, ravi, cligne, surpris, t);
    }

    if (chute) {
      brasAffoles(c, h, t, fx.reduit);
    } else if (porte) {
      coffre(c, 13, -9, 0.88, t);
      rond(c, 5, -15, 4, PEAU, ENCRE, 1.8);
      rond(c, 22, -15, 4, PEAU, ENCRE, 1.8);
    } else if (peur && !assis) {
      bouclier(c, sombre, t, fx.reduit);
    } else {
      rond(c, fort ? 18 : 10, -15, fort ? 5 : 4,
        sombre ? NOIR : fort ? ACIER : PEAU, ENCRE, 1.7);
    }
    if (!sombre && esquive && v.esquive === 'feu') protectionEau(c, t);
  }

  function fantome(c, x, sol, haut, age, t, reduit) {
    const u = borne((age - 0.52) / 0.88);
    if (u <= 0 || u >= 1) return;
    const hauteur = MAX(0, MIN(101, sol - haut - 45));
    const y = sol - 24 - hauteur * doux(u);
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

  function mort(c, fx, p, h, v, x, sol, haut, t) {
    const age = h.t;
    const d = h.etage % 2 ? -1 : 1;
    if (h.cause === 'pics') {
      const u = borne(age / 0.96);
      const altitude = MAX(0, MIN(79, sol - haut - 60));
      const y = sol - 23 - 4 * altitude * u * (1 - u);
      const xx = x + d * 34 * u;
      if (age < 1.18) {
        c.save();
        c.translate(xx, y);
        c.rotate(fx.reduit ? 0.35 * SIN(u * PI) : TAU * 1.65 * u);
        c.scale(d, 1);
        if (age > 0.96) c.globalAlpha = borne(1 - (age - 0.96) / 0.22);
        c.translate(0, 23);
        bonhomme(c, p, h, fx, v, t, 0, false, false, false, true, false, false);
        c.restore();
      }
      if (age < 0.8) {
        for (let j = 0; j < 3; j++) {
          const a = t * 6 + j * TAU / 3;
          etoile(c, xx + COS(a) * 22, y + SIN(a) * 15, 3.5, OR, a);
        }
      }
    } else if (h.cause === 'presse' || h.cause === 'boulet') {
      const roule = h.cause === 'boulet';
      const u = doux((age - (roule ? 0.22 : 0.36)) / 0.48);
      const levee = SIN(u * PI) * (roule ? 8 : 12);
      if (age < 1.23) {
        c.save();
        c.translate(x, sol - 1 - levee);
        c.rotate(-d * 0.33 * SIN(u * PI));
        c.scale(d * ((roule ? 1.55 : 1.38) - u * 0.22),
          (roule ? 0.085 : 0.11) + u * 0.12);
        c.globalAlpha = borne((1.23 - age) / 0.25);
        bonhomme(c, p, h, fx, v, t, 0, false, false, false, true, false, false);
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
        bonhomme(c, p, h, fx, v, t, 0, false, false, true, false, false, false);
        c.restore();
      }
      if (age > 0.64) tasCendres(c, x, sol, u);
      for (let j = 0; j < 3; j++) {
        const a = (age * 1.4 + j / 3) % 1;
        c.save();
        c.globalAlpha = (1 - a) * 0.42;
        rond(c, x + SIN(a * 6 + j) * 7,
          sol - (age < 0.68 ? 43 : 10) - a * 31,
          3 + a * 5, '#9baba0');
        c.restore();
      }
    }
    fantome(c, x, sol, haut, age, t, fx.reduit);
  }

  function positionVol(v, h, p) {
    const u = borne(h.t / 1.6);
    const depart = v.departVol || placeCoffre(p, p.or);
    const entree = racine.Mechant.ecran(h.etage, h.x);
    if (u < 0.24) return entree + (depart - entree) * doux(u / 0.24);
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

  function vies(c, h, x, y, haut) {
    const n = h.pvMax;
    if (n <= 1 || x < -5 || x > 365) return;
    const w = n * 11 + 6;
    const xx = borne(x, w / 2 + 3, 357 - w / 2);
    const yy = MAX(haut + 9, y - 55);
    boite(c, xx - w / 2, yy - 7, w, 14, 7, '#092629', '#547a77', 1.2);
    for (let j = 0; j < n; j++) {
      coeur(c, xx + (j - (n - 1) / 2) * 11, yy, j < h.pv);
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

  function etoilesSonne(c, x, y, t, reduit) {
    for (let j = 0; j < 3; j++) {
      const a = j * TAU / 3 + (reduit ? 0 : t * 5);
      const xx = x + COS(a) * 17;
      const yy = y + SIN(a) * 5;
      etoile(c, xx, yy, 5, ENCRE, a);
      etoile(c, xx, yy, 4.1, j === 1 ? BLANC : OR, a);
    }
  }

  function dessinerHeros(c, fx, p, h, g, t) {
    const v = aspect(fx, h);
    const i = h.etage;
    const sol = g.sol[i];
    const haut = g.haut + i * g.h;
    const vol = h.etat === 'vole';
    const chute = h.etat === 'tombe';
    const marche = h.etat === 'marche';
    const assis = marche && h.sonne > 0;
    const type = h.type;
    let d = i % 2 ? -1 : 1;
    let x = racine.Mechant.ecran(i, h.x);
    let y = sol + (marche ? v.decalage : 0);
    let sx = 1;
    let sy = 1;
    let angle = 0;

    if (h.etat === 'mort') {
      mort(c, fx, p, h, v, x, sol, haut, t);
      return;
    }

    const doute = marche && !assis && h.pause > 0;
    const touche = marche && h.esquive > 0 && v.blessure;
    const esquive = marche && !assis && h.esquive > 0 && !touche;
    const course = (marche && !doute && !assis) || vol ? 1 : 0;
    const rythme = t * (14 + MIN(5, p.morts * 0.2)) *
      (type === 'fonceur' ? 1.35 : type === 'costaud' ? 0.8 : 1) + v.phase;

    if (chute) {
      const u = borne(h.t / 0.45);
      y = sol + g.h * (0.18 * u + 0.82 * u * u);
      angle = fx.reduit ? 0 : SIN(u * 10) * 0.15;
      sx = 1 - SIN(u * PI) * 0.08;
      sy = 1 + SIN(u * PI) * 0.1;
    } else if (vol) {
      x = positionVol(v, h, p);
      d = h.t < 0.39 ? -1 : 1;
      y -= 3 * ABS(SIN(rythme));
      if (h.t > 0.39 && h.t < 0.81) {
        y -= 13 * SIN((h.t - 0.39) / 0.42 * PI);
      }
    } else if (assis) {
      y += 7;
      angle = -0.08 + (fx.reduit ? 0 : SIN(t * 6) * 0.035);
      sy = 0.93 - 0.17 * borne(v.pose / 0.24);
      sx = 1 + 0.12 * borne(v.pose / 0.24);
    } else if (doute) {
      y -= SIN(t * 6) * 0.8;
      angle = -0.09 + 0.025 * SIN(t * 8);
      sx = 1.04;
      sy = 0.97;
    } else {
      const colle = h.colle > 0;
      y -= ABS(SIN(rythme)) * (colle ? 0.6 : type === 'costaud' ? 1.8 : h.elan ? 4 : 2.7);
      sx = 1 + 0.045 * COS(rythme * 2);
      sy = 1 - 0.045 * COS(rythme * 2);
      angle = colle ? -0.11 + 0.07 * SIN(rythme)
        : type === 'fonceur' ? 0.31
        : type === 'costaud' ? 0.035
        : h.elan ? 0.14 : 0.065;
    }

    if (esquive) {
      const u = borne(1 - h.esquive / MAX(0.001, v.dureeEsquive || h.esquive));
      if (v.esquive === 'presse') {
        const roule = SIN(PI * u);
        y -= 4 * roule;
        angle = fx.reduit ? 0.2 * roule : TAU * doux(u);
        sy = 1 - 0.39 * roule;
        sx = 1 + 0.07 * roule;
      } else if (v.esquive === 'feu') {
        y -= 13 * SIN(u * PI);
        angle = -0.12 * SIN(u * PI);
      } else {
        const saut = MIN(doux(u / 0.22), doux((1 - u) / 0.22));
        const hauteur = v.esquive === 'boulet' ? 55
          : v.esquive === 'trappe' ? 34 : 57;
        y -= MAX(0, MIN(hauteur, y - haut - 54)) * saut;
        sy = 1 + 0.11 * SIN(u * TAU);
        sx = 1 / sy;
        angle = -0.2 * SIN(u * PI);
      }
    }

    if (touche && !assis) {
      const age = MAX(0, v.dureeEsquive - h.esquive);
      const recul = 1 - doux(age / 0.28);
      angle -= recul * (fx.reduit ? 0.08 : 0.31);
      y -= recul * (fx.reduit ? 1 : 6);
      sx += recul * 0.08;
      sy -= recul * 0.09;
    }

    if (!chute) {
      c.save();
      c.globalAlpha = 0.5;
      ovale(c, x, sol - 1,
        (type === 'costaud' ? 22 : 14) - MIN(6, MAX(0, sol - y) * 0.1),
        3.3, NOIR);
      c.restore();
    }
    if (type === 'fonceur' && course && !vol && !fx.reduit && h.colle <= 0) {
      vitesse(c, x, y, d, t);
    }

    c.save();
    c.translate(x, y);
    c.scale(d, 1);
    if (touche && !fx.reduit) {
      c.globalAlpha = 0.56 + 0.44 * ABS(SIN(h.esquive * 21));
    }
    if (esquive && v.esquive === 'presse') {
      c.translate(0, -17);
      c.rotate(angle);
      c.scale(sx, sy);
      c.translate(0, 17);
    } else {
      c.rotate(angle);
      c.scale(sx, sy);
    }
    bonhomme(c, p, h, fx, v, t, course, doute, vol,
      false, touche || chute || assis || h.colle > 0,
      esquive, vol && h.t >= 0.35, assis, chute);
    c.restore();

    if (assis) {
      etoilesSonne(c, x, y - 54, t + v.phase, fx.reduit);
    } else if (touche) {
      const r = 3 + SIN(t * 15);
      for (let j = 0; j < 3; j++) {
        const a = t * 5 + j * TAU / 3;
        etoile(c, x + COS(a) * 23, y - 30 + SIN(a) * 14, r, OR, a);
      }
    }

    if (!chute && !vol) vies(c, h, x, y - (assis ? 13 : 0), haut);
    if (doute) {
      c.save();
      c.translate(x - d * (type === 'costaud' ? 27 : 20), y - 49 + SIN(t * 5));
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
    for (const q of fx.particules) {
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
        ligne(c, q.x, y, q.x - q.vx * 0.028,
          y - q.vy * 0.028, q.couleur, MAX(0.7, q.r * k));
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

  function celebration(c, fx, m, i, g, W) {
    const age = m.age;
    const sortie = doux((0.88 - age) / 0.16);
    const entree = doux(age / 0.09);
    const largeur = m.n >= 4 ? 221 : 192;
    const x = borne(m.x, largeur * 0.58, W - largeur * 0.58);
    const haut = g.haut + i * g.h;
    const y = g.sol[i] - MIN(82, (g.sol[i] - haut) * 0.55);
    const s = fx.reduit ? 1
      : 0.65 + 0.35 * entree + 0.17 * SIN(age * 19) * (1 - doux(age / 0.45));
    c.save();
    c.translate(x, y - (fx.reduit ? 0 : age * 10));
    c.rotate(fx.reduit ? 0 : -0.07 + SIN(age * 15) * 0.025);
    c.scale(s, s);
    c.globalAlpha = sortie * (fx.reduit ? 1 : MAX(0.15, entree));

    for (let j = 0; j < 14; j++) {
      const a = j * TAU / 14 + (fx.reduit ? 0 : age * 0.27);
      const r = 1 + (fx.reduit ? 0 : SIN(age * 8 + j) * 0.09);
      const xx = COS(a) * largeur * 0.51 * r;
      const yy = SIN(a) * 34 * r;
      etoile(c, xx, yy, 6.5 + 2 * SIN(j + age * 9), ENCRE, a);
      etoile(c, xx, yy, 5 + 2 * SIN(j + age * 9),
        j % 3 ? OR : BLANC, a);
    }

    c.beginPath();
    for (let j = 0; j < 32; j++) {
      const a = j * TAU / 32;
      const r = j % 2 ? 0.79 : 1;
      const xx = COS(a) * largeur * 0.49 * r;
      const yy = SIN(a) * 29 * r;
      if (!j) c.moveTo(xx, yy);
      else c.lineTo(xx, yy);
    }
    c.closePath();
    forme(c, '#e94629', ENCRE, 3.5);
    c.font = '900 35px Fredoka, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    c.lineWidth = 7;
    c.strokeStyle = ENCRE;
    c.strokeText(m.texte, 0, 3, largeur - 13);
    c.fillStyle = '#a64c20';
    c.fillText(m.texte, 0, 3, largeur - 13);
    c.lineWidth = 5;
    c.strokeText(m.texte, 0, -1, largeur - 13);
    c.fillStyle = OR;
    c.fillText(m.texte, 0, -1, largeur - 13);
    etoile(c, -largeur * 0.39, -15, 6, BLANC, age);
    etoile(c, largeur * 0.37, 13, 5, BLANC, -age);
    c.restore();
  }

  // Les zones occupées sont exprimées dans le même repère que le dessin.
  // Une bulle sans place libre reste invisible.
  function obstacles(fx, p, g) {
    const zones = [];
    const M = racine.Mechant;
    for (const P of p.pieges) {
      const haut = g.haut + P.etage * g.h;
      const sol = g.sol[P.etage];
      const gauche = P.x - P.l / 2;
      const droite = P.x + P.l / 2;
      const tem = borne(P.x, 33, 327);
      zones.push([tem - 34, haut + 5, tem + 34, haut + 31]);
      zones.push([gauche - 3, sol - 14, droite + 3, sol + 18]);
      if (P.type === 'presse') {
        zones.push([gauche - 3, haut, droite + 3, basPresse(P, haut, sol) + 4]);
      } else if (P.type === 'feu') {
        const y = sol - MIN(67, (sol - haut) * 0.49);
        zones.push([droite - 12, y - 32, droite + 59, y + 30]);
        if (actif(P)) zones.push([gauche - 3, y - 6, droite + 3, sol]);
      } else if (P.type === 'colle') {
        const y = hauteurGrenouille(haut, sol);
        zones.push([P.x - 33, y - 26, P.x + 33, y + 21]);
        if (phase(P) === 1 || actif(P)) {
          zones.push([P.x - 13, y, P.x + 13, sol]);
          zones.push([gauche - 3, sol - 23, droite + 3, sol]);
        }
      } else if (P.type === 'boulet') {
        zones.push([P.x - 30, sol - 63, P.x + 30, sol]);
        const b = M.boulet(P);
        if (b != null) {
          const x = M.ecran(P.etage, b);
          zones.push([x - M.RAYON - 3, sol - 2 * M.RAYON - 3,
            x + M.RAYON + 3, sol]);
        }
      } else if (P.type === 'pics' && phase(P) !== 0) {
        zones.push([gauche - 3, sol - 48, droite + 3, sol]);
      } else if (P.type === 'trappe') {
        zones.push([gauche - 3, sol - 5, droite + 3, sol + 42]);
      }
    }

    zones.push([265, g.sol[2] - 33, 355, g.sol[2] + 3]);
    for (const h of p.heros) {
      const v = aspect(fx, h);
      const sol = g.sol[h.etage];
      const haut = g.haut + h.etage * g.h;
      let x = M.ecran(h.etage, h.x);
      let y = sol + v.decalage;
      if (h.etat === 'vole') {
        x = positionVol(v, h, p);
        zones.push([x - 44, sol - 76, x + 44, sol + 5]);
      } else if (h.etat === 'tombe') {
        const u = borne(h.t / 0.45);
        y = sol + g.h * (0.18 * u + 0.82 * u * u);
        zones.push([x - 42, y - 64, x + 42, y + 10]);
      } else if (h.etat === 'mort') {
        zones.push([x - 55, haut, x + 55, sol + 5]);
        if (h.cause === 'pics') {
          const xx = x + (h.etage % 2 ? -34 : 34) * borne(h.t / 0.96);
          zones.push([xx - 43, haut, xx + 43, sol + 5]);
        }
      } else {
        const marge = h.esquive > 0 ? 127 : h.pvMax > 1 ? 78 : 66;
        zones.push([x - 49, y - marge, x + 49, sol + 6]);
      }
    }
    return zones;
  }

  function lignesBulle(c, b, limite) {
    if (b.mesures[limite]) return b.mesures[limite];
    const mots = b.texte.split(' ');
    const lignes = [];
    let courante = '';
    let largeur = 0;
    for (const mot of mots) {
      const essai = courante ? courante + ' ' + mot : mot;
      if (courante && c.measureText(essai).width > limite - 18) {
        lignes.push(courante);
        courante = mot;
      } else {
        courante = essai;
      }
    }
    if (courante) lignes.push(courante);
    for (const l of lignes) largeur = MAX(largeur, c.measureText(l).width);
    const resultat = {
      lignes,
      w: MIN(limite, MAX(43, Math.ceil(largeur) + 18)),
      h: lignes.length * 16 + 10
    };
    b.mesures[limite] = resultat;
    return resultat;
  }

  function placerBulle(c, b, i, ancre, zones, g, W) {
    const haut = g.haut + i * g.h;
    const sol = g.sol[i];
    let meilleur = null;
    let score = Infinity;
    for (const limite of [174, 138, 108, 84]) {
      const taille = lignesBulle(c, b, limite);
      if (taille.lignes.length > 3) continue;
      const w = taille.w;
      const h = taille.h;
      for (let y = haut + 5; y + h + 11 < sol; y += 8) {
        // Recherche des intervalles horizontaux libres sur toute la
        // hauteur de la bulle, pointe et contour compris.
        let x = 5;
        while (x + w <= W - 5) {
          let prochain = W - 5;
          let fin = x;
          for (const z of zones) {
            if (z[3] < y - 3 || z[1] > y + h + 10) continue;
            if (z[2] <= x - 3) continue;
            if (z[0] <= x + 3) fin = MAX(fin, z[2] + 4);
            else prochain = MIN(prochain, z[0] - 4);
          }
          if (fin > x) {
            x = fin;
            continue;
          }
          if (prochain - x >= w) {
            const xx = borne(ancre - w / 2, x, prochain - w);
            const cout = ABS(xx + w / 2 - ancre) * 0.45 +
              (y - haut) * 0.35 + taille.lignes.length * 12;
            if (cout < score) {
              score = cout;
              meilleur = { x: xx, y, w, h, lignes: taille.lignes };
            }
          }
          if (prochain >= W - 5) break;
          x = prochain + 5;
        }
      }
    }
    return meilleur;
  }

  function bulles(c, fx, p, g, W) {
    if (!fx.bulles.some(Boolean)) return;
    const zones = obstacles(fx, p, g);
    c.save();
    c.font = POLICE;
    c.textAlign = 'center';
    c.textBaseline = 'middle';

    for (let i = 0; i < 3; i++) {
      const b = fx.bulles[i];
      if (!b || b.age < 0 || b.age >= b.duree || fx.multiples[i]) continue;
      const h = p.heros.find(o => o.id === b.id);
      if (!h || h.etage !== i) continue;
      const ancre = borne(h.etat === 'vole'
        ? positionVol(aspect(fx, h), h, p)
        : racine.Mechant.ecran(i, h.x), 8, W - 8);
      const place = placerBulle(c, b, i, ancre, zones, g, W);
      if (!place) continue;
      const { x, y, w, h: hauteur, lignes } = place;
      const pointe = borne(ancre, x + 13, x + w - 13);
      const d = ancre >= x + w / 2 ? 1 : -1;
      const apparition = fx.reduit ? 1 : doux(b.age / 0.11);
      const sortie = fx.reduit ? 1 : doux((b.duree - b.age) / 0.14);
      c.globalAlpha = apparition * sortie;
      boite(c, x + 1, y + 3, w, hauteur, 11, '#071e21');
      boite(c, x, y, w, hauteur, 11, BLANC, ENCRE, 2.3);
      c.beginPath();
      c.moveTo(pointe - 5, y + hauteur - 1);
      c.lineTo(pointe + d * 6, y + hauteur + 7);
      c.lineTo(pointe + 5, y + hauteur - 1);
      forme(c, BLANC, ENCRE, 2);
      ligne(c, pointe - 4, y + hauteur - 1,
        pointe + 4, y + hauteur - 1, BLANC, 3);
      c.fillStyle = '#17383a';
      for (let j = 0; j < lignes.length; j++) {
        c.fillText(lignes[j], x + w / 2, y + 5 + (j + 0.5) * 16, w - 14);
      }
    }
    c.restore();
  }

  function dessiner(ctx, fx, p, W, H, t) {
    const c = ctx;
    const g = geometrie(H);
    const temps = fx.temps;
    const A = AMBIANCES[p.nuit - 1] || AMBIANCES[0];
    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    rect(c, 0, 0, W, H, A.fond);

    c.save();
    decoupe(c, 0, g.haut, W, H - g.haut);
    let dx = 0;
    let dy = 0;
    if (!fx.reduit && fx.secousse > 0) {
      const force = fx.force * borne(fx.secousse / 0.16);
      dx = SIN(temps * 153) * force;
      dy = COS(temps * 189) * force * 0.65;
    }

    // Tous les fonds précèdent les éléments qui traversent un plancher.
    for (let i = 0; i < 3; i++) {
      const haut = g.haut + i * g.h;
      const sol = g.sol[i];
      c.save();
      decoupe(c, 0, haut, W, g.h);
      c.translate(dx, dy);
      decor(c, i, haut, sol, temps, p.nuit, A);
      c.restore();
      assise(c, i, sol, A);
    }

    tresor(c, p, g.sol[2], temps);

    // Les personnages et les mécanismes passent aussi devant les bulles.
    bulles(c, fx, p, g, W);

    for (let k = 0; k < p.pieges.length; k++) {
      dessinerPiege(c, fx, p, k, g, temps);
    }

    // Un premier dessin peut précéder le premier appel à avancer.
    let ordre = fx.ordre;
    if (ordre.length !== p.heros.length ||
        ordre.some(h => !p.heros.includes(h))) {
      ordre = p.heros.slice().sort((a, b) => b.id - a.id);
    }

    for (const h of ordre) {
      if (h.etat === 'mort') dessinerHeros(c, fx, p, h, g, temps);
    }
    for (const h of ordre) {
      if (h.etat !== 'mort' && h.etat !== 'tombe') {
        dessinerHeros(c, fx, p, h, g, temps);
      }
    }
    for (const h of ordre) {
      if (h.etat === 'tombe') dessinerHeros(c, fx, p, h, g, temps);
    }

    for (const P of p.pieges) {
      if (P.type === 'boulet') boulet(c, P, g.sol[P.etage]);
    }

    effets(c, fx, g);
    for (let i = 0; i < 3; i++) {
      if (!fx.reduit && fx.flash[i] > 0) {
        c.save();
        c.globalAlpha = 0.17 * borne(fx.flash[i] / 0.09);
        rect(c, 0, g.haut + i * g.h, W, g.h, '#ffe6ad');
        c.restore();
      }
      if (fx.multiples[i]) celebration(c, fx, fx.multiples[i], i, g, W);
    }

    c.restore();
    c.restore();
  }

  racine.Dessin = { creer, evenement, avancer, dessiner, geometrie };
})(globalThis);
