(function (racine) {
  "use strict";

  const LIMITE = 400;
  const TOUR = Math.PI * 2;

  const COULEURS = [
    "#ff568e",
    "#ff9361",
    "#ffda45",
    "#83df72",
    "#48dcd8",
    "#60baff",
    "#af83ff",
    "#ff93d6"
  ];

  function creer(alea = Math.random) {
    const particules = [];

    function hasard(min, max) {
      return min + (max - min) * alea();
    }

    function entier(min, max) {
      return Math.min(max, Math.floor(hasard(min, max + 1)));
    }

    function choisir(liste) {
      return liste[entier(0, liste.length - 1)];
    }

    function ajouter(type, x, y, rayon, duree, couleur, options) {
      if (particules.length >= LIMITE) {
        particules.shift();
      }

      particules.push(Object.assign({
        type,
        x,
        y,
        rayon,
        duree,
        couleur,
        age: 0,
        vx: 0,
        vy: 0,
        gravite: 0,
        angle: 0,
        rotation: 0,
        phase: 0,
        frequence: 0,
        amplitude: 0,
        opacite: 1
      }, options));
    }

    function boum(x, y, taille, couleur) {
      const t = Math.max(0, taille);
      if (!t) return;

      // Lumière au cœur de l'impact.
      ajouter("eclair", x, y, t * 1.12, 0.19, "#fff9c9", {
        angle: hasard(0, TOUR),
        rotation: hasard(-1.5, 1.5)
      });

      ajouter("onde", x, y, t * 1.32, 0.4, "#fff8dc");

      // Le sucre se disperse en bouffées rondes.
      const nombre = entier(9, 12);

      for (let i = 0; i < nombre; i++) {
        const a = TOUR * (i + hasard(-0.25, 0.25)) / nombre;
        const vitesse = t * hasard(0.7, 1.65);

        ajouter(
          "sucre",
          x + Math.cos(a) * t * 0.13,
          y + Math.sin(a) * t * 0.1,
          t * hasard(0.2, 0.38),
          hasard(0.42, 0.72),
          choisir(["#fff4dc", "#fff9eb", "#ffd9e5", "#ffcada"]),
          {
            vx: Math.cos(a) * vitesse,
            vy: Math.sin(a) * vitesse * 0.78 - t * 0.38,
            angle: hasard(0, TOUR),
            rotation: hasard(-1.4, 1.4),
            opacite: hasard(0.78, 0.98)
          }
        );
      }

      // Petits morceaux de bonbon.
      const eclats = entier(10, 15);

      for (let i = 0; i < eclats; i++) {
        const a = TOUR * (i + hasard(-0.35, 0.35)) / eclats;
        const vitesse = t * hasard(1.45, 3.2);

        ajouter(
          "eclat",
          x,
          y,
          t * hasard(0.055, 0.125),
          hasard(0.48, 0.85),
          couleur,
          {
            vx: Math.cos(a) * vitesse,
            vy: Math.sin(a) * vitesse - t * 1.4,
            gravite: t * hasard(5.5, 8),
            angle: hasard(0, TOUR),
            rotation: hasard(-11, 11)
          }
        );
      }

      // Étoiles dorées au premier plan.
      const etoiles = entier(6, 8);

      for (let i = 0; i < etoiles; i++) {
        const a = TOUR * (i + hasard(-0.23, 0.23)) / etoiles;
        const vitesse = t * hasard(1.45, 2.75);

        ajouter(
          "etoile",
          x,
          y,
          t * hasard(0.105, 0.19),
          hasard(0.62, 0.98),
          "#ffda48",
          {
            vx: Math.cos(a) * vitesse,
            vy: Math.sin(a) * vitesse - t * 1.65,
            gravite: t * hasard(4.8, 6.8),
            angle: hasard(0, TOUR),
            rotation: hasard(3, 8) * (alea() < 0.5 ? -1 : 1),
            phase: hasard(0, TOUR)
          }
        );
      }
    }

    function pas(x, y, taille) {
      const t = Math.max(0, taille);
      if (!t) return;

      const nombre = entier(3, 4);

      for (let i = 0; i < nombre; i++) {
        const cote = i % 2 === 0 ? -1 : 1;

        ajouter(
          "sucre",
          x + cote * t * hasard(0.08, 0.28),
          y + t * hasard(-0.035, 0.035),
          t * hasard(0.11, 0.2),
          hasard(0.19, 0.32),
          choisir(["#fff6e2", "#fffbed", "#ffe1eb"]),
          {
            vx: cote * t * hasard(0.65, 1.35),
            vy: -t * hasard(0.25, 0.65),
            angle: hasard(0, TOUR),
            rotation: hasard(-1.5, 1.5),
            opacite: 0.8
          }
        );
      }
    }

    function rate(x, y, taille) {
      const t = Math.max(0, taille);
      if (!t) return;

      // Un petit nuage de déception.
      for (let i = 0; i < 7; i++) {
        const a = TOUR * (i + hasard(-0.3, 0.3)) / 7;
        const vitesse = t * hasard(0.45, 1.15);

        ajouter(
          "sucre",
          x + Math.cos(a) * t * 0.12,
          y + Math.sin(a) * t * 0.08,
          t * hasard(0.17, 0.3),
          hasard(0.42, 0.72),
          choisir(["#b4a7c7", "#c9bfd7", "#a99abf", "#d9cfe5"]),
          {
            vx: Math.cos(a) * vitesse,
            vy: Math.sin(a) * vitesse * 0.55 - t * 0.46,
            angle: hasard(0, TOUR),
            rotation: hasard(-1.25, 1.25),
            opacite: 0.86
          }
        );
      }

      // Les gouttes montent puis retombent.
      for (let i = 0; i < 5; i++) {
        const direction = (i - 2) / 2;

        ajouter(
          "goutte",
          x + direction * t * 0.12,
          y - t * 0.05,
          t * hasard(0.065, 0.105),
          hasard(0.65, 0.9),
          choisir(["#9885bb", "#ae99d2", "#8e81b4"]),
          {
            vx: t * (direction * 1.45 + hasard(-0.18, 0.18)),
            vy: -t * hasard(1.65, 2.75),
            gravite: t * hasard(7.5, 9.5)
          }
        );
      }
    }

    function fete(largeur, hauteur) {
      if (!(largeur > 0 && hauteur > 0)) return;

      const base = Math.max(2.5, Math.min(largeur, hauteur) * 0.013);

      // Départs échelonnés pour une pluie continue.
      for (let i = 0; i < 120; i++) {
        const rayon = base * hasard(0.65, 1.45);
        const depart = hasard(0, 0.68);
        const duree = hasard(2.05, 2.55);
        const y = -rayon * hasard(2, 7);
        const distance = hauteur - y + rayon * 4;
        const gravite = distance * hasard(0.12, 0.28);

        ajouter(
          alea() < 0.48 ? "vermicelle" : "confetti",
          hasard(0, largeur),
          y,
          rayon,
          duree,
          choisir(COULEURS),
          {
            age: -depart,
            vx: largeur * hasard(-0.035, 0.035),
            vy: distance / duree - gravite * duree * 0.5,
            gravite,
            angle: hasard(0, TOUR),
            rotation: hasard(2.5, 7.5) * (alea() < 0.5 ? -1 : 1),
            phase: hasard(0, TOUR),
            frequence: hasard(3, 6.5),
            amplitude: largeur * hasard(0.015, 0.055)
          }
        );
      }
    }

    function avancer(dt) {
      dt = Math.max(0, Math.min(0.05, dt));
      if (!dt) return;

      // Conservation de l'ordre sans tableau temporaire.
      let suivant = 0;

      for (let i = 0; i < particules.length; i++) {
        const p = particules[i];
        p.age += dt;

        if (p.age < p.duree) {
          particules[suivant++] = p;
        }
      }

      particules.length = suivant;
    }

    function disque(ctx, x, y, rayon, couleur) {
      ctx.fillStyle = couleur;
      ctx.beginPath();
      ctx.arc(x, y, rayon, 0, TOUR);
      ctx.fill();
    }

    function ovale(ctx, x, y, rx, ry, angle, couleur) {
      ctx.fillStyle = couleur;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, angle, 0, TOUR);
      ctx.fill();
    }

    function etoile(ctx, rayon, branches, creux, couleur) {
      ctx.fillStyle = couleur;
      ctx.beginPath();

      for (let i = 0; i < branches * 2; i++) {
        const a = i * Math.PI / branches - Math.PI / 2;
        const r = i % 2 === 0 ? rayon : rayon * creux;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      ctx.closePath();
      ctx.fill();
    }

    function rectangleDoux(ctx, x, y, largeur, hauteur, rayon, couleur) {
      const droite = x + largeur;
      const bas = y + hauteur;

      ctx.fillStyle = couleur;
      ctx.beginPath();
      ctx.moveTo(x + rayon, y);
      ctx.lineTo(droite - rayon, y);
      ctx.quadraticCurveTo(droite, y, droite, y + rayon);
      ctx.lineTo(droite, bas - rayon);
      ctx.quadraticCurveTo(droite, bas, droite - rayon, bas);
      ctx.lineTo(x + rayon, bas);
      ctx.quadraticCurveTo(x, bas, x, bas - rayon);
      ctx.lineTo(x, y + rayon);
      ctx.quadraticCurveTo(x, y, x + rayon, y);
      ctx.closePath();
      ctx.fill();
    }

    function dessinerEclair(ctx, r, u) {
      const taille = r * (0.32 + 0.68 * (1 - (1 - u) ** 4));

      disque(ctx, 0, 0, taille * 0.78, "rgba(255,235,156,0.22)");
      disque(ctx, 0, 0, taille * 0.55, "rgba(255,248,203,0.42)");
      etoile(ctx, taille, 9, 0.38, "#fff0a5");
      etoile(ctx, taille * 0.8, 9, 0.43, "#fffce4");
      disque(ctx, 0, 0, taille * 0.28, "#ffffff");
    }

    function dessinerOnde(ctx, r, u) {
      const rayon = r * (0.15 + 0.85 * (1 - (1 - u) ** 3));
      const trait = r * (0.012 + 0.065 * (1 - u));

      ctx.beginPath();
      ctx.arc(0, 0, rayon, 0, TOUR);
      ctx.strokeStyle = "rgba(255,181,199,0.48)";
      ctx.lineWidth = trait * 2.3;
      ctx.stroke();

      ctx.strokeStyle = "#fff9df";
      ctx.lineWidth = trait;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, rayon, Math.PI * 1.05, Math.PI * 1.72);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = trait * 0.55;
      ctx.stroke();
    }

    function dessinerSucre(ctx, r, couleur, u) {
      const taille = r * (0.22 + 0.92 * (1 - (1 - u) ** 3));

      // Volumes superposés et reflets doux.
      disque(ctx, 0, taille * 0.12, taille, couleur);
      disque(ctx, -taille * 0.52, 0, taille * 0.58, couleur);
      disque(ctx, taille * 0.48, -taille * 0.12, taille * 0.65, couleur);
      disque(ctx, -taille * 0.12, -taille * 0.42, taille * 0.65, couleur);

      ovale(
        ctx,
        0,
        taille * 0.51,
        taille * 0.74,
        taille * 0.39,
        0,
        "rgba(139,76,127,0.09)"
      );

      ovale(
        ctx,
        -taille * 0.22,
        -taille * 0.43,
        taille * 0.54,
        taille * 0.34,
        -0.32,
        "rgba(255,255,255,0.43)"
      );

      disque(
        ctx,
        -taille * 0.49,
        -taille * 0.5,
        taille * 0.15,
        "rgba(255,255,255,0.55)"
      );
    }

    function dessinerEtoile(ctx, r, phase) {
      const taille = r * (0.94 + Math.sin(phase) * 0.06);

      ctx.save();
      ctx.translate(0, taille * 0.13);
      etoile(ctx, taille * 1.04, 5, 0.53, "#e78925");
      ctx.restore();

      etoile(ctx, taille * 1.04, 5, 0.53, "#ffb72c");
      etoile(ctx, taille * 0.91, 5, 0.53, "#ffdf51");
      etoile(ctx, taille * 0.63, 5, 0.56, "#ffed83");

      ovale(
        ctx,
        -taille * 0.18,
        -taille * 0.25,
        taille * 0.23,
        taille * 0.105,
        -0.55,
        "#fffbd7"
      );

      disque(ctx, taille * 0.12, -taille * 0.41, taille * 0.07, "#ffffff");
    }

    function dessinerEclat(ctx, r, couleur) {
      ctx.fillStyle = couleur;
      ctx.beginPath();
      ctx.moveTo(-r * 0.9, -r * 0.28);
      ctx.quadraticCurveTo(-r * 0.82, -r, -r * 0.18, -r);
      ctx.lineTo(r * 0.78, -r * 0.55);
      ctx.quadraticCurveTo(r * 1.08, 0, r * 0.65, r * 0.66);
      ctx.lineTo(-r * 0.05, r);
      ctx.quadraticCurveTo(-r * 0.92, r * 0.8, -r * 0.9, -r * 0.28);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(85,22,82,0.22)";
      ctx.beginPath();
      ctx.moveTo(-r * 0.84, r * 0.18);
      ctx.lineTo(-r * 0.06, r * 0.53);
      ctx.lineTo(r * 0.76, r * 0.13);
      ctx.lineTo(r * 0.65, r * 0.66);
      ctx.lineTo(-r * 0.05, r);
      ctx.closePath();
      ctx.fill();

      ovale(ctx, -r * 0.23, -r * 0.48, r * 0.48, r * 0.2, -0.28,
        "rgba(255,255,255,0.68)");
      disque(ctx, r * 0.34, -r * 0.29, r * 0.1, "#ffffff");
    }

    function dessinerGoutte(ctx, r, couleur) {
      ctx.fillStyle = couleur;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.65);
      ctx.bezierCurveTo(
        r * 0.32, -r * 0.86,
        r, -r * 0.28,
        r, r * 0.25
      );
      ctx.bezierCurveTo(
        r, r * 1.55,
        -r, r * 1.55,
        -r, r * 0.25
      );
      ctx.bezierCurveTo(
        -r, -r * 0.28,
        -r * 0.32, -r * 0.86,
        0, -r * 1.65
      );
      ctx.closePath();
      ctx.fill();

      ovale(ctx, r * 0.11, r * 0.64, r * 0.65, r * 0.33, -0.12,
        "rgba(71,46,116,0.2)");
      ovale(ctx, -r * 0.35, -r * 0.19, r * 0.22, r * 0.43, 0.37,
        "rgba(255,255,255,0.72)");
      disque(ctx, -r * 0.25, r * 0.43, r * 0.11, "#ffffff");
    }

    function dessinerConfetti(ctx, p, temps) {
      const r = p.rayon;
      const face = Math.sin(p.phase + temps * p.frequence * 1.65);
      const vermicelle = p.type === "vermicelle";
      const largeur = r * (vermicelle ? 0.82 : 1.65);
      const hauteur = r * (vermicelle ? 3.15 : 2.25);
      const arrondi = vermicelle ? largeur * 0.5 : r * 0.24;

      // Rotation sur la tranche.
      ctx.scale(0.16 + 0.84 * Math.abs(face), 1);

      rectangleDoux(
        ctx,
        -largeur / 2,
        -hauteur / 2,
        largeur,
        hauteur,
        arrondi,
        p.couleur
      );

      rectangleDoux(
        ctx,
        -largeur * 0.37,
        -hauteur * 0.41,
        largeur * 0.26,
        hauteur * 0.68,
        largeur * 0.12,
        face > 0
          ? "rgba(255,255,255,0.57)"
          : "rgba(255,255,255,0.23)"
      );

      rectangleDoux(
        ctx,
        largeur * 0.15,
        -hauteur * 0.32,
        largeur * 0.25,
        hauteur * 0.71,
        largeur * 0.11,
        "rgba(90,35,100,0.17)"
      );
    }

    function dessiner(ctx) {
      if (!particules.length) return;

      ctx.save();

      try {
        const alphaInitial = ctx.globalAlpha;

        ctx.lineJoin = "round";
        ctx.lineCap = "round";

        for (let i = 0; i < particules.length; i++) {
          const p = particules[i];
          const temps = p.age;

          if (temps < 0) continue;

          const u = temps / p.duree;
          const reste = 1 - u;
          const sucre = p.type === "sucre";
          const fete = p.type === "confetti" || p.type === "vermicelle";

          // Les nuages ralentissent en gonflant.
          const trajet = sucre
            ? temps * (1 - 0.42 * u)
            : temps;

          let x = p.x + p.vx * trajet;
          const y = p.y + p.vy * trajet + 0.5 * p.gravite * temps * temps;

          if (fete) {
            x += p.amplitude * Math.sin(p.phase + temps * p.frequence);
          }

          let alpha = p.opacite;
          let rayon = p.rayon;

          switch (p.type) {
            case "eclair":
              alpha *= reste * reste;
              break;

            case "onde":
              alpha *= reste;
              break;

            case "sucre":
              alpha *= 1 - u * u;
              break;

            case "confetti":
            case "vermicelle":
              alpha *= Math.min(1, reste * 10);
              break;

            default:
              alpha *= Math.min(1, reste * 3.6);
              rayon *= Math.min(1, reste * 4.5);
              break;
          }

          if (alpha <= 0 || rayon <= 0) continue;

          ctx.save();

          try {
            ctx.globalAlpha = alphaInitial * alpha;
            ctx.translate(x, y);

            if (p.type === "goutte") {
              const vitesseY = p.vy + p.gravite * temps;
              ctx.rotate(-Math.atan2(p.vx, vitesseY));
            } else {
              ctx.rotate(p.angle + p.rotation * temps);
            }

            switch (p.type) {
              case "eclair":
                dessinerEclair(ctx, rayon, u);
                break;

              case "onde":
                dessinerOnde(ctx, rayon, u);
                break;

              case "sucre":
                dessinerSucre(ctx, rayon, p.couleur, u);
                break;

              case "etoile":
                dessinerEtoile(ctx, rayon, p.phase + temps * 14);
                break;

              case "eclat":
                dessinerEclat(ctx, rayon, p.couleur);
                break;

              case "goutte":
                dessinerGoutte(ctx, rayon, p.couleur);
                break;

              case "confetti":
              case "vermicelle":
                dessinerConfetti(ctx, p, temps);
                break;
            }
          } finally {
            ctx.restore();
          }
        }
      } finally {
        ctx.restore();
      }
    }

    function vide() {
      return particules.length === 0;
    }

    function vider() {
      particules.length = 0;
    }

    return {
      boum,
      pas,
      rate,
      fete,
      avancer,
      dessiner,
      vide,
      vider
    };
  }

  racine.Effets = { creer };
})(globalThis);
