// Réglages de publication. null : la fonction reste cachée, sauf en essai (adresse avec ?app).
globalThis.Reglages = {
  VERSION: "0.10", NOM: 'Zigbonk', SITE: 'https://meoklyx.com/essai-trace/', CONTACT: 'contact@meoklyx.com', CONFIDENTIALITE: null, SERVEUR: 'wss://meoklyx-monstres.fly.dev/zigbonk', // serveur partagé avec Splouk (repos/serveur-jeux) ; null cache les modes en ligne
  FICHES: { android: null, ios: null },
  PUBS_ESSAI: true, // annonces de démonstration de Google tant que les vrais blocs AdMob n'existent pas
  PUBS: { android: null, ios: null }, // { banner, interstitial, rewarded } par plateforme, blocs propres à ce jeu
  ACHATS: { sansPub: null, pieces1: null, pieces2: null }, // identifiants des stores, à créer avec le nom définitif
  PIECES: { pieces1: 1500, pieces2: 5000, video: 60 }, PRIX_ESSAI: { sansPub: '3,99 €', pieces1: '0,99 €', pieces2: '1,99 €' },
};
