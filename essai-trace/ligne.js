// Jeu en ligne, côté téléphone. Se présente comme les règles (envoyer, devier, invoquer, avancer) : l'écran ne voit pas la différence.
globalThis.Ligne = (() => {
  const M = Moteur, V = Vue, essai = ['localhost', '127.0.0.1'].includes(location.hostname) && !globalThis.Capacitor ? new URLSearchParams(location.search).get('serveur') : null, SERVEUR = essai ?? Reglages.SERVEUR;
  let ws = null, jeton = null, salle = null, partie = null, voulu = false, essais = 0, evs = [], sourd = {}, dernier = null, attente = null, recu = 0;
  const dire = (m) => { if (ws?.readyState === 1) { ws.send(JSON.stringify(m)); return true; } return false; }, prevenir = (k, ...v) => sourd[k]?.(...v);
  function connecter(premier) {
    const w = ws = new WebSocket(SERVEUR), garde = setTimeout(() => w.close(), 15000); w.onopen = () => { clearTimeout(garde); if (ws === w) dire(premier); };
    w.onmessage = ({ data }) => { if (ws !== w) return; let m; try { m = JSON.parse(data); } catch { return; } recevoir(m); };
    // Coupure : en pleine partie on essaie de revenir ; sinon on le dit et on rentre au menu.
    w.onclose = () => { clearTimeout(garde); if (ws !== w) return; ws = null; if (voulu) return; if (partie && !partie.fin && jeton && essais < 12) { if (!essais++) prevenir('coupe'); attente = setTimeout(() => connecter({ t: 'revenir', jeton }), 1500); return; } const jouait = !!partie; vider(); prevenir('refus', jouait ? 'perdu' : 'reseau'); };
  }
  const vider = () => { clearTimeout(attente); salle = null; partie = null; jeton = null; essais = 0; evs = []; };
  function recevoir(m) {
    if (m.t === 'jeton') jeton = m.jeton; else if (m.t === 'salle') { salle = { ...m, fin: performance.now() + m.reste }; partie = null; prevenir('salle', salle); }
    else if (m.t === 'depart') { const revient = essais > 0 && partie; essais = 0; const infos = { ...m, chemins: new Map(m.chemins.map(([g, l]) => [g, V.points(l)])) }; partie = { ...infos, j: revient ? partie.j : null, fin: false }; recu = 0; if (partie.j) partie.j.chemins = infos.chemins; prevenir('depart', partie, !!revient); }
    else if (m.t === 'v' && partie?.j) { const n = performance.now(), pas = recu ? Math.min(0.25, Math.max(0.06, (n - recu) / 1000)) : 0.1; recu = n; for (const [g, l] of m.ch ?? []) partie.j.chemins.set(g, V.points(l)); for (const e of m.ev ?? []) { if (e.type || e.par !== undefined) e.chapeau = chapeau(e.camp, e.par); evs.push(e); } V.decoder(partie.j, m, partie.par, partie.sieges, 0.1 * 0.7 + pas * 0.3); }
    else if (m.t === 'sieges' && partie) { partie.sieges = m.sieges; prevenir('sieges', partie); } else if (m.t === 'emote') prevenir('emote', m); else if (m.t === 'fini' && partie) { partie.fin = true; prevenir('fini', m); if (!partie.code) fermer(); }
    else if (m.t === 'refus') { vider(); fermer(); prevenir('refus', m.raison); }
  }
  const chapeau = (camp, par) => partie?.sieges.find((s) => s?.camp === camp && s.par === (par ?? 0))?.chapeau, fermer = () => { voulu = true; const w = ws; ws = null; w?.close(); };
  /** o : { genre: 'rapide' | 'creer' | 'rejoindre', mode, code, nom, chapeau } */
  function entrer(o) { fermer(); vider(); voulu = false; dernier = o; connecter({ t: 'entrer', v: 4, ...o }); }
  const envoi = (m) => { if (partie?.fin) return false; return dire(m); };
  // Mêmes gestes que Moteur. La réponse affichée tout de suite est une prévision : le serveur a le dernier mot.
  const regles = {
    envoyer(j, n, type, pts) { if (j.bases && !M.aLui(j, 0)) return null; const l = M.prevoir(type, null, pts, 0); if (l.length < 4) return null; const c = j.camps[0]; if (!envoi({ t: 'envoi', k: type, l: V.plat(eclaircir(pts)) })) return null; if (c.en < M.prixDe(j, type)) { c.attend = { type, l }; return 'attend'; } return 'part'; },
    devier: (j, n, g, pts) => envoi({ t: 'devie', g, l: V.plat(eclaircir(pts)) }),
    invoquer(j, n, k, pts) { const c = j.camps[0]; if (c.en < M.POUVOIRS[k].prix || c.rech[k] > 0 || (k === 'canard' && (!pts || pts.length < 2))) return false; return envoi({ t: 'sort', k, l: V.plat(eclaircir(pts ?? [])) }); },
    avancer(j, dt) { V.glisser(j, dt); const l = evs; evs = []; for (const e of l) if (e.e === 'gagne' || e.e === 'perdu') j.fin = e.e; return l; },
  };
  // Au plus 240 points par trait : le message reste petit.
  const eclaircir = (l) => { const p = Math.ceil(l.length / 240); return l.filter((_, i) => i % p === 0 || i === l.length - 1); };
  return { entrer, regles, quitter: () => { dire({ t: 'quitter' }); fermer(); vider(); }, encore: () => entrer(dernier), dire, sur: (o) => Object.assign(sourd, o), possible: !!SERVEUR, get salle() { return salle; }, get partie() { return partie; }, get relie() { return ws?.readyState === 1; }, couper: () => ws?.close() };
})();
