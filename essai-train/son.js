// Vent, roulement du train, boîte à musique et bruitages, tout en WebAudio.
(function (racine) {
  let ac, sortie, bruit, vent, actif = true, roule = false, prochain = 0, pas = 0;
  function ouvrir() {
    try {
      if (!ac) {
        try { navigator.audioSession.type = 'playback'; } catch { /* ailleurs qu'en Safari */ }
        ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); c.connect(ac.destination); sortie = ac.createGain(); sortie.connect(c);
        bruit = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const s = ac.createBufferSource(), q = ac.createBiquadFilter(), o = ac.createOscillator(), k = ac.createGain(); s.buffer = bruit; s.loop = true; q.type = 'bandpass'; q.frequency.value = 520; q.Q.value = 2.2; o.frequency.value = 0.13; k.gain.value = 230; o.connect(k).connect(q.frequency); vent = ac.createGain(); vent.gain.value = 0.1; s.connect(q).connect(vent).connect(sortie); s.start(); o.start();
        setInterval(suite, 60);
      }
      sortie.gain.value = actif ? 1 : 0; ac.resume().catch(() => {});
    } catch { ac = null; }
  }
  function note(type, f0, f1, duree, vol, retard = 0, attaque = 0.006) {
    if (!ac || !actif || ac.state !== 'running') return; const t = ac.currentTime + retard, g = ac.createGain(); let s;
    if (type === 'bruit') { s = ac.createBufferSource(); s.buffer = bruit; s.loop = true; const q = ac.createBiquadFilter(); q.type = 'bandpass'; q.Q.value = 0.9; q.frequency.setValueAtTime(f0, t); q.frequency.exponentialRampToValueAtTime(f1, t + duree); s.connect(q).connect(g); } else { s = ac.createOscillator(); s.type = type; s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + duree); s.connect(g); }
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attaque); g.gain.exponentialRampToValueAtTime(0.0001, t + duree); g.connect(sortie); s.start(t); s.stop(t + duree + 0.03);
  }
  const TON = { odile: 330, lison: 520, sorel: 300, anselme: 185, firmin: 235, eleonore: 350, basile: 160, casimir: 250, aristide: 215, vasseur: 280 };
  function voix(id, texte) { const n = Math.min(12, Math.round(texte.length / 6)); for (let i = 0; i < n; i++) { const f = TON[id] * (0.9 + Math.random() * 0.25); note('triangle', f, f * 1.06, 0.09, 0.22, i * 0.085, 0.015); note('sine', f * 3, f * 3.1, 0.07, 0.06, i * 0.085, 0.015); } }
  const sons = {
    poincon: () => { note('bruit', 3000, 1500, 0.06, 0.9); note('square', 1400, 700, 0.05, 0.2, 0.05); }, refus: () => { note('bruit', 700, 350, 0.18, 0.9); note('triangle', 330, 220, 0.25, 0.3); },
    juste: () => { note('triangle', 784, 784, 0.18, 0.25); note('triangle', 1175, 1175, 0.4, 0.25, 0.1); },
    lanterne: () => { note('bruit', 900, 3200, 0.5, 0.35, 0, 0.2); note('sine', 660, 880, 0.7, 0.2, 0.1, 0.2); }, ombre: () => { [311, 329, 466].forEach((f) => note('sawtooth', f, f * 0.94, 1.4, 0.09, 0, 0.3)); note('bruit', 2400, 500, 1.1, 0.4, 0, 0.3); },
    vivant: () => { note('sine', 784, 784, 0.6, 0.2, 0.4); note('sine', 988, 988, 0.8, 0.2, 0.52); }, verre: () => { for (let i = 0; i < 6; i++) note('triangle', 2200 + Math.random() * 2600, 1900, 0.22, 0.18, i * 0.035); note('bruit', 5200, 1800, 0.35, 0.6); },
    sifflet: () => { [622, 740, 932].forEach((f) => { note('triangle', f * 0.97, f, 0.35, 0.22, 0, 0.05); note('triangle', f * 0.97, f * 0.95, 1.2, 0.22, 0.45, 0.06); }); note('bruit', 2200, 1800, 1.5, 0.2, 0, 0.1); },
    porte: () => { note('bruit', 600, 1100, 0.45, 0.5, 0, 0.1); note('square', 260, 180, 0.08, 0.3, 0.42); }, page: () => note('bruit', 4200, 2400, 0.16, 0.3, 0, 0.05), gagne: () => [523, 659, 784, 1047, 1319].forEach((f, i) => note('triangle', f, f, 0.9, 0.28, i * 0.16)),
  };
  // Boîte à musique en la mineur, très espacée ; « ta-tam » des rails quand le train roule.
  const AIR = [12, null, 7, null, 8, null, 3, null, 5, 7, 3, null, 0, null, null, null, 12, null, 15, null, 14, null, 10, null, 11, null, 7, null, null, null, null, null];
  function suite() {
    if (!ac || ac.state !== 'running' || !actif) { prochain = 0; return; } if (prochain < ac.currentTime) prochain = ac.currentTime + 0.05;
    while (prochain < ac.currentTime + 0.2) { const r = prochain - ac.currentTime, a = AIR[pas % 32]; if (a !== null) { const f = 440 * 2 ** (a / 12); note('sine', f * 2, f * 2, 1.3, 0.07, r); note('triangle', f, f, 0.8, 0.05, r); }
      if (roule && [0, 1].includes(pas % 4)) { note('bruit', 480, 330, 0.12, 0.55, r); note('square', 340, 260, 0.05, 0.08, r); } prochain += roule ? 0.2 : 0.34; pas++; }
  }
  racine.Son = { ouvrir, sons, voix, rouler: (v) => { roule = v; if (vent) vent.gain.value = v ? 0.05 : 0.1; }, regler: (v) => { actif = v; if (sortie) sortie.gain.value = v ? 1 : 0; }, pauser: () => ac?.suspend(), reprendre: () => ac?.resume().catch(() => {}), etat: () => ac?.state };
})(globalThis);
