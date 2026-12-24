// Règles du jeu, sans affichage : sommeil du monstre, gestes reconnus, ordres. Testé par tests/moteur.test.mjs.
(function (racine) {
  // Seuil : secousse (m/s²) que le monstre supporte sans broncher.
  const SENSIBILITES = { doux: 2.4, normal: 1.7, nerveux: 1.2 };

  class Sommeil {
    constructor(sensibilite = 'normal') {
      this.base = SENSIBILITES[sensibilite] ?? SENSIBILITES.normal;
      this.agitation = 0; // 0 = dort, 100 = réveillé
      this.niveau = 0;
      this.reve = false;
      this.sourd = 0; // secondes pendant lesquelles on ignore le capteur (appui sur l'écran, vibration)
    }
    get seuil() { return Math.max(0.7, this.base * 0.93 ** this.niveau) * (this.reve ? 0.55 : 1); }
    ignorer(s) { this.sourd = Math.max(this.sourd, s); }
    secousse(a, dt) {
      if (this.sourd > 0) return;
      const trop = a - this.seuil;
      if (trop > 0) this.monter(Math.min(300, 11 * trop ** 1.4) * dt);
    }
    monter(n) { this.agitation = Math.min(100, this.agitation + n); }
    temps(dt) {
      this.sourd = Math.max(0, this.sourd - dt);
      if (this.agitation < 100) this.agitation = Math.max(0, this.agitation - 5 * dt);
    }
    get reveille() { return this.agitation >= 100; }
  }

  // Oreille : volume en dB (0 = maximum du micro). On compare au bruit habituel de la pièce.
  const ECOUTES = { // marge au-dessus de la pièce, volume minimal, sévérité
    rire: [12, -50, 7], // au moindre rire
    normal: [30, -22, 4.5], // parler normalement passe, rire fort ou crier non
    voix: [36, -14, 8], // l'ordre demande de parler : seuls les cris comptent
  };
  class Oreille {
    constructor() { this.piece = null; }
    /** Points d'agitation à ajouter pour ce volume pendant dt secondes. */
    entendre(db, dt, mode = 'normal') {
      db = Math.max(-90, db);
      if (this.piece == null) this.piece = db;
      const [marge, mini, force] = ECOUTES[mode] ?? ECOUTES.normal;
      const trop = db - Math.max(this.piece + marge, mini);
      // La pièce s'apprend vite quand c'est calme, lentement quand c'est bruyant.
      this.piece += (db - this.piece) * Math.min(1, (db < this.piece ? 4 : 0.12) * dt);
      return trop > 0 ? Math.min(20, trop) * force * dt : 0;
    }
  }

  // Repère : écran vers le ciel z = +9,8 ; téléphone debout y = +9,8.
  const tenir = (test, duree) => () => {
    let t = 0;
    return (m) => { t = test(m) ? t + m.dt : Math.max(0, t - 2 * m.dt); return Math.min(1, t / duree); };
  };
  const GESTES = {
    immobile: tenir((m) => m.z > 8.6 && m.a < 0.9, 4),
    ventre: tenir((m) => m.z < -8, 3),
    debout: tenir((m) => m.y > 8.3, 3),
    tete: tenir((m) => m.y < -8.3, 3),
    cote: tenir((m) => Math.abs(m.x) > 8.3, 3),
    tour: () => {
      let avant = null, somme = 0;
      return (m) => {
        if (m.cap == null) return 0;
        if (avant != null) somme += ((m.cap - avant + 540) % 360) - 180;
        avant = m.cap;
        return Math.min(1, Math.abs(somme) / 330);
      };
    },
    berce: () => {
      let sens = 0, n = 0;
      return (m) => {
        const s = m.x > 3 ? 1 : m.x < -3 ? -1 : 0;
        if (s && s !== sens) { sens = s; n++; }
        return Math.min(1, n / 6);
      };
    },
    roulade: () => {
      const vus = new Set();
      return (m) => {
        if (m.x > 7) vus.add('d'); else if (m.x < -7) vus.add('g');
        if (m.z < -7) vus.add('b');
        const fini = vus.size === 3 && m.z > 7;
        return fini ? 1 : vus.size * 0.3;
      };
    },
  };

  // geste : reconnu par le capteur. Sans geste : ce sont les amis qui jugent. temps en secondes.
  const ORDRES = [
    { texte: 'Couche-moi à plat et ne bouge plus.', geste: 'immobile', temps: 14 },
    { texte: 'Mets-moi sur le ventre, l’écran vers le sol.', geste: 'ventre', temps: 14 },
    { texte: 'Tiens-moi debout, bien droit.', geste: 'debout', temps: 12 },
    { texte: 'Tiens-moi la tête en bas.', geste: 'tete', temps: 12 },
    { texte: 'Couche-moi sur le côté.', geste: 'cote', temps: 12 },
    { texte: 'Garde-moi à plat et fais un tour complet sur toi-même.', geste: 'tour', temps: 18 },
    { texte: 'Berce-moi : penche-moi à gauche, puis à droite, trois fois.', geste: 'berce', temps: 18 },
    { texte: 'Fais-moi faire une roulade complète, tout doucement.', geste: 'roulade', temps: 20 },
    { texte: 'Fais-moi passer derrière ton dos, d’une main à l’autre.', pose: 'dos', temps: 16 },
    { texte: 'Lève-toi, puis rassieds-toi.', pose: 'leve', temps: 14 },
    { texte: 'Tiens-moi au-dessus de ta tête et compte jusqu’à cinq.', ecoute: 'voix', pose: 'haut', temps: 16 },
    { texte: 'Fais cinq pas en me gardant bien à plat.', pose: 'pas', temps: 18 },
    { texte: 'Tiens-moi avec deux doigts et récite l’alphabet jusqu’à J.', ecoute: 'voix', pose: 'doigts', temps: 18 },
    { texte: 'Fais-moi passer sous ta jambe.', pose: 'jambe', temps: 16 },
    { texte: 'Pose-moi à plat sur le dos de ta main et compte jusqu’à cinq.', ecoute: 'voix', pose: 'main', temps: 18 },
    { texte: 'Tiens-toi sur une jambe et compte jusqu’à sept.', ecoute: 'voix', pose: 'unpied', temps: 18 },
    { texte: 'Chante-moi une berceuse. Si tu ris, je me réveille.', rire: true, ecoute: 'voix', pose: 'chante', temps: 20 },
    { texte: 'Échange ta place avec la personne à ta gauche.', pose: 'place', temps: 18 },
    { texte: 'Garde-moi dans une main et touche ton pied avec l’autre.', pose: 'pied', temps: 14 },
    { texte: 'Raconte-moi ta journée en chuchotant.', ecoute: 'voix', pose: 'chuchote', temps: 20 },
    { texte: 'Tiens-moi entre tes deux poignets, sans les doigts.', pose: 'poignets', temps: 16 },
    { texte: 'Fais ta pire grimace à la personne en face. Si tu ris, je me réveille.', rire: true, ecoute: 'rire', pose: 'grimace', temps: 16 },
    { texte: 'Tout le monde glisse un doigt sous moi. Soulevez-moi ensemble.', pose: 'tous', temps: 22, min: 3 },
    { texte: 'Mets-toi à genoux, puis relève-toi.', pose: 'genoux', temps: 18 },
  ];

  /** Pioche sans répétition : le paquet n'est remélangé que vide. */
  function paquet({ solo, joueurs = 1, sansCap = false }, hasard = Math.random) {
    const choix = ORDRES.filter((o) => (!solo || o.geste) && !(sansCap && o.geste === 'tour') && joueurs >= (o.min ?? 1));
    let tas = [], dernier = null;
    return () => {
      if (!tas.length) {
        tas = choix.map((o) => [hasard(), o]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
        if (tas.at(-1) === dernier) tas.unshift(tas.pop());
      }
      return (dernier = tas.pop());
    };
  }

  racine.Moteur = { Sommeil, Oreille, ECOUTES, GESTES, ORDRES, SENSIBILITES, paquet };
})(globalThis);
