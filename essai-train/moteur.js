// Règles et textes du Dernier Train, sans affichage. Une graine donne toujours la même nuit.
(function (racine) {
  const DATE = '14 janvier', TERMINUS = 'Montclair', LIGNE = ['Valombre', 'Les Aulnes', 'Pont-Noir', 'Montclair'];
  // dit : première phrase (nom + un fait à retenir) ; q : réponse à une question ; vrai / faux : phrase dans le wagon, à la fin.
  const GENS = {
    odile: { nom: 'Odile Marchand', bagage: '1 panier, 1 oie', dit: 'Odile Marchand. Ma petite-fille Lison monte aux Aulnes. Gardez-lui une place !', q: 'L’oie ? Elle a voyagé plus que vous, jeune homme.', vrai: 'Ma petite-fille a encore grandi, vous avez vu ?', faux: 'J’ai hâte de serrer mon petit-fils Louis.', refus: 'Odile reste sur le quai, son oie dans les bras. Son billet était bon.' },
    lison: { nom: 'Lison Marchand', bagage: '1 ours', dit: 'Je m’appelle Lison. Lui, c’est Capitaine. Mamie Odile doit être dans le train.', q: 'Capitaine dit que vous avez l’air gentil.', vrai: 'Capitaine dit qu’il n’a même pas eu peur.', faux: 'Monsieur Biscuit dit qu’il n’a même pas eu peur.', refus: 'Lison regarde partir le train où sa grand-mère l’attend.' },
    sorel: { nom: 'Jeanne Sorel', bagage: '1 trousse', dit: 'Docteur Jeanne Sorel. On m’attend à Montclair pour une naissance.', q: 'Des jumeaux, peut-être. Alors, on se dépêche ?', vrai: 'Pourvu que le bébé m’attende encore un peu.', faux: 'Pourvu que l’enterrement ne commence pas sans moi.', refus: 'Le docteur Sorel court derrière le train, sa trousse à la main. Son billet était bon.' },
    anselme: { nom: 'Anselme Marchand', bagage: 'aucun', dit: 'Anselme Marchand, contrôleur. J’attends ce train depuis vingt ans.', q: 'Dites-moi seulement… Odile fait-elle toujours voyager ses oies ?' },
    firmin: { nom: 'Firmin Lacaze', bagage: '1 valise', dit: 'Firmin Lacaze. Ma sœur tient la boulangerie de Montclair, une merveille !', q: 'Des brosses ! Je vends des brosses. Vous en voulez une ?', vrai: 'Ma sœur aura gardé du pain chaud.', faux: 'Ma sœur aura déjà fermé sa pharmacie.' },
    eleonore: { nom: 'Éléonore Duval', bagage: '1 carton à chapeau', dit: 'Éléonore Duval. Je chante ce soir à Montclair, dans ma robe bleue.', q: 'Vous ne m’avez jamais entendue ? Mon pauvre ami.', vrai: 'Ma robe bleue sera toute froissée.', faux: 'Ma robe rouge sera toute froissée.' },
    basile: { nom: 'Basile Kerven', bagage: '1 sac', dit: 'Basile Kerven. Douze ans de mer. Je rentre voir mes deux filles.', q: 'Ça tangue moins qu’un bateau, votre affaire ?', vrai: 'Mes filles ne vont pas me reconnaître.', faux: 'Mon fils ne va pas me reconnaître.' },
    casimir: { nom: 'Casimir Roche', bagage: '1 violon', dit: 'Casimir Roche. J’ai une audition demain, avec le violon de mon grand-père.', q: 'Si je joue dans le wagon, ça gêne quelqu’un ?', vrai: 'Grand-père jouait cet air-là, le soir.', faux: 'C’est ma mère qui m’a acheté ce violon.' },
    aristide: { nom: 'Aristide Blum', bagage: '1 pendule', dit: 'Aristide Blum, horloger. Ma pendule retarde de sept minutes. Toujours sept.', q: 'Votre train aussi retarde. Mais lui, c’est irrégulier.', vrai: 'Sept minutes de retard. Fidèle au poste.', faux: 'Ma pendule n’a jamais eu une seconde de retard.' },
    vasseur: { nom: 'Irma Vasseur', bagage: '1 cage', dit: 'Irma Vasseur, voyante. Mon corbeau s’est envolé hier. Sa cage l’attend.', q: 'Je sais déjà si vous me laissez monter. Mais je ne dirai rien.', vrai: 'Mon corbeau reviendra. Je l’ai vu.', faux: 'Mon canari reviendra. Je l’ai vu.' },
  };
  const FIGURANTS = ['firmin', 'eleonore', 'basile', 'casimir', 'aristide', 'vasseur'];
  const TRICHE = {
    date: { q: 'Hier, aujourd’hui… avec toute cette neige, on perd le compte.', cause: 'Son billet n’était pas du 14 janvier.' },
    trajet: { q: 'C’est la bonne direction, non ? On me l’a assuré.', cause: 'Sa gare d’arrivée n’est pas sur la ligne.' },
    bagage: { q: 'Mon bagage ? J’ai… échangé avec quelqu’un.', cause: 'Son bagage n’était pas celui du billet.' },
    nom: { q: 'Ce billet est à un ami. Enfin, à moi. C’est pareil.', cause: 'Le nom du billet n’était pas le sien.' },
    ombre: { q: 'Quelle douce soirée. Je n’ai pas froid du tout.', cause: 'Aucun souffle ne sortait de sa bouche.' },
    seule: { q: 'Mamie n’est pas là ? Alors je vais l’attendre au chaud.', cause: 'Sa grand-mère n’était pas dans le train.' },
  };
  const GARES = [
    { nom: 'Valombre', heure: '23 h 47', regle: 'Vérifie la date et la gare d’arrivée.', detail: 'Nous sommes le 14 janvier. Le train va jusqu’à Montclair.' },
    { nom: 'Les Aulnes', heure: '0 h 31', regle: 'Compare le nom et le bagage.', detail: 'Le billet doit dire la même chose que le voyageur. Un enfant ne voyage pas sans sa famille.' },
    { nom: 'Pont-Noir', heure: '1 h 58', regle: 'Regarde leur souffle.', detail: 'Les Ombres volent des visages, mais elles ne respirent pas. Par ce froid, un vivant fait de la buée.' },
    { nom: 'La Halte', heure: '3 h 33', regle: 'Cette gare n’est sur aucune carte.', detail: 'Le carnet n’a plus de règle pour toi. Souviens-toi de ce qu’on t’a dit.' },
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
    const g = GENS[id], billet = { nom: g.nom, vers: TERMINUS, date: DATE, bagage: g.bagage };
    if (triche === 'date') billet.date = tire(n, ['13 janvier', '14 février', '4 janvier', '15 janvier']);
    if (triche === 'trajet') billet.vers = tire(n, ['Sainte-Rive', 'Port-Clément', 'Montbrun']);
    if (triche === 'bagage') billet.bagage = tire(n, FIGURANTS.filter((x) => x !== id).map((x) => GENS[x].bagage));
    if (triche === 'nom') billet.nom = tire(n, ['Hector Villard', 'Rose Lantier', 'Camille Orsay', 'Paul Ferrand']);
    return { id, triche, billet, dit: g.dit, reponse: triche ? TRICHE[triche].q : g.q, souffle: triche !== 'ombre', eclaire: false };
  }
  const aBord = (n, id) => n.bord.some((v) => v.id === id);

  function creer(graine) {
    const n = { graine, alea: hasard(graine), lampes: 3, huile: 3, gare: 0, file: [], rang: 0, bord: [], decisions: [], evenements: [], phase: 'gare', fin: null };
    n.figurants = melange(n, FIGURANTS); remplir(n); return n;
  }
  function remplir(n) {
    const f = n.figurants; n.rang = 0; n.decisions = [];
    if (n.gare === 0) n.file = [voyageur(n, 'odile'), ...melange(n, [voyageur(n, f[0], tire(n, ['date', 'trajet'])), voyageur(n, f[1])])];
    if (n.gare === 1) n.file = melange(n, [voyageur(n, 'sorel'), voyageur(n, 'lison', aBord(n, 'odile') ? null : 'seule'), voyageur(n, f[2], tire(n, ['bagage', 'nom']))]);
    if (n.gare === 2) {
      const double = aBord(n, 'sorel'), s = voyageur(n, 'sorel', double ? 'ombre' : null);
      s.dit = double ? 'Docteur Jeanne Sorel. On m’attend à Montclair pour une naissance.' : 'Encore vous ! Une charrette m’a menée ici. On m’attend toujours pour une naissance.';
      n.file = [...melange(n, [voyageur(n, f[3], 'ombre'), voyageur(n, f[4])]), s];
    }
    if (n.gare === 3) { const a = voyageur(n, 'anselme'); a.billet.date = '14 janvier, il y a 20 ans'; n.file = [voyageur(n, f[5], tire(n, [null, 'ombre', 'date', 'nom', 'bagage'])), a]; }
  }
  const actuel = (n) => (n.phase === 'quai' ? n.file[n.rang] : null);
  const ouvrir = (n) => { if (n.phase === 'gare') n.phase = 'quai'; };
  /** Éclaire un voyageur : dit si c'est une Ombre. Coûte une goutte d'huile, une seule fois par personne. */
  function eclairer(n, v) { if (!v.eclaire) { if (n.huile < 1) return null; n.huile--; v.eclaire = true; } return v.triche === 'ombre' || (n.phase === 'finale' && v.id === n.ombre); }

  function decider(n, monte) {
    const v = actuel(n); if (!v) return; n.decisions.push({ v, monte });
    if (monte && (!v.triche)) n.bord.push(v);
    if (++n.rang >= n.file.length) depart(n);
  }
  function depart(n) {
    n.phase = 'depart'; n.evenements = []; const nom = (v) => GENS[v.id].nom;
    for (const { v, monte } of n.decisions) {
      const e = { id: v.id, ombre: v.triche === 'ombre', perte: false, texte: '' };
      if (v.id === 'anselme') e.texte = monte ? 'Anselme s’assoit sans un mot. « Il y a une Ombre à bord, petit. Je t’aiderai. »' : 'Anselme salue le train de la main, comme il y a vingt ans.';
      else if (v.triche && monte) { e.perte = true; e.texte = (v.triche === 'ombre' ? `Ce n’était pas ${nom(v)}. L’Ombre souffle une lampe et s’évapore. ` : v.triche === 'seule' ? 'Lison pleure et cherche partout. Il faut la confier au chef de gare suivant. ' : `${nom(v)} fait scandale au contrôle, et une lampe se brise. `) + TRICHE[v.triche].cause; }
      else if (!v.triche && !monte) { e.perte = true; e.texte = GENS[v.id].refus || `${nom(v)} reste dans la neige. Son billet était bon. Une lampe s’éteint.`; }
      else if (v.triche) e.texte = 'Bien vu. ' + TRICHE[v.triche].cause;
      else if (v.id === 'odile') e.texte = 'Odile te montre une photo. « Mon mari, Anselme. Contrôleur, comme vous. Le train l’a oublié quelque part, il y a vingt ans. »';
      else continue; // un voyageur honnête bien accueilli n'a pas besoin d'une carte
      if (e.perte) n.lampes = Math.max(0, n.lampes - 1);
      e.lampes = n.lampes; n.evenements.push(e); if (!n.lampes) break;
    }
  }
  function continuer(n) {
    if (n.phase !== 'depart') return;
    if (!n.lampes) return finir(n, 'noir');
    if (++n.gare < GARES.length) { n.phase = 'gare'; remplir(n); return; }
    n.phase = 'finale'; n.suspects = melange(n, n.bord.filter((v) => v.id !== 'anselme')); n.suspects.forEach((v) => { v.eclaire = false; });
    n.ombre = tire(n, n.suspects).id; const autres = n.suspects.filter((v) => v.id !== n.ombre);
    n.innocent = aBord(n, 'anselme') && autres.length ? tire(n, autres).id : null;
  }
  const parole = (n, v) => GENS[v.id][v.id === n.ombre ? 'faux' : 'vrai'];
  function accuser(n, id) { if (n.phase === 'finale') finir(n, id !== n.ombre ? 'ombre' : aBord(n, 'anselme') && aBord(n, 'odile') ? 'retrouvailles' : 'aube'); }
  function finir(n, fin) { n.phase = 'fin'; n.fin = fin; n.etoiles = fin === 'noir' || fin === 'ombre' ? 0 : 1 + (n.lampes === 3) + (fin === 'retrouvailles'); }
  racine.Train = { DATE, TERMINUS, LIGNE, GENS, GARES, FINS, TRICHE, creer, actuel, ouvrir, eclairer, decider, continuer, parole, accuser, aBord };
})(globalThis);
