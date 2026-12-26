// Jeu en ligne : connexion, salons à code, chat à phrases toutes faites. Le serveur lance les dés ; ici on ne fait que rejouer ses coups.
const PRENOMS = ['Bibi', 'Kiwi', 'Zuzu', 'Momo', 'Pipo', 'Lola', 'Nino', 'Coco', 'Fifi', 'Juju', 'Zaza', 'Nana', 'Titi', 'Riri', 'Didi', 'Yoyo', 'Gigi', 'Jojo', 'Loulou', 'Zoé', 'Léo', 'Tina', 'Max', 'Nono'];
const enLocal = ['localhost', '127.0.0.1'].includes(location.hostname) && !globalThis.Capacitor, SERVEUR = enLocal ? `ws://localhost:${new URLSearchParams(location.search).get('port') || 5650}` : Reglages.SERVEUR;
let net = null; // partie en ligne : { ws, moi, sieges, etat: cherche | salle | jeu, code, hote, file, attend, n }
const dire = (m) => { if (net?.ws?.readyState === 1) net.ws.send(JSON.stringify(m)); };
function quitterLigne() { if (!net) return; const x = net; net = null; clearTimeout(x.essai); clearInterval(x.compte); if (x.ws?.readyState === 1) x.ws.send('{"t":"quitter"}'); x.ws?.close(); $('jeu').classList.remove('ligne-on'); fermerChat(); }
function connecter(demande) {
  quitterLigne(); partie++; const x = net = { ws: null, moi: -1, sieges: [], etat: 'cherche', demande, code: '', file: [], n: 0, jeton: '', perdu: 0 }; attente(T('connexion')); ouvrirLigne(x, { t: 'entrer', ...demande, nom: [memo.pseudo, 0], de: memo.de });
}
function ouvrirLigne(x, premier) {
  let ouvert = false; try { x.ws = new WebSocket(SERVEUR); } catch { return coupure(x); } const ws = x.ws, garde = setTimeout(() => { if (!ouvert) ws.close(); }, 12000);
  ws.onopen = () => { ouvert = true; clearTimeout(garde); if (net === x) ws.send(JSON.stringify(premier)); else ws.close(); }; ws.onmessage = ({ data }) => { if (net === x && x.ws === ws) recevoir(JSON.parse(data)); }; ws.onclose = () => { clearTimeout(garde); if (net === x && x.ws === ws) coupure(x); };
}
/** Connexion perdue : en pleine partie on essaie de revenir pendant 40 secondes, un ordi joue en attendant. */
function coupure(x) {
  if (x.etat === 'jeu' && x.finie) return; if (x.etat !== 'jeu' || !x.jeton) return echec(T('pasConnexion')); x.perdu ||= Date.now(); if (Date.now() - x.perdu > 40000) return echec(T('partiePerdue')); occupe = true; voir(); dit(T('reconnexion')); x.essai = setTimeout(() => { if (net === x) ouvrirLigne(x, { t: 'revenir', jeton: x.jeton }); }, 1200);
}
function echec(phrase) { quitterLigne(); partie++; ecran(`<div class="heros"><img src="${image(0, 4)}" alt=""></div><p>${phrase}</p>`, T('retour'), enLigne, 'fin'); }
function recevoir(m) {
  const x = net;
  if (m.t === 'jeton') x.jeton = m.jeton;
  else if (m.t === 'refus') echec(T('refus')[m.raison] ?? T('pasConnexion'));
  else if (m.t === 'salle') { Object.assign(x, { salle: m, code: m.code, hote: m.hote, finSalle: Date.now() + m.reste }); if (x.etat !== 'jeu') { x.etat = 'salle'; x.moi = m.moi; salle(); } }
  else if (m.t === 'depart' || m.t === 'reprise') { clearInterval(x.compte); Object.assign(x, { etat: 'jeu', finie: false, moi: m.moi, sieges: m.sieges, code: m.code, n: m.n, file: [], perdu: 0, attend: false }); $('jeu').classList.toggle('ligne-on', memo.chat); poser(m.p, m.temps ?? 0); lecon = false; des = []; placer(); voir(); suite(); if (m.t === 'depart') S.garde(); }
  else if (m.t === 'coup') { x.n = m.n; x.file.push(m); x.reveil?.(); }
  else if (m.t === 'sieges') { x.sieges = m.sieges; voir(); }
  else if (m.t === 'fini') x.finie = true;
  else if (m.t === 'chat') bulle(m);
}
/** Rejoue les coups du serveur l'un après l'autre, plus vite s'il y en a en retard. */
async function suiteLigne(k) {
  while (k === partie) {
    if (p.lave !== null) { await monter(k); if (k !== partie) return; }
    if (fini()) return fin(k); const x = net, c = x.file.shift();
    if (!c) { x.attend = true; turbo = 1; occupe = !humain(p.tour); dit(consigne()); voir(); minuterie(); await new Promise((r) => { x.reveil = r; }); x.attend = false; continue; }
    occupe = true; if (x.file.length > 7) { const f = x.file.pop(); x.file = []; p = f.p; laveVue = p.lave; coulent = []; couler(laveVue ?? 0); placer(); voir(); continue; }
    turbo = 1 + Math.min(3, x.file.length); if (c.temps !== undefined) temps = c.temps; if (humain(p.tour) || !p.total) dit(consigne());
    if (c.a === 'finir') E.finir(p); else if (c.a === 'lancer') { des = [c.d]; await lancer(); } else await arreter(); if (k !== partie) return; p = c.p;
  }
}
/** Mon coup part au serveur ; s'il ne répond pas, les boutons reviennent. */
function coupLigne(t) { const x = net, n = x.n, k = partie; occupe = true; voir(); dire({ t }); setTimeout(() => { if (k === partie && net === x && x.n === n && x.attend && x.ws.readyState === 1) { occupe = !humain(p.tour); voir(); } }, 2500); }
function minuterie() { fiches.forEach((e, i) => { e.classList.remove('chrono'); if (i === p.tour && net.sieges[i]?.la) { void e.offsetWidth; e.classList.add('chrono'); } }); }

// --- écrans
function attente(texte) { ecran(`<h2>${texte}</h2><div class="heros"><img src="img/globe.webp" alt=""></div>`, '', () => {}, 'choix'); $('jouer').remove(); second(T('annuler'), enLigne); }
const NOUVEAU = '<svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2-5M17 3v4h-4"/></svg>', grille = (mode, mini) => `<div id="modes" class="${mini ? 'mini' : ''}">${MODES.map((m) => `<button data-m="${m}" aria-pressed="${m === mode}"><img src="img/mode_${m}.webp" alt=""><b>${T('modes')[m][0]}</b>${mini ? '' : `<small>${T('modes')[m][1]}</small>`}</button>`).join('')}</div>`;
function enLigne() {
  quitterLigne(); partie++; ecran(`<h2>${T('enLigne')}</h2><button id="pseudo"><span>${T('pseudo')} <b>${PRENOMS[memo.pseudo]}</b></span><i>${NOUVEAU}</i></button>${grille(memo.mode)}<p class="note">${T('aideLigne')}</p>`, T('rapide'), () => connecter({ genre: 'rapide', mode: memo.mode }), 'choix');
  $('pseudo').onclick = () => { memo.pseudo = (memo.pseudo + 1 + Math.floor(Math.random() * (PRENOMS.length - 1))) % PRENOMS.length; S.pas(2); garder(); enLigne(); }; [...$('modes').children].forEach((b) => { b.onclick = () => { memo.mode = b.dataset.m; S.pas(3); garder(); enLigne(); }; });
  const d = document.createElement('div'); d.className = 'deux'; $('voile').append(d); d.append(second(T('creer'), () => connecter({ genre: 'creer', mode: memo.mode })), second(T('aiCode'), saisir)); revenir(accueil);
}
function revenir(f) { $('voile').insertAdjacentHTML('beforeend', `<button class="coin retour" id="revenir" aria-label="${T('retour')}">${trait('fleche')}</button>`); $('revenir').onclick = () => { S.bouton(); f(); }; }
function saisir() {
  ecran(`<h2>${T('entreCode')}</h2><input id="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="${T('entreCode')}" placeholder="ABCD">`, T('rejoindre'), () => connecter({ genre: 'rejoindre', code: $('code').value }), 'choix'); revenir(enLigne); const c = $('code'), b = $('jouer'); b.disabled = true;
  c.oninput = () => { c.value = c.value.toUpperCase().replace(/[^A-Z]/g, ''); b.disabled = c.value.length < 4; }; c.onkeydown = (e) => { if (e.key === 'Enter' && !b.disabled) b.click(); }; c.focus();
}
const sieges = (l, moi) => `<div id="qui">${J.map((j, i) => { const s = l[i]; return `<div class="${s ? 'moi' : 'vide'}" style="--c:${j.c}"><img src="${image(i, s ? 2 : 1)}" alt=""><b>${s ? (i === moi ? T('toi') : s.ordi ? T('roles').ordi : PRENOMS[s.nom[0]]) : '?'}</b></div>`; }).join('')}</div>`;
function salle() {
  const m = net.salle, x = net, n = m.sieges.filter(Boolean).length; clearInterval(x.compte);
  if (!m.code) {
    ecran(`<h2>${T('cherche')}</h2><img class="logomode" src="img/mode_${m.mode}.webp" alt="${T('modes')[m.mode][0]}">${sieges(m.sieges, m.moi)}<p id="compte"></p><p class="note">${T('videsOrdi')}</p>`, '', () => {}, 'choix'); $('jouer').remove(); second(T('annuler'), enLigne);
    const tic = () => { if ($('compte')) $('compte').textContent = T('departDans', Math.max(0, Math.ceil((x.finSalle - Date.now()) / 1000))); }; tic(); x.compte = setInterval(tic, 250); return;
  }
  const hote = m.hote === m.moi; ecran(`<h2>${T('salon')}</h2><button id="envoyer"><b>${m.code}</b><span>${T('envoyerCode')}</span></button>${sieges(m.sieges, m.moi)}${grille(m.mode, true)}<p class="note">${hote ? T(n < 2 ? 'attendsAmis' : 'videsOrdi') : T('hoteLance')}</p>`, T('parti'), () => dire({ t: 'partir' }), 'choix');
  if (!hote) $('jouer').remove(); [...$('modes').children].forEach((b) => { b.disabled = !hote; b.onclick = () => { S.pas(3); dire({ t: 'mode', mode: b.dataset.m }); }; }); revenir(enLigne);
  $('envoyer').onclick = async () => { if (await envoyerLien(`?salon=${m.code}`, T('viensJouer', m.code)) === 'copie' && $('envoyer')) $('envoyer').lastChild.textContent = T('copie'); };
}
/** Après une partie : une autre, ou retour au salon avec les amis. */
function encoreLigne() { if (net?.code && net.ws.readyState === 1 && net.salle) { net.etat = 'salle'; net.moi = net.salle.moi; $('jeu').classList.remove('ligne-on'); partie++; salle(); } else connecter({ genre: 'rapide', mode: memo.mode }); }

// --- chat : des emojis, des têtes et des phrases, jamais de texte libre
const EMOJIS = ['rire', 'coeur', 'cool', 'pouce', 'pleure', 'colere', 'choc', 'dodo'];
$('jeu').insertAdjacentHTML('beforeend', '<button id="parler"><img src="img/bulle.webp" alt=""></button><div id="chat" hidden></div>');
const fermerChat = () => { $('chat').hidden = true; };
$('parler').onclick = () => { S.bouton(); const c = $('chat'); if (!c.hidden || !net) return fermerChat(); c.innerHTML = `<div class="tetes">${[1, 2, 3, 4].map((e) => `<button data-g="tete" data-k="${e - 1}"><img src="${image(net.moi, e)}" alt=""></button>`).join('')}</div><div class="emojis">${EMOJIS.map((e, i) => `<button data-g="emo" data-k="${i}" aria-label="${e}"><img src="img/emo_${e}.webp" alt=""></button>`).join('')}</div>${T('phrases').map((t, i) => `<button data-g="mot" data-k="${i}">${t}</button>`).join('')}`; c.hidden = false; c.querySelectorAll('button').forEach((b) => { b.onclick = () => { dire({ t: 'chat', genre: b.dataset.g, k: +b.dataset.k }); fermerChat(); }; }); };
function bulle({ qui: i, genre, k }) {
  if (!memo.chat || net.etat !== 'jeu') return; document.getElementById('bulle' + i)?.remove(); const b = document.createElement('div'), j = $('jeu').getBoundingClientRect(), f = fiches[i].getBoundingClientRect(); b.id = 'bulle' + i; b.className = 'dit'; b.innerHTML = genre === 'mot' ? T('phrases')[k] : `<img src="${genre === 'tete' ? image(i, k + 1) : `img/emo_${EMOJIS[k]}.webp`}" alt="">`; b.classList.toggle('grand', genre === 'emo'); $('jeu').append(b);
  const m = f.left - j.left + f.width / 2, l = b.offsetWidth, x = Math.max(6, Math.min(j.width - l - 6, m - l / 2)); b.style.left = x + 'px'; b.style.top = f.bottom - j.top + 9 + 'px'; b.style.setProperty('--q', Math.max(14, Math.min(l - 14, m - x)) + 'px'); S.pas(i + 2); setTimeout(() => b.remove(), 3200);
}
