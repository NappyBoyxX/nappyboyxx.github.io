// Écrans, gestes, buée et sauvegarde. Les règles sont dans moteur.js.
const T = Train, $ = (i) => document.getElementById(i), scene = $('scene'), gens = $('gens'), voile = $('voile'), bulle = $('bulle');
const CLE = 'dernier-train', lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return {}; } };
const memo = { son: true, vus: {}, fins: {}, tampons: [], ...lire() }, garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch { /* navigation privée */ } };
let n = null, occupe = false, jour = false, choisi = null, moi = null, attente = 0;
const LAMPE = (a) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 26 36"><path d="M8 8a5 5 0 0 1 10 0" fill="none" stroke="#b08a4a" stroke-width="2"/><rect x="6" y="8" width="14" height="4" rx="1" fill="#b08a4a"/><rect x="7" y="12" width="12" height="16" rx="3" fill="${a ? '#ffd37a' : '#26303f'}"/>${a ? '<path d="M13 15c4 5 3 10 0 10s-4-5 0-10z" fill="#f07a1c"/>' : ''}<rect x="5" y="28" width="16" height="5" rx="1" fill="#b08a4a"/></svg>`)}`;
// Silhouettes provisoires, tant que les vraies images ne sont pas prêtes.
const TEINTE = { odile: '#a5482f', lison: '#d9a531', sorel: '#2f4b7c', anselme: '#24345c', firmin: '#8a5a34', eleonore: '#6b2f5c', basile: '#315a78', casimir: '#b5653a', aristide: '#6a6a4a', vasseur: '#3a2c55' };
const croquis = (id, o) => { const s = id === 'lison' ? 0.75 : 1, c = o ? '#59677a' : TEINTE[id], p = o ? '#9fb2c4' : '#e6b48c'; return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 500"><g transform="translate(180 500) scale(${s})"><path d="M-125 0C-130-180-90-270 0-275 90-270 130-180 125 0z" fill="${c}"/><ellipse cy="-335" rx="62" ry="76" fill="${p}"/><path d="M-70-350C-70-440 70-440 70-350 30-385-30-385-70-350z" fill="${c}"/><circle cx="-23" cy="-335" r="7" fill="${o ? '#fff' : '#2b2018'}"/><circle cx="23" cy="-335" r="7" fill="${o ? '#fff' : '#2b2018'}"/><path d="M-16-297Q0-288 16-297" stroke="#2b2018" stroke-width="4" fill="none"/></g></svg>`)}`; };
const image = (id, o = false) => (IMAGES.pretes ? `img/${id}${o ? '_o' : ''}.webp` : croquis(id, o)), fond = (x) => (IMAGES.pretes ? `url(img/${x}.webp)` : 'linear-gradient(#0c1830,#2a3d5e 58%,#c9d3de 59%,#8492a8)');
const corps = (id) => `<div class="corps"><img class="v" src="${image(id)}" alt="${T.GENS[id].nom}"><img class="o" src="${image(id, true)}" alt=""></div>`;
const vibre = (d) => { try { navigator.vibrate?.(d); } catch { /* absent */ } };

// Écran plein : fond, contenu, et un seul gros bouton.
function ecran(html, bouton, suite, { decor = 'wagon', sombre = false } = {}) {
  voile.className = sombre ? 'sombre' : ''; voile.style.backgroundImage = fond(decor); voile.innerHTML = html + `<button class="gros" id="suite">${bouton}</button>`; voile.hidden = false;
  $('haut').hidden = $('bas').hidden = bulle.hidden = $('aide').hidden = true; $('suite').onclick = () => { Son.ouvrir(); suite(); };
}
const graineDuJour = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
function accueil() {
  n = null; Son.rouler(false); const fait = memo.tampons.includes(graineDuJour()), joue = Object.keys(memo.vus).length;
  ecran(`<h1 class="haut">Le dernier<br>train</h1><p>Un voyageur ment. À toi de trouver lequel.</p>`, 'Monter à bord', () => commencer(false), { decor: 'accueil' });
  if (joue) { voile.insertAdjacentHTML('beforeend', `<button class="second" id="dujour">Nuit du jour ${fait ? '✓' : ''} · ${memo.tampons.length} tampon${memo.tampons.length > 1 ? 's' : ''}</button><button class="second" id="voirAlbum">Voyageurs et fins</button>`); $('dujour').onclick = () => { Son.ouvrir(); commencer(true); }; $('voirAlbum').onclick = album; }
}
function album() {
  const ids = Object.keys(T.GENS), fins = Object.keys(T.FINS);
  ecran(`<h2>Voyageurs</h2><div id="album">${ids.map((i) => `<div class="${memo.vus[i] ? '' : 'vide'}"><span${memo.vus[i] ? ` style="background-image:url(&quot;${image(i)}&quot;)"` : ''}></span>${memo.vus[i] ? T.GENS[i].nom.split(' ')[0] : '?'}</div>`).join('')}</div><h2>Fins</h2><p>${fins.map((f) => (memo.fins[f] ? T.FINS[f].titre : '???')).join('<br>')}</p>`, 'Retour', accueil, { sombre: true });
}
function commencer(duJour) { jour = duJour; n = T.creer(duJour ? graineDuJour() : memo.premiere ? Math.floor(Math.random() * 2 ** 31) : 20); memo.premiere = true; garder(); gare(); }
function gare() {
  const g = T.GARES[n.gare]; Son.rouler(false); Son.sons.sifflet(); scene.className = 'g' + n.gare;
  ecran(`<p style="margin-bottom:4px">${g.heure} · ${g.nom}</p><h2>${g.regle}</h2><p>${g.detail}</p>`, 'Ouvrir la porte', () => { T.ouvrir(n); Son.sons.porte(); voile.hidden = true; barre(); presenter(); }, { decor: 'quai' });
}
function barre() {
  $('haut').hidden = false; $('lampes').innerHTML = [0, 1, 2].map((i) => `<i style="background-image:url(&quot;${LAMPE(i < n.lampes)}&quot;)"></i>`).join(''); $('lampes').ariaLabel = `${n.lampes} lampes sur 3`;
  $('ligne').innerHTML = n.phase === 'finale' ? '<b>Dernier tunnel</b>Une Ombre est parmi eux' : `<b>${T.GARES[n.gare].nom} · ${T.DATE}</b>Terminus ${T.TERMINUS}`;
  $('lanterne').innerHTML = `Lanterne<br>${n.huile} / 3`;
}
function dire(id, texte) { bulle.textContent = texte; bulle.hidden = false; Son.voix(id, texte); }
function montrer(v) { moi = v; gens.innerHTML = corps(v.id); gens.style.transform = ''; gens.classList.remove('arrive'); void gens.offsetWidth; gens.classList.add('arrive'); memo.vus[v.id] = 1; attente = 0.4; nuages = []; }
function presenter() {
  const v = T.actuel(n), b = v.billet; occupe = false; scene.querySelector('.fond').style.backgroundImage = fond('quai'); document.body.classList.remove('finale'); montrer(v); dire(v.id, v.dit); garder();
  $('bas').hidden = false; $('billet').hidden = false; $('rang').hidden = true; $('billet').innerHTML = [['Nom', b.nom], ['Arrivée', b.vers], ['Date', b.date], ['Bagage', b.bagage]].map(([t, x]) => `<div><small>${t}</small><b>${x}</b></div>`).join('');
  $('refuser').hidden = $('parler').hidden = false; $('accepter').textContent = 'Laisser monter'; $('lanterne').disabled = !n.huile;
  const premier = n.gare === 0 && n.rang === 0 && !memo.appris; $('aide').hidden = !premier; $('aide').textContent = '← refuser · glisse · laisser monter →';
}
function decider(monte) {
  if (occupe || n?.phase !== 'quai') return; occupe = true; memo.appris = 1; $('aide').hidden = true; bulle.hidden = true; Son.sons[monte ? 'poincon' : 'refus'](); vibre(18);
  gens.style.transition = 'transform .32s ease-in,opacity .32s'; gens.style.transform = monte ? 'translate(70%,8%) scale(1.25)' : 'translate(-80%,-4%) scale(.7)'; gens.style.opacity = 0; tampon(monte ? 1 : -1);
  setTimeout(() => { gens.style.transition = gens.style.opacity = ''; tampon(0); moi = null; T.decider(n, monte); if (n.phase === 'depart') { Son.rouler(true); evenement(0); } else presenter(); }, 380);
}
const tampon = (x) => { $('oui').style.opacity = Math.max(0, x); $('non').style.opacity = Math.max(0, -x); };
function evenement(i) {
  const e = n.evenements[i]; if (!e) { T.continuer(n); return n.phase === 'gare' ? gare() : n.phase === 'finale' ? finale() : fin(); }
  if (e.perte) { Son.sons.verre(); vibre([40, 40, 80]); } else Son.sons.page();
  ecran(`<div class="portrait corps ${e.ombre ? 'revele' : ''}">${corps(e.id).replace(/^<div class="corps">|<\/div>$/g, '')}</div>${e.perte ? `<h2>Il te reste ${e.lampes} lampe${e.lampes > 1 ? 's' : ''}</h2>` : ''}<p>${e.texte}</p>`, 'Continuer', () => evenement(i + 1), { sombre: true });
}
function finale() {
  Son.rouler(true); const aide = n.innocent ? `<p>Anselme te souffle : « ${T.GENS[n.innocent].nom} est bien vivant${['odile', 'lison', 'sorel', 'eleonore', 'vasseur'].includes(n.innocent) ? 'e' : ''}. »</p>` : '';
  ecran(`<h2>Le tunnel a pris quelqu’un</h2><p>Une Ombre a volé la place d’un voyageur. Elle connaît son visage, mais mal son histoire. Rappelle-toi ce qu’ils t’ont dit sur le quai.</p>${aide}`, 'Parcourir le wagon', () => { voile.hidden = true; document.body.classList.add('finale'); scene.querySelector('.fond').style.backgroundImage = fond('wagon'); $('bas').hidden = $('rang').hidden = false; $('billet').hidden = $('refuser').hidden = $('parler').hidden = true; $('accepter').textContent = 'Accuser'; occupe = false; barre(); suspect(n.suspects.find((s) => s.id !== n.innocent)); }, { sombre: true });
}
function suspect(v) {
  choisi = v; montrer(v); dire(v.id, T.parole(n, v)); $('lanterne').disabled = !n.huile || v.eclaire;
  $('rang').innerHTML = n.suspects.map((s) => `<button aria-label="${T.GENS[s.id].nom}" aria-pressed="${s === v}" class="${s.id === n.innocent || (s.eclaire && s.id !== n.ombre) ? 'sur' : ''}"><span style="background-image:url(&quot;${image(s.id)}&quot;)"></span></button>`).join('');
  [...$('rang').children].forEach((b, i) => { b.onclick = () => { if (!occupe) { Son.sons.page(); suspect(n.suspects[i]); } }; });
}
function eclairer() {
  const v = n?.phase === 'finale' ? choisi : n && T.actuel(n); if (!v || occupe) return; const o = T.eclairer(n, v); if (o === null) return;
  occupe = true; barre(); $('lanterne').disabled = true; Son.sons.lanterne(); const c = gens.firstChild; c.classList.add('lueur');
  setTimeout(() => { if (o) { c.classList.add('revele'); Son.sons.ombre(); vibre(120); bulle.textContent = 'Le visage tremble. C’est une Ombre.'; } else { Son.sons.vivant(); bulle.textContent = 'La flamme ne bouge pas. C’est un être vivant.'; } }, 600);
  setTimeout(() => { c.classList.remove('lueur'); occupe = false; if (n?.phase === 'finale' && !o) { const s = [...$('rang').children][n.suspects.indexOf(v)]; s?.classList.add('sur'); } }, 1500);
}
function accuser() {
  if (occupe) return; occupe = true; const v = choisi; bulle.hidden = true; T.accuser(n, v.id); const c = gens.firstChild;
  if (v.id === n.ombre) { c.classList.add('revele'); Son.sons.ombre(); vibre(150); } else Son.sons.refus(); setTimeout(fin, 1700);
}
function fin() {
  const f = T.FINS[n.fin], bon = n.etoiles > 0, coupable = n.fin === 'ombre' ? ` L’Ombre avait pris le visage de ${T.GENS[n.ombre].nom}.` : ''; memo.fins[n.fin] = 1; if (jour && !memo.tampons.includes(graineDuJour())) memo.tampons.push(graineDuJour()); garder(); moi = null; Son.rouler(false); if (bon) Son.sons.gagne();
  ecran(`<div class="etoiles" role="img" aria-label="${n.etoiles} étoiles sur 3">${[1, 2, 3].map((i) => (i <= n.etoiles ? '★' : '<s>★</s>')).join('')}</div><h2>${f.titre}</h2><p>${f.texte}${coupable}</p>`, 'Autre nuit', () => commencer(false), { decor: bon ? 'aube' : 'noir' });
  voile.insertAdjacentHTML('beforeend', '<button class="second" id="retour">Accueil</button>'); $('retour').onclick = accueil;
}

// Glisser le voyageur à droite ou à gauche.
let depuis = null;
scene.addEventListener('pointerdown', (e) => { if (n?.phase === 'quai' && !occupe) { depuis = e.clientX; try { scene.setPointerCapture(e.pointerId); } catch { /* pointeur simulé */ } } });
scene.addEventListener('pointermove', (e) => { if (depuis === null || occupe) return; const d = e.clientX - depuis; gens.style.transform = `translateX(${d}px) rotate(${d / 40}deg)`; tampon(Math.max(-1, Math.min(1, d / 90))); });
const lache = (e) => { if (depuis === null) return; const d = e.type === 'pointercancel' ? 0 : e.clientX - depuis; depuis = null; if (occupe) return; if (Math.abs(d) > 90) decider(d > 0); else { gens.style.transform = ''; tampon(0); } };
scene.addEventListener('pointerup', lache); scene.addEventListener('pointercancel', lache);
$('refuser').onclick = () => decider(false); $('accepter').onclick = () => (n.phase === 'finale' ? accuser() : decider(true)); $('lanterne').onclick = eclairer; $('parler').onclick = () => { const v = T.actuel(n); if (v && !occupe) dire(v.id, v.reponse); };
const icone = () => { $('son').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="#f2b95c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/>${memo.son ? '<path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>'}</svg>`; };
$('son').onclick = () => { memo.son = !memo.son; Son.regler(memo.son); Son.ouvrir(); garder(); icone(); };
document.addEventListener('visibilitychange', () => (document.hidden ? Son.pauser() : Son.reprendre()));

// Neige et buée. La buée ne sort que des vivants, et seulement dehors.
const toile = $('air'), x = toile.getContext('2d'), flocons = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.2, v: 0.03 + Math.random() * 0.07 })); let nuages = [], avant = 0;
function image60(t) {
  requestAnimationFrame(image60); const d = Math.min(0.05, (t - avant) / 1000 || 0); avant = t; if (!voile.hidden) return;
  const w = scene.clientWidth, h = scene.clientHeight, k = Math.min(2, devicePixelRatio || 1); if (toile.width !== Math.round(w * k) || toile.height !== Math.round(h * k)) { toile.width = Math.round(w * k); toile.height = Math.round(h * k); } x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, w, h); if (n?.phase !== 'quai') { nuages = []; return; }
  x.fillStyle = '#ffffffb0'; for (const f of flocons) { f.y += f.v * d; f.x += Math.sin(t / 1400 + f.r * 9) * 0.0003; if (f.y > 0.72) { f.y = 0; f.x = Math.random(); } x.beginPath(); x.arc(f.x * w, f.y * h, f.r, 0, 7); x.fill(); }
  attente -= d; if (moi?.souffle && attente <= 0 && !occupe) { attente = 2.3; const b = gens.firstChild.getBoundingClientRect(), s = scene.getBoundingClientRect(), y = b.top - s.top + b.height * (IMAGES.bouches[moi.id] ?? (moi.id === 'lison' ? 0.55 : 0.4)); for (let i = 0; i < 9; i++) nuages.push({ x: b.left - s.left + b.width / 2 + 10, y: y + b.height * 0.015, vx: 26 + Math.random() * 40, vy: -4 - Math.random() * 18, r: 3 + Math.random() * 4, a: -i * 0.07 }); }
  nuages = nuages.filter((c) => (c.a += d) < 1.7); for (const c of nuages) { if (c.a < 0) continue; const q = c.a / 1.7, r = c.r + Math.sqrt(q) * 34, X = c.x + c.vx * c.a, Y = c.y + c.vy * c.a, g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(235,244,255,${0.3 * Math.min(1, q * 7) * (1 - q)})`); g.addColorStop(1, 'rgba(235,244,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); }
}
// Charge le reste pendant la lecture de l'accueil, pour que les visages apparaissent sans attendre.
const reserve = IMAGES.pretes ? [...['quai', 'wagon', 'aube', 'noir'].map((f) => `img/${f}.webp`), ...Object.keys(T.GENS).flatMap((i) => [image(i), image(i, true)])].map((s) => { const i = new Image(); i.src = s; return i; }) : [];
Son.regler(memo.son); icone(); accueil(); requestAnimationFrame(image60);
if (['localhost', '127.0.0.1'].includes(location.hostname)) globalThis.__essai = { etat: () => n, nuages: () => nuages.length };
