// Règles et textes du Dernier Train, sans affichage. Une graine donne toujours la même nuit.
(function (racine) {
  const DATE = '14 janvier';
  // dit : première phrase (nom + un fait à retenir) ; vrai / faux : phrase dans le wagon, à la fin.
  const GENS = {
    odile: { nom: 'Odile Marchand', bagage: '1 panier, 1 oie', dit: 'Odile Marchand. Ma petite-fille Lison monte aux Aulnes. Gardez-lui une place !', vrai: 'Ma petite-fille a encore grandi, vous avez vu ?', faux: 'J’ai hâte de serrer mon petit-fils Louis.' },
    lison: { nom: 'Lison Marchand', bagage: '1 ours', dit: 'Je m’appelle Lison. Lui, c’est Capitaine. Je vais chez ma mamie Odile.', vrai: 'Capitaine dit qu’il n’a même pas eu peur.', faux: 'Monsieur Biscuit dit qu’il n’a même pas eu peur.' },
    sorel: { nom: 'Jeanne Sorel', bagage: '1 trousse', dit: 'Docteur Jeanne Sorel. On m’attend à Montclair pour une naissance.', vrai: 'Pourvu que le bébé m’attende encore un peu.', faux: 'Pourvu que l’enterrement ne commence pas sans moi.' },
    anselme: { nom: 'Anselme Marchand', bagage: 'aucun', dit: 'Anselme Marchand, contrôleur. J’attends ce train depuis vingt ans.', },
    firmin: { nom: 'Firmin Lacaze', bagage: '1 valise', dit: 'Firmin Lacaze. Ma sœur tient la boulangerie de Montclair, une merveille !', vrai: 'Ma sœur aura gardé du pain chaud.', faux: 'Ma sœur aura déjà fermé sa pharmacie.' },
    eleonore: { nom: 'Éléonore Duval', bagage: '1 carton à chapeau', dit: 'Éléonore Duval. Je chante ce soir à Montclair, dans ma robe bleue.', vrai: 'Ma robe bleue sera toute froissée.', faux: 'Ma robe rouge sera toute froissée.' },
    basile: { nom: 'Basile Kerven', bagage: '1 sac', dit: 'Basile Kerven. Douze ans de mer. Je rentre voir mes deux filles.', vrai: 'Mes filles ne vont pas me reconnaître.', faux: 'Mon fils ne va pas me reconnaître.' },
    casimir: { nom: 'Casimir Roche', bagage: '1 violon', dit: 'Casimir Roche. J’ai une audition demain, avec le violon de mon grand-père.', vrai: 'Grand-père jouait cet air-là, le soir.', faux: 'C’est ma mère qui m’a acheté ce violon.' },
    aristide: { nom: 'Aristide Blum', bagage: '1 pendule', dit: 'Aristide Blum, horloger. Ma pendule retarde de sept minutes. Toujours sept.', vrai: 'Sept minutes de retard. Fidèle au poste.', faux: 'Ma pendule n’a jamais eu une seconde de retard.' },
    vasseur: { nom: 'Irma Vasseur', bagage: '1 cage', dit: 'Irma Vasseur, voyante. Mon corbeau s’est envolé hier. Sa cage l’attend.', vrai: 'Mon corbeau reviendra. Je l’ai vu.', faux: 'Mon canari reviendra. Je l’ai vu.' },
  };
  const FIGURANTS = ['firmin', 'eleonore', 'basile', 'casimir', 'aristide', 'vasseur'];
  const GARES = [
    { nom: 'Valombre', heure: '23 h 47', regle: 'Regarde la date du billet', detail: 'Ce soir, on est le 14 janvier. Si le billet a une autre date, le voyageur reste sur le quai.' },
    { nom: 'Les Aulnes', heure: '0 h 31', regle: 'Regarde aussi le bagage', detail: 'Le billet dit ce que le voyageur doit porter. S’il porte autre chose, refuse.' },
    { nom: 'Pont-Noir', heure: '1 h 58', regle: 'Regarde aussi la buée', detail: 'Des Ombres se déguisent en voyageurs. Elles ne respirent pas : pas de buée devant la bouche. Refuse-les.' },
    { nom: 'La Halte', heure: '3 h 33', regle: 'Date, bagage, buée', detail: 'Toutes les règles comptent. Sauf, peut-être, pour quelqu’un qui attend ce train depuis vingt ans…' },
  ];
  const FINS = {
    noir: { titre: 'La dernière lampe', texte: 'La dernière lampe s’éteint. Dans le noir, les Ombres prennent les places libres. Demain, un autre contrôleur ouvrira ton carnet.' },
    ombre: { titre: 'Un voyageur de trop', texte: 'Tu as accusé un vivant. À Montclair, l’Ombre descend parmi les autres et te souhaite une bonne journée.' },
    aube: { titre: 'Montclair, 6 h 12', texte: 'L’Ombre se défait comme de la fumée et rend le visage volé. Le soleil se lève. Tout le monde descend.' },
    retrouvailles: { titre: 'Vingt ans de retard', texte: 'L’Ombre a disparu. Sur le quai, Anselme ôte sa casquette. Odile lâche son panier. L’oie, elle, n’est pas surprise.' },
  };

  function hasard(graine) { let a = graine >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const tire = (n, l) => l[Math.floor(n.alea() * l.length)];
  const melange = (n, l) => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(n.alea() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

  function voyageur(n, id, triche = null) {
    const g = GENS[id], billet = { nom: g.nom, date: DATE, bagage: g.bagage };
    if (triche === 'date') billet.date = tire(n, ['13 janvier', '14 février', '4 janvier', '15 janvier']);
    if (triche === 'bagage') billet.bagage = tire(n, FIGURANTS.filter((x) => x !== id).map((x) => GENS[x].bagage));
    return { id, triche, billet, dit: g.dit, souffle: triche !== 'ombre', eclaire: false };
  }
  const aBord = (n, id) => n.bord.some((v) => v.id === id);

  /** guide : première nuit, où l'ordre des voyageurs suit les conseils. */
  function creer(graine, guide = false) {
    const n = { graine, guide, alea: hasard(graine), lampes: 3, huile: 3, gare: 0, file: [], rang: 0, bord: [], dernier: null, phase: 'gare', fin: null };
    n.figurants = melange(n, FIGURANTS); remplir(n); return n;
  }
  function remplir(n) {
    const f = n.figurants, ordre = (l) => (n.guide ? l : melange(n, l)); n.rang = 0;
    if (n.gare === 0) n.file = [voyageur(n, 'odile'), ...ordre([voyageur(n, f[0], 'date'), voyageur(n, f[1])])];
    if (n.gare === 1) n.file = ordre([voyageur(n, 'sorel'), voyageur(n, f[2], 'bagage'), voyageur(n, 'lison')]);
    if (n.gare === 2) {
      const double = aBord(n, 'sorel'), s = voyageur(n, 'sorel', double ? 'ombre' : null); s.double = double;
      if (!double) s.dit = 'Encore vous ! Une charrette m’a menée ici. On m’attend toujours pour une naissance.';
      n.file = [...ordre([voyageur(n, f[3], 'ombre'), voyageur(n, f[4])]), s];
    }
    if (n.gare === 3) { const a = voyageur(n, 'anselme'); a.billet.date = '14 janvier, il y a 20 ans'; n.file = [voyageur(n, f[5], tire(n, [null, 'ombre', 'date', 'bagage'])), a]; }
  }
  const actuel = (n) => (n.phase === 'quai' ? n.file[n.rang] : null);
  const ouvrir = (n) => { if (n.phase === 'gare') n.phase = 'quai'; };
  /** Éclaire un voyageur : dit si c'est une Ombre. Coûte une goutte d'huile, une seule fois par personne. */
  function eclairer(n, v) { if (!v.eclaire) { if (n.huile < 1) return null; n.huile--; v.eclaire = true; } return v.triche === 'ombre' || (n.phase === 'finale' && v.id === n.ombre); }

  const cause = (v) => (v.triche === 'date' ? `Le billet était du ${v.billet.date}.` : v.triche === 'bagage' ? `Le billet disait « ${v.billet.bagage} ».` : v.double ? 'C’était une Ombre : la vraie est déjà à bord.' : 'C’était une Ombre : pas de buée.');
  /** Rend la réponse à montrer tout de suite. carte : à lire tranquillement, avec un bouton. */
  function decider(n, monte) {
    const v = actuel(n); if (!v) return null; const libre = v.id === 'anselme', juste = libre || monte === !v.triche;
    if (monte && !v.triche) n.bord.push(v); if (!juste) n.lampes--;
    const e = { id: v.id, juste, ombre: v.triche === 'ombre', carte: !juste, texte: '' };
    if (libre) { e.carte = true; e.texte = monte ? 'Anselme s’assoit enfin. « Il y a une Ombre à bord, petit. Je t’aiderai. »' : 'Anselme salue le train de la main, comme il y a vingt ans.'; }
    else if (v.triche) e.texte = cause(v);
    else if (!juste) e.texte = `${GENS[v.id].nom.split(' ')[0]} pouvait monter : tout était en règle.`;
    else if (v.id === 'odile') { e.carte = true; e.texte = 'Odile te montre une photo. « Mon mari, Anselme. Il était contrôleur, comme vous. Il a disparu sur cette ligne, il y a vingt ans. »'; }
    else e.texte = 'Tout était en règle.';
    n.dernier = e; if (n.lampes < 1) finir(n, 'noir'); else if (++n.rang >= n.file.length) avancer(n);
    return e;
  }
  function avancer(n) {
    if (++n.gare < GARES.length) { n.phase = 'gare'; remplir(n); return; }
    n.phase = 'finale'; n.suspects = melange(n, n.bord.filter((v) => v.id !== 'anselme')); n.suspects.forEach((v) => { v.eclaire = false; });
    n.ombre = tire(n, n.suspects).id; const autres = n.suspects.filter((v) => v.id !== n.ombre);
    n.innocent = aBord(n, 'anselme') && autres.length ? tire(n, autres).id : null;
  }
  const parole = (n, v) => GENS[v.id][v.id === n.ombre ? 'faux' : 'vrai'];
  function accuser(n, id) { if (n.phase === 'finale') finir(n, id !== n.ombre ? 'ombre' : aBord(n, 'anselme') && aBord(n, 'odile') ? 'retrouvailles' : 'aube'); }
  function finir(n, fin) { n.phase = 'fin'; n.fin = fin; n.etoiles = fin === 'noir' || fin === 'ombre' ? 0 : 1 + (n.lampes === 3) + (fin === 'retrouvailles'); }
  racine.Train = { DATE, GENS, GARES, FINS, creer, actuel, ouvrir, eclairer, decider, parole, accuser, aBord };
})(globalThis);
