// Petits dessins des ordres : le téléphone en relief pour les gestes, un bonhomme pour les défis.
(function (racine) {
  const D = 'M60 65L50 82L48 100', G = 'M60 65L70 82L72 100', CORPS = 'M60 34V65';
  const t = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-7" y="-12" width="14" height="24" rx="3.500" fill="#f47b3a" stroke-width="2"/><path d="M-4-2q2 2 3 0M1-2q2 2 3 0" stroke="#5b1620" stroke-width="1.600" fill="none"/></g>`;
  const bon = (traits, reste = '', tete = [60, 22]) => `<path d="${traits}"/><circle cx="${tete[0]}" cy="${tete[1]}" r="10" fill="#fff1d6" stroke="none"/>${reste}`;
  const bulle = (x, y, s) => `<text x="${x}" y="${y}" font-size="17" font-weight="700" fill="#ffd970" stroke="none" text-anchor="middle">${s}</text>`;
  const fleche = (d) => `<path d="${d}" stroke="#ffd970" stroke-width="4"/>`;
  const JAMBES = D + G;
  const POSES = {
    passe: `<g transform="translate(-30 0)">${bon(CORPS + JAMBES + 'M60 42L74 52L84 50M60 42L48 54L46 68')}</g><g transform="translate(30 0)">${bon(CORPS + JAMBES + 'M60 42L46 52L36 50M60 42L72 54L74 68')}</g><g class="glisse">${t(60, 47, 90)}</g>`,
    dos: bon(CORPS + JAMBES + 'M60 42L42 50L50 62M60 42L78 50L70 62', t(60, 60, 90) + fleche('M36 74Q60 90 84 74M84 74l-9-1M84 74l-3 8')),
    leve: bon('M52 40V68M52 68L74 68L74 98M52 48L66 56L76 50M36 70H60M38 70V98M58 70V98', t(82, 46) + fleche('M102 74V36M102 36l-6 8M102 36l6 8'), [52, 27]),
    haut: bon('M60 44V70M60 70L50 85L48 102M60 70L70 85L72 102M60 50L44 38L52 18M60 50L76 38L68 18', t(60, 11, 90), [60, 34]),
    pas: bon(CORPS + 'M60 65L46 80L34 96M60 65L76 78L84 96M60 42L74 54L86 52M60 42L48 54L40 62', t(94, 49, 90) + fleche('M100 84H116M116 84l-7-6M116 84l-7 6')),
    doigts: bon(CORPS + JAMBES + 'M60 42L78 48L88 36M60 42L46 54L44 68', t(91, 22) + bulle(24, 30, 'ABC')),
    jambe: bon(CORPS + 'M60 65L52 82L50 101M60 65L84 58L92 78M60 42L76 48L80 76M60 42L46 54L50 66', t(76, 84, 90)),
    main: bon(CORPS + JAMBES + 'M60 42L78 52L98 48M60 42L46 54L44 68', t(94, 40, 90) + bulle(24, 30, '1 2 3')),
    unpied: bon(CORPS + 'M60 65V101M60 65L80 72L68 86M60 42L40 40L26 32M60 42L80 42L94 38', t(98, 30, 10)),
    chante: bon(CORPS + JAMBES + 'M60 42L74 56L64 60M60 42L46 56L56 60', t(60, 56, 70) + bulle(94, 30, '♪') + bulle(28, 24, '♫')),
    place: `<g transform="translate(-32 0)">${bon(CORPS + JAMBES + 'M60 42L72 54L76 44M60 42L48 54L46 68', t(78, 38))}</g><g transform="translate(34 0)">${bon(CORPS + JAMBES + 'M60 42L72 54L74 68M60 42L48 54L46 68')}</g>${fleche('M42 6Q62 -8 82 6M82 6l-9-2M82 6l-1-9')}`,
    pied: bon('M52 46L64 72M64 72L56 86L54 102M64 72L76 86L78 102M53 48L46 72L52 96M53 48L74 44L88 38', t(92, 32), [45, 35]),
    chuchote: bon(CORPS + JAMBES + 'M60 42L76 48L80 34M60 42L46 54L44 68', t(82, 24) + bulle(26, 30, '…')),
    poignets: bon(CORPS + JAMBES + 'M60 42L40 52L51 70M60 42L80 52L69 70', t(60, 62)),
    grimace: bon(CORPS + JAMBES + 'M60 42L78 52L84 44M60 42L42 40L44 24', t(87, 36) + '<g stroke="#1d2b69" stroke-width="2.500"><path d="M53 17l5 3M67 17l-5 3"/><path d="M54 26l3 3 3-3 3 3 3-3"/></g>'),
    tous: `<g transform="translate(60 40)">${t(0, 0, 90)}</g><path d="M14 92L34 76L50 50M106 92L86 76L70 50M60 104V52"/>${fleche('M22 50V22M22 22l-6 8M22 22l6 8M98 50V22M98 22l-6 8M98 22l6 8')}`,
    genoux: bon('M56 46V76M56 76L62 98L34 100M56 54L70 64L80 60', t(86, 55) + fleche('M102 90V56M102 56l-6 8M102 56l6 8'), [56, 34]),
  };
  /** Dessin d'un ordre : { geste } ou { pose }. */
  const dessin = ({ geste, pose }) => geste
    ? `<div class="relief"><div class="ph ${geste}"><i class="face"><svg viewBox="0 0 50 88"><path d="M9 30q5 6 11 0M30 30q5 6 11 0M20 17q5 5 10 0" fill="none" stroke="#7d2811" stroke-width="3" stroke-linecap="round"/><ellipse cx="25" cy="45" rx="6" ry="4" fill="#5b1620"/><path d="M0 62q25-9 50 0v26H0z" fill="#4f66cc"/></svg></i><i class="arriere"></i></div></div>`
    : `<svg viewBox="-8 -10 136 118" fill="none" stroke="#fff1d6" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${POSES[pose]}</svg>`;
  racine.Dessins = { dessin, POSES };
})(globalThis);
