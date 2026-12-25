/** Pièces FICTIVES pour les tests : aucune n'est une donnée réelle, ne jamais les copier dans `donnees/`. */
const SOURCE = { type: 'fabricant', url: 'https://exemple.test/fiche', verifie_le: '2026-12-01' };

export function tableauFictif(changements: object = {}) {
  return {
    helice: { diametre_po: 5, pas_po: 4, pales: 3 },
    s: 6,
    tension_v: 24,
    points: [
      { gaz_pct: 50, poussee_g: 600, courant_a: 9 },
      { gaz_pct: 100, poussee_g: 1500, courant_a: 38 },
    ],
    ...changements,
  };
}

export function moteurFictif(changements: object = {}, caracteristiques: object = {}) {
  return {
    id: 'moteur-fictif',
    categorie: 'moteur',
    nom: 'Hélios 2207',
    marque: 'Écureuil',
    classes: ['5po'],
    poids_g: 30,
    caracteristiques: {
      taille: '2207',
      kv: 1900,
      entraxe_mm: [16, 16],
      courant_max_a: 40,
      s_min: 4,
      s_max: 6,
      poussee: [tableauFictif()],
      ...caracteristiques,
    },
    source: SOURCE,
    ...changements,
  };
}

/** Pièce réduite au strict nécessaire, sans aucune caractéristique connue. */
export function pieceMinimale(categorie: string, changements: object = {}) {
  return {
    id: `${categorie}-minimal`,
    categorie,
    nom: 'Pièce minimale',
    classes: ['65mm'],
    poids_g: 5,
    caracteristiques: {},
    source: SOURCE,
    ...changements,
  };
}

export function fichierFictif(pieces: object[], versionCatalogue = '2026.12.1') {
  return { versionCatalogue, pieces };
}
