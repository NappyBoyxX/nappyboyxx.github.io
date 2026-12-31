// Réglages de publication. null : la fonction reste cachée, sauf en essai (adresse avec ?app).
globalThis.Reglages = {
  VERSION: "0.11", NOM: 'Zigbonk', SITE: 'https://meoklyx.com/essai-trace/', CONTACT: 'contact@meoklyx.com', CONFIDENTIALITE: null, SERVEUR: 'wss://meoklyx-monstres.fly.dev/zigbonk', // serveur partagé avec Splouk (repos/serveur-jeux) ; null cache les modes en ligne
  FICHES: { android: null, ios: null },
  PUBS_ESSAI: true, // version d'essai : annonces de démonstration de Google, achats simulés et gratuits (écrit dans la boutique). À passer à false pour les stores.
  PUBS: { android: null, ios: null }, // { banner, interstitial, rewarded } par plateforme, blocs propres à ce jeu
  ACHATS: { sansPub: null, pieces1: null, pieces2: null, pieces3: null, pieces4: null }, // identifiants des stores, à créer avec le nom définitif
  PIECES: { pieces1: 1500, pieces2: 5000, pieces3: 15000, pieces4: 40000, video: 60 }, PRIX_ESSAI: { sansPub: '3,99 €', pieces1: '0,99 €', pieces2: '1,99 €', pieces3: '4,99 €', pieces4: '9,99 €' },
};
