// Réglages de publication. Vide ou null : la fonction reste cachée, sauf en essai.
globalThis.Reglages = {
  SERVEUR: 'wss://meoklyx-monstres.fly.dev', // serveur en ligne ; vide = bouton « En ligne » caché. Sur localhost c'est toujours ws://localhost:5650
  SITE: 'https://meoklyx.com/essai-encore/', // adresse partagée depuis l'application
  PUBS_ESSAI: true, // annonces de démonstration de Google tant que les vrais blocs AdMob n'existent pas
  PUBS: { android: null, ios: null }, // { banner, interstitial, rewarded } par plateforme, blocs propres à ce jeu
  ACHATS: { sansPub: null, pieces1: null, pieces2: null }, // identifiants des stores, à créer avec le nom définitif
  PIECES: { pieces1: 500, pieces2: 1500 }, PRIX_ESSAI: { sansPub: '3,99 €', pieces1: '0,99 €', pieces2: '1,99 €' },
};
