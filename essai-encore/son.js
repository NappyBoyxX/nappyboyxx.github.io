// Bruitages, petits cris des monstres et musique, tout en WebAudio.
(function (racine) {
  let ac, sortie, bruit, actif = true, airs = true, prochain = 0, pas = 0;
  function ouvrir() {
    try {
      if (!ac) { try { navigator.audioSession.type = 'playback'; } catch { /* ailleurs qu'en Safari */ } ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); c.connect(ac.destination); sortie = ac.createGain(); sortie.connect(c); bruit = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; setInterval(musique, 60); }
      ac.resume().catch(() => {});
    } catch { ac = null; }
  }
  function note(type, f0, f1, d, v, r = 0, air = false) {
    if (!ac || !(air ? airs : actif) || ac.state !== 'running') return; const t = ac.currentTime + r, g = ac.createGain(); let s;
    if (type === 'bruit') { s = ac.createBufferSource(); s.buffer = bruit; s.loop = true; const q = ac.createBiquadFilter(); q.type = 'bandpass'; q.frequency.setValueAtTime(f0, t); q.frequency.exponentialRampToValueAtTime(f1, t + d); s.connect(q).connect(g); } else { s = ac.createOscillator(); s.type = type; s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + d); s.connect(g); }
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d); g.connect(sortie); s.start(t); s.stop(t + d + 0.02);
  }
  const TON = [300, 420, 560, 480];
  const sons = {
    de: () => [0, 0.07, 0.15, 0.26].forEach((r) => { note('bruit', 2600, 1500, 0.05, 0.7, r); note('square', 700 + Math.random() * 400, 420, 0.04, 0.1, r); }),
    pas: (k) => { const f = 440 * 2 ** ([0, 2, 4, 7, 9][k % 5] / 12 + Math.floor(k / 5)); note('triangle', Math.min(f, 2600), Math.min(f, 2600), 0.14, 0.26); },
    rate: () => { note('sawtooth', 460, 340, 0.2, 0.18); note('sawtooth', 340, 180, 0.5, 0.18, 0.2); }, bond: () => { note('sine', 260, 1300, 0.42, 0.4); note('triangle', 390, 1950, 0.4, 0.15, 0.03); }, garde: () => { note('triangle', 660, 660, 0.12, 0.3); note('triangle', 990, 990, 0.25, 0.3, 0.09); },
    monte: () => { note('sine', 90, 220, 0.5, 0.5); note('bruit', 300, 700, 0.5, 0.35); }, vengeance: () => [392, 523, 659, 784].forEach((f, i) => note('square', f, f, 0.2, 0.12, i * 0.08)),
    boum: () => { note('bruit', 900, 260, 0.4, 1.4); note('square', 520, 150, 0.25, 0.4); note('triangle', 400, 1900, 0.6, 0.25, 0.1); },
    cri: (i) => { for (let k = 0; k < 6; k++) note('sawtooth', TON[i] * (2.2 - k * 0.12), TON[i] * (1.7 - k * 0.12), 0.1, 0.12, 0.05 + k * 0.1); }, rire: (i) => { for (let k = 0; k < 5; k++) note('triangle', TON[i] * 1.5, TON[i] * 1.1, 0.09, 0.3, 0.25 + k * 0.12); },
    gagne: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => note('triangle', f, f, 0.35, 0.35, i * 0.11)), bouton: () => note('triangle', 520, 880, 0.1, 0.3),
  };
  const AIR = [0, null, 4, 7, null, 4, 9, null, 7, null, 4, 2, null, 4, 0, null, 5, null, 9, 12, null, 9, 7, null, 4, null, 7, 2, null, 4, 0, null], BASSE = [0, 7, 0, 7, 5, 9, 0, 7];
  function musique() {
    if (!ac || ac.state !== 'running' || !airs) { prochain = 0; return; } if (prochain < ac.currentTime) prochain = ac.currentTime + 0.05;
    while (prochain < ac.currentTime + 0.18) { const r = prochain - ac.currentTime, a = AIR[pas % 32]; if (a !== null) note('sine', 523 * 2 ** (a / 12), 523 * 2 ** (a / 12), 0.22, 0.09, r, true); if (pas % 2 === 0) note('triangle', 262 * 2 ** (BASSE[(pas / 4 | 0) % 8] / 12), 262 * 2 ** (BASSE[(pas / 4 | 0) % 8] / 12), 0.14, 0.08, r, true); if (pas % 4 === 2) note('bruit', 6500, 5500, 0.04, 0.1, r, true); prochain += 0.16; pas++; }
  }
  racine.Son = { ouvrir, sons, regler: (bruits, musique) => { actif = bruits; airs = musique; }, pauser: () => ac?.suspend(), reprendre: () => ac?.resume().catch(() => {}) };
})(globalThis);
