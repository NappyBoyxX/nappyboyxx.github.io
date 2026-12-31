// Pubs et achats de l'application (@capacitor-community/admob, @capgo/native-purchases). Sur le site tout est éteint ; avec ?app on voit une simulation où rien n'est payé.
globalThis.Argent = (() => {
  const R = Reglages, cap = globalThis.Capacitor, os = cap?.getPlatform?.() ?? 'web', essai = os === 'web' && new URLSearchParams(location.search).has('app');
  const DEMO = { android: { banner: 'ca-app-pub-3940256099942544/6300978111', interstitial: 'ca-app-pub-3940256099942544/1033173712', rewarded: 'ca-app-pub-3940256099942544/5224354917' }, ios: { banner: 'ca-app-pub-3940256099942544/2934735716', interstitial: 'ca-app-pub-3940256099942544/4411468910', rewarded: 'ca-app-pub-3940256099942544/1712485313' } };
  const blocs = os === 'web' ? null : R.PUBS_ESSAI ? DEMO[os] : R.PUBS[os], AdMob = blocs ? cap?.Plugins?.AdMob : null, Store = os === 'web' ? null : cap?.Plugins?.NativePurchases, ids = R.ACHATS, simule = essai || (os !== 'web' && R.PUBS_ESSAI && !Object.values(R.ACHATS).some(Boolean));
  const CLE = 'trace.sanspub', TOUTES = 2, PAUSE = 45000, VALABLE = 55 * 60000; let sansPub = false, prix = {}, pret = { r: 0, i: 0 }, charge = {}, depart = null, banniere = 0, points = 0, derniere = 0, change = () => {}, choix = false, montree = false;
  try { sansPub = localStorage.getItem(CLE) === '1'; } catch { /* navigation privée */ }
  // Public visé : 13 ans et plus, annonces tout public. Le consentement européen passe par le message AdMob s'il existe.
  const ouvrir = () => (depart ??= AdMob.initialize({ maxAdContentRating: 'General' }).then(accord).catch((e) => { depart = null; throw e; }));
  async function accord() { try { const c = await AdMob.requestConsentInfo(); if (c.isConsentFormAvailable && c.status === 'REQUIRED') await AdMob.showConsentForm(); choix = c.privacyOptionsRequirementStatus === 'REQUIRED' || (await AdMob.requestConsentInfo()).privacyOptionsRequirementStatus === 'REQUIRED'; change(); } catch { /* pas de message configuré */ } }
  async function charger(q) { if (!AdMob || charge[q] || Date.now() < pret[q] || (q === 'i' && sansPub)) return; charge[q] = true; try { await ouvrir(); const o = { adId: q === 'r' ? blocs.rewarded : blocs.interstitial, isTesting: R.PUBS_ESSAI }; await (q === 'r' ? AdMob.prepareRewardVideoAd(o) : AdMob.prepareInterstitial(o)); pret[q] = Date.now() + VALABLE; } catch { /* pas d'annonce */ } charge[q] = false; change(); }
  /** Fausse pub de la simulation. */
  const fausse = (choix) => new Promise((k) => { const d = document.createElement('div'); d.id = 'fausse'; d.innerHTML = `<small>${T('essaiPub')}</small><b>${T('publicite')}</b><button disabled>3</button>`; document.getElementById('jeu').append(d); const b = d.lastChild; let n = 3; const h = setInterval(() => { b.textContent = --n || '✕'; if (n) return; clearInterval(h); b.disabled = false; b.onclick = () => { d.remove(); k(choix ? 'vue' : undefined); }; }, 700); });
  async function montrer(q) {
    pret[q] = 0; montree = true; Son.pauser(); const evs = q === 'r' ? ['onRewardedVideoAdDismissed', 'onRewardedVideoAdFailedToShow'] : ['interstitialAdDismissed', 'interstitialAdFailedToShow'], l = []; let toucher;
    try {
      let vue = false; const ferme = new Promise((k) => { /* Secours si l'annonce ne dit pas qu'elle s'est fermée : toucher le jeu, impossible tant qu'elle le couvre. Ni durée ni document.hasFocus() (toujours vrai sous la pub, vu sur le S10+) : la partie démarrait cachée derrière. */ const debut = Date.now(); toucher = () => { if (Date.now() - debut > 5000) k(); }; addEventListener('pointerdown', toucher, true); for (const e of evs) l.push(AdMob.addListener(e, k)); if (q === 'r') l.push(AdMob.addListener('onRewardedVideoAdReward', () => { vue = true; })); });
      const m = Promise.resolve(q === 'r' ? AdMob.showRewardVideoAd() : AdMob.showInterstitial()).then((r) => { if (q === 'r' && r) vue = true; }); await Promise.all([m, ferme]); return vue ? 'vue' : 'fermee';
    } catch { return 'panne'; } finally { montree = false; removeEventListener('pointerdown', toucher, true); l.forEach((x) => Promise.resolve(x).then((h) => h?.remove?.()).catch(() => {})); Son.reprendre(); charger(q); }
  }
  const paye = (t, id) => (t?.productIdentifier ?? id) === id && String(t?.purchaseState ?? 1) === '1', sans = () => { if (sansPub) return; sansPub = true; try { if (!simule) localStorage.setItem(CLE, '1'); } catch { /* retrouvé par le store */ } api.banniere(false); change(); };
  const retrouver = async () => { const { purchases } = await Store.getPurchases({ productType: 'inapp' }); if (ids.sansPub && purchases.some((t) => t.productIdentifier === ids.sansPub && paye(t, ids.sansPub))) sans(); };
  const api = {
    /** Faut-il proposer de changer d'avis sur le suivi publicitaire ? */
    choix: () => essai || choix, async changerAvis() { if (essai) return; try { await AdMob.showPrivacyOptionsForm(); } catch { /* fermé */ } },
    essai, sansPub: () => sansPub, prix: (q) => (simule ? R.PRIX_ESSAI[q] : prix[q] ?? ''), achats: () => simule || Object.keys(prix).length > 0,
    /** Une vidéo récompensée peut-elle être proposée maintenant ? */
    video: () => essai || Date.now() < pret.r, async voir() { const r = essai ? await fausse(true) : await montrer('r'); derniere = Date.now(); return r === 'vue'; },
    simule,
    /** Une pub toutes les deux parties ; une Survie compte pour deux. Jamais dans les 45 secondes qui suivent une autre pub, vidéo comprise : elle passe alors à la fois d'après. */
    avant: (p) => !sansPub && points + p >= TOUTES && Date.now() - derniere >= PAUSE && (essai || Date.now() < pret.i),
    compter(p) { points += p; },
    async entracte(p) { const oui = api.avant(p); points += p; if (sansPub || points < TOUTES) return; if (!oui) { charger('i'); return; } if (essai) await fausse(false); else if (await montrer('i') === 'panne') return; points = 0; derniere = Date.now(); },
    banniere(on) { if (essai) { document.body.classList.toggle('avecpub', on && !sansPub); return; } if (!AdMob) return; const n = ++banniere; if (on && !sansPub) ouvrir().then(() => (n === banniere ? AdMob.showBanner({ adId: blocs.banner, adSize: 'BANNER' /* fixe : l'adaptative « ne tient pas » à l'horizontale, vu sur le S10+ */, position: 'BOTTOM_CENTER', margin: 0, isTesting: R.PUBS_ESSAI }) : null)).then(() => { if (n !== banniere && !document.body.classList.contains('accueil')) AdMob.removeBanner().catch(() => {}); }).catch(() => {}); else { AdMob.removeBanner().catch(() => {}); document.documentElement.style.setProperty('--pub', '0px'); document.body.dataset.pub = ''; } },
    async acheter(q) { if (simule) { if (q === 'sansPub') sans(); return true; } try { const t = await Store.purchaseProduct({ productIdentifier: ids[q], productType: 'inapp', quantity: 1, isConsumable: q !== 'sansPub' }); if (!paye(t, ids[q])) return false; if (q === 'sansPub') sans(); return true; } catch { return false; } },
    async restaurer() { if (simule) return sansPub; try { await Store.restorePurchases(); await retrouver(); } catch { /* rien */ } return sansPub; },
    async demarrer(f) { change = f; charger('r'); charger('i'); if (AdMob) setInterval(() => { /* Annonce pas venue (réseau) ou périmée après 55 min : sans nouvel essai, le ×2 disparaissait jusqu'au prochain lancement. */ if (!montree) { charger('r'); charger('i'); } }, 30000); AdMob?.addListener('bannerAdSizeChanged', ({ height }) => { document.documentElement.style.setProperty('--pub', height + 'px'); document.body.dataset.pub = height ? 1 : ''; }); const l = Object.entries(ids).filter(([, id]) => id); if (!Store || !l.length) return; if (os === 'android') await retrouver().catch(() => {}); try { const { products } = await Store.getProducts({ productIdentifiers: l.map(([, id]) => id), productType: 'inapp' }); for (const [q, id] of l) { const x = products.find((y) => y.identifier === id); if (x) prix[q] = x.priceString; } change(); } catch { /* hors ligne */ } },
  };
  return api;
})();
