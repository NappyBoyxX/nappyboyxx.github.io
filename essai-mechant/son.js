// Musique, bruitages et voix, tout en WebAudio. Rien n'est uniquement grave : un haut-parleur de téléphone rend mal sous 300 Hz.
(function (racine) {
  let ac, sortie, musique, bruit, actif = true, prochain = 0, pas = 0, mode = 'calme', minuterie = 0;
  function ouvrir() {
    try {
      if (!ac) {
        try { navigator.audioSession.type = 'playback'; } catch { /* ailleurs qu'en Safari */ }
        ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); c.connect(ac.destination);
        sortie = ac.createGain(); sortie.connect(c); musique = ac.createGain(); musique.gain.value = 0.5; musique.connect(sortie);
        bruit = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        minuterie = setInterval(jouerMusique, 60);
      }
      sortie.gain.value = actif ? 1 : 0; ac.resume().catch(() => {});
    } catch { ac = null; }
  }
  function note(type, f0, f1, duree, vol, retard = 0, vers = sortie) {
    if (!ac || !actif || ac.state !== 'running') return; const t = ac.currentTime + retard, g = ac.createGain(); let s;
    if (type === 'bruit') { s = ac.createBufferSource(); s.buffer = bruit; s.loop = true; const q = ac.createBiquadFilter(); q.type = 'bandpass'; q.Q.value = 0.8; q.frequency.setValueAtTime(f0, t); q.frequency.exponentialRampToValueAtTime(f1, t + duree); s.connect(q).connect(g); } else { s = ac.createOscillator(); s.type = type; s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + duree); s.connect(g); }
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + duree); g.connect(vers); s.start(t); s.stop(t + duree + 0.03);
  }
  /** Une syllabe : une source riche passée dans deux filtres, comme une bouche. voyelle : [formant1, formant2]. */
  const VOYELLES = [[750, 1250], [450, 2100], [320, 2400], [500, 950], [400, 1700]];
  function syllabe(f0, f1, duree, vol, voyelle, retard = 0, vibre = 0) {
    if (!ac || !actif || ac.state !== 'running') return; const t = ac.currentTime + retard, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + duree);
    if (vibre) { const v = ac.createOscillator(), k = ac.createGain(); v.frequency.value = 11; k.gain.value = vibre; v.connect(k).connect(o.frequency); v.start(t); v.stop(t + duree); }
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.setValueAtTime(vol, t + duree * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    for (const f of voyelle) { const q = ac.createBiquadFilter(); q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 5; o.connect(q).connect(g); } g.connect(sortie); o.start(t); o.stop(t + duree + 0.03);
  }
  const hasard = (l) => l[Math.floor(Math.random() * l.length)];
  /** Mamie babille : une syllabe par groupe de lettres. humeur change la hauteur et la vitesse. */
  function parler(texte, humeur) { const n = Math.min(9, Math.max(3, Math.round(texte.length / 4))), base = [0, 330, 420, 390, 360][humeur], d = humeur === 1 ? 0.115 : 0.09; for (let i = 0; i < n; i++) { const f = base * (0.88 + Math.random() * 0.34) * (i === n - 1 ? 1.12 : 1); syllabe(f, f * (humeur === 3 ? 0.8 : 1.08), d * 0.95, humeur === 3 ? 1.5 : 1.1, hasard(VOYELLES), i * d); } }
  const TON = { naif: 470, trouillard: 600, fonceur: 430, costaud: 330, tresor: 520, chef: 300 };
  const cri = (type) => { const f = TON[type] * (0.92 + Math.random() * 0.16); if (type === 'chef') { syllabe(f, f * 1.5, 0.35, 2, VOYELLES[0], 0, 20); syllabe(f * 1.5, f * 0.7, 1.1, 2, VOYELLES[3], 0.35, 30); } else syllabe(f * 1.1, f * hasard([1.9, 0.6, 1.5]), 0.38, 1.4, VOYELLES[0], 0, 24); };

  const sons = {
    pics: () => { note('square', 900, 2600, 0.09, 0.16); note('bruit', 5200, 2600, 0.12, 0.7); for (let i = 0; i < 3; i++) note('triangle', 2600 + i * 420, 2400 + i * 400, 0.25, 0.1, 0.03 + i * 0.012); },
    presse: () => { note('sawtooth', 700, 330, 0.17, 0.16); note('bruit', 900, 320, 0.28, 1.5, 0.17); note('square', 360, 170, 0.2, 0.5, 0.17); note('triangle', 1250, 1180, 0.4, 0.14, 0.18); note('bruit', 2600, 3600, 0.35, 0.22, 0.4); },
    mamie: () => { syllabe(420, 760, 0.5, 2.2, VOYELLES[0], 0, 30); note('triangle', 1500, 420, 0.6, 0.25, 0.15); note('bruit', 500, 800, 1.6, 1.4, 0.72); note('square', 420, 300, 0.25, 0.4, 0.72); }, colere: () => [440, 554, 659, 880].forEach((f, i) => note('sawtooth', f, f * 1.02, 0.18, 0.16, i * 0.07)),
    mort: (h, k) => { if (k === 1) { note('bruit', 600, 1500, 0.12, 0.9); note('triangle', 900, 340, 0.3, 0.3, 0.04); } else note('triangle', 700, 1900, 0.35, 0.22); cri(h.type); },
    touche: () => { note('square', 1700, 900, 0.1, 0.24); note('triangle', 2300, 2200, 0.5, 0.28); note('bruit', 4200, 2000, 0.12, 0.7); },
    multi: (n) => [659, 831, 988, 1319, 1661, 1976].slice(0, n + 1).forEach((f, i) => { note('triangle', f, f, 0.26, 0.42, i * 0.055); note('square', f * 2, f * 2, 0.12, 0.07, i * 0.055); }),
    piece: () => { const f = hasard([1319, 1480, 1568]); note('square', f, f, 0.05, 0.09); note('square', f * 1.335, f * 1.335, 0.16, 0.09, 0.05); },
    achat: () => { [784, 988, 1175, 1568].forEach((f, i) => note('triangle', f, f, 0.2, 0.4, i * 0.06)); note('bruit', 6000, 5000, 0.2, 0.3, 0.2); },
    refus: () => note('square', 340, 310, 0.06, 0.12), doute: () => syllabe(500, 720, 0.22, 1, VOYELLES[4]),
    vole: () => { [988, 831, 659, 494].forEach((f, i) => note('square', f, f * 0.97, 0.14, 0.18, i * 0.09)); }, rage: () => { syllabe(330, 700, 0.7, 2.4, VOYELLES[0], 0, 40); note('bruit', 500, 900, 0.6, 0.9); },
    acte: () => { [0, 0.14, 0.28].forEach((r) => note('bruit', 700, 400, 0.12, 0.9, r)); [392, 523, 622].forEach((f, i) => note('sawtooth', f, f, 0.5, 0.12, 0.28 + i * 0.01)); },
    gagne: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { note('triangle', f, f, 0.3, 0.42, i * 0.11); note('square', f, f, 0.2, 0.08, i * 0.11); }), perdu: () => [494, 466, 440, 330].forEach((f, i) => note('sawtooth', f, f * 0.96, 0.42, 0.18, i * 0.3)),
  };
  // Musique : une marche sournoise en pizzicato, en mi mineur. Elle s'emballe avec la foule, et devient martiale avec le chef.
  const N = (s) => 329.63 * 2 ** (s / 12), _ = null;
  const AIRS = {
    calme: { bpm: 104, basse: [0, _, 7, _, 0, _, 7, _, -2, _, 5, _, -1, _, 6, _], air: [12, _, 15, 14, 12, _, 7, _, 10, 12, 10, 8, 7, _, _, _, 12, _, 15, 14, 12, _, 19, _, 18, 17, 15, 14, 12, _, _, _] },
    foule: { bpm: 148, basse: [0, 7, 0, 7, 0, 7, 0, 7, 3, 10, 3, 10, -2, 5, -1, 6], air: [12, 12, 15, 12, 19, _, 17, 15, 14, 12, 14, 15, 12, _, 11, _, 12, 12, 15, 19, 24, _, 22, 20, 19, 17, 15, 14, 12, 11, 12, _] },
    chef: { bpm: 122, basse: [0, 0, _, 0, 1, 1, _, 1, 0, 0, _, 0, -4, -4, -2, -1], air: [12, _, _, 12, 13, _, 12, _, 19, _, 18, _, 15, _, 13, _, 12, _, _, 12, 13, _, 16, _, 20, 19, 16, 13, 12, _, _, _] },
  };
  function jouerMusique() {
    if (!ac || ac.state !== 'running' || !actif) { prochain = 0; return; } if (prochain < ac.currentTime) prochain = ac.currentTime + 0.05;
    while (prochain < ac.currentTime + 0.18) {
      const A = AIRS[mode], r = prochain - ac.currentTime, d = 30 / A.bpm, b = A.basse[pas % A.basse.length], a = A.air[pas % A.air.length];
      if (b !== null) { note('triangle', N(b), N(b), 0.2, 0.5, r, musique); note('square', N(b), N(b), 0.1, 0.1, r, musique); }
      if (a !== null) { note('triangle', N(a), N(a), 0.22, 0.36, r, musique); note('sine', N(a) * 2, N(a) * 2, 0.12, 0.16, r, musique); }
      if (pas % 2) note('bruit', 7500, 6500, 0.04, mode === 'calme' ? 0.12 : 0.25, r, musique); if (mode !== 'calme' && pas % 4 === 0) note('bruit', 500, 300, 0.12, 0.8, r, musique); if (pas % 8 === 4) note('bruit', 1900, 1500, 0.09, 0.4, r, musique);
      prochain += d; pas++;
    }
  }
  racine.Son = { ouvrir, sons, parler, cri, ambiance: (m) => { if (m !== mode) { mode = m; pas = 0; } }, regler: (v) => { actif = v; if (sortie) sortie.gain.value = v ? 1 : 0; }, pauser: () => ac?.suspend(), reprendre: () => ac?.resume(), etat: () => ac?.state };
})(globalThis);
