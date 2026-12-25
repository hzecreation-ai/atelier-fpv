/**
 * Le moteur rend des clés, sans pouvoir vérifier qu'elles existent : ce test affiche
 * chaque explication avec la vraie configuration i18next.
 */
import type { Estimation, Explication } from '@/domaine/modele/estimation';
import { poidsTotal } from '@/domaine/calcul/poids';
import { pousseeMaxDuBuild } from '@/domaine/calcul/poussee';
import { prixTotal } from '@/domaine/calcul/prix';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import { i18n } from '@/i18n';

import { buildAvecPiece, buildComplet, moteur, tableau } from '../jeux/builds';

// Clé connue seulement à l'exécution : le typage strict des clés ne s'applique pas ici.
const traduire = ({ cle, parametres }: Explication) => String(i18n.t(cle as never, parametres as never));

const vide = buildComplet({ lignes: [] });
const approche = buildAvecPiece('moteur', moteur([tableau(5, 4.1, 3, 6, 1500)]));

const estimations: [string, Estimation][] = [
  ['poids avec batterie', poidsTotal(buildComplet()).avecBatterie],
  ['poids sans batterie', poidsTotal(buildComplet()).sansBatterie],
  ['poids manquant', poidsTotal(vide).avecBatterie],
  ['quantité manquante', prixTotal({ ...vide, lignes: [{ role: 'vtx', quantite: 0, piece: { id: 'v', categorie: 'vtx', nom: 'VTX', caracteristiques: {} } }] })],
  ['prix complet', prixTotal(buildComplet())],
  ['prix incomplet', prixTotal(buildAvecPiece('vtx', { prix_centimes: undefined }))],
  ['prix manquant', prixTotal(vide)],
  ['poussée exacte', pousseeMaxDuBuild(buildComplet())],
  ['poussée approchée', pousseeMaxDuBuild(approche)],
  ['poussée saisie', pousseeMaxDuBuild(buildComplet({ poussee_saisie_g: 1500 }))],
  ['poussée manquante', pousseeMaxDuBuild(vide)],
  ['rapport', rapportPousseePoids(buildComplet())],
  ['rapport manquant', rapportPousseePoids(vide)],
];

describe('textes du calcul', () => {
  it.each(estimations)('%s : texte existant et entièrement rempli', (_cas, { explication, manquants }) => {
    expect(i18n.exists(explication.cle)).toBe(true);
    const texte = traduire(explication);
    expect(texte).not.toMatch(/\{\{|undefined|NaN/);
    for (const { role, donnee } of manquants) {
      expect(i18n.exists(`cal.role.${role}`)).toBe(true);
      expect(i18n.exists(`cal.manquant.${donnee}`)).toBe(true);
    }
  });

  it('écrit les nombres à la française et cite l’hélice du tableau', () => {
    const texte = traduire(pousseeMaxDuBuild(approche).explication).replace(/\s/g, ' ');
    expect(texte).toContain('4 × 1 500 g');
    expect(texte).toContain('(5 × 4,1 pouces, 3 pales)');
  });

  it.each(['insuffisant', 'juste', 'tranquille', 'freestyle', 'tres_nerveux'])('étiquette « %s »', (etiquette) => {
    expect(i18n.exists(`cal.etiquette.${etiquette}`)).toBe(true);
  });
});
