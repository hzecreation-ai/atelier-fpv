/**
 * Le moteur rend des clés, sans pouvoir vérifier qu'elles existent : ce test affiche
 * chaque explication avec la vraie configuration i18next.
 */
import type { Estimation, Explication } from '@/domaine/modele/estimation';
import { courantStationnaire } from '@/domaine/calcul/courant';
import { poidsTotal } from '@/domaine/calcul/poids';
import { pousseeMaxDuBuild } from '@/domaine/calcul/poussee';
import { prixTotal } from '@/domaine/calcul/prix';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import { FACTEURS_STYLE_VOL } from '@/domaine/parametres';
import { i18n } from '@/i18n';

import { buildAvecPiece, buildComplet, moteur, tableau } from '../jeux/builds';
import { enEspacesSimples } from '../jeux/textes';

// Clé connue seulement à l'exécution : le typage strict des clés ne s'applique pas ici.
const traduire = ({ cle, parametres }: Explication) => enEspacesSimples(String(i18n.t(cle as never, parametres as never)));

const vide = buildComplet({ lignes: [] });
const approche = buildAvecPiece('moteur', moteur([tableau(5, 4.1, 3, 6, 1500)]));

const sansTableau = buildAvecPiece('moteur', moteur([]));
const deuxBatteries = buildComplet({ lignes: buildComplet().lignes.map((l) => (l.role === 'batterie' ? { ...l, quantite: 2 } : l)) });
/** Poussée saisie de 3 000 g, tableau à 1 650 g ; `poids_g` : poids total voulu (410 g hors châssis). */
const auDela = (poids_g: number) => ({ ...buildAvecPiece('chassis', { poids_g: poids_g - 410 }), poussee_saisie_g: 3000 });
/** Courant illisible à plein gaz : dernière mesure complète à 1 200 g. */
const courantInconnu = (poids_g: number) => {
  const points = [[50, 600, 9], [75, 1200, 25], [100, 1650, NaN]].map(([gaz_pct, poussee_g, courant_a]) => ({ gaz_pct, poussee_g, courant_a }));
  const { lignes } = buildAvecPiece('chassis', { poids_g: poids_g - 410 });
  const piece = moteur([{ ...tableau(5.1, 3.6, 3, 6, null), points }]);
  return buildComplet({ lignes: lignes.map((l) => (l.role === 'moteur' ? { ...l, piece } : l)) });
};
const vol3d = buildAvecPiece('helice', { caracteristiques: { diametre_po: 5.1, pas_po: 3.6, pales: 3, profil_3d: true } });
const tropLourd = buildComplet({ poussee_saisie_g: 100 });
const dansLeTableau = buildAvecPiece('moteur', moteur([{ ...tableau(5.1, 3.6, 3, 6, 1650), points: [{ gaz_pct: 10, poussee_g: 100, courant_a: 2 }, { gaz_pct: 100, poussee_g: 1650, courant_a: 40 }] }]));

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
  ['poussée manquante, vol 3D', pousseeMaxDuBuild(vol3d)],
  ['rapport', rapportPousseePoids(buildComplet())],
  ['rapport manquant', rapportPousseePoids(vide)],
  ['courant lu entre deux mesures', courantStationnaire(dansLeTableau)],
  ['courant sous le tableau', courantStationnaire(buildComplet())],
  ['courant, trop lourd', courantStationnaire(tropLourd)],
  ['courant manquant', courantStationnaire(sansTableau)],
  ['temps de vol', tempsVol(buildComplet(), 'calme')],
  ['temps de vol, repli', tempsVol(sansTableau, 'freestyle')],
  ['temps de vol, tableau sans courant', tempsVol(buildAvecPiece('moteur', moteur([{ ...tableau(5.1, 3.6, 3, 6, 1650), points: [{ gaz_pct: 100, poussee_g: 1650, courant_a: 40 }] }])), 'calme')],
  ['temps de vol, trop lourd', tempsVol(tropLourd, 'calme')],
  ['temps de vol, capacité manquante', tempsVol(buildAvecPiece('batterie', { caracteristiques: {} }), 'calme')],
  ['temps de vol, plusieurs batteries', tempsVol(deuxBatteries, 'calme')],
  ['temps de vol, au-delà du tableau', tempsVol(auDela(6700), 'freestyle')],
  ['temps de vol, courant inconnu', tempsVol(courantInconnu(4801), 'freestyle')],
  ['temps de vol, non calculable', tempsVol(buildAvecPiece('batterie', { caracteristiques: { s: 6, capacite_mah: 1e305 } }), 'calme')],
  ['temps de vol, style manquant', tempsVol(buildComplet(), undefined)],
  ['temps de vol, correction invalide', tempsVol(buildComplet(), 'calme', 0)],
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
    const texte = traduire(pousseeMaxDuBuild(approche).explication);
    expect(texte).toContain('4 × 1 500 g');
    expect(texte).toContain('(5 × 4,1 pouces, 3 pales)');
  });

  it('au-delà du tableau : une décimale seulement si les deux poussées s’affichent pareil', () => {
    const texte = (poids_g: number) => traduire(tempsVol(auDela(poids_g), 'freestyle').explication);
    expect(texte(6700)).toContain('demande 1 675 g de poussée par moteur rien que pour tenir en l\'air, plus que la plus forte mesure du tableau du moteur (1 650 g)');
    expect(texte(6601)).toContain('demande 1 650,3 g'); // 1 650,25 g
    expect(texte(6600.08)).toContain('demande 1 650,02 g'); // une décimale ne suffirait pas
  });

  it('courant inconnu : une décimale si les deux poussées s’affichent pareil', () => {
    const texte = (poids_g: number) => traduire(tempsVol(courantInconnu(poids_g), 'freestyle').explication);
    expect(texte(4801)).toMatch(/demande 1 200,3 g .* au-delà de 1 200 g\./);
    expect(texte(6600)).toMatch(/demande 1 650 g .* au-delà de 1 200 g\./);
  });

  // Texte de sécurité fixé par le PO (ticket 003, réponse 4) : mot pour mot.
  it('a le rappel de sécurité affiché sous le temps de vol', () => {
    expect(enEspacesSimples(i18n.t('cal.temps_vol.securite'))).toBe(
      'Ne te fie pas à ce temps pour atterrir : surveille la tension de ta batterie en vol et suis les consignes de son fabricant.',
    );
  });

  it.each(Object.keys(FACTEURS_STYLE_VOL))('style de vol « %s »', (style) => {
    expect(i18n.exists(`cal.style_vol.${style}`)).toBe(true);
  });

  it('arrondit courants et poids dans les phrases du temps de vol', () => {
    // 530,5 ÷ 4 = 132,625 g ; 9 A × 132,625 ÷ 600 = 1,989375 A ; × 4 × 1,2 = 9,549 A
    expect(traduire(courantStationnaire(buildComplet()).explication)).toMatch(/^1,99 A par moteur .* 132,6 g .* 600 g/);
    expect(traduire(tempsVol(buildComplet(), 'calme').explication)).toContain('courant moyen de 9,5 A');
    expect(traduire(tempsVol(sansTableau, 'freestyle').explication)).toContain("500 W par kilo, selon la taille d'hélice");
  });

  it.each(['insuffisant', 'juste', 'tranquille', 'freestyle', 'tres_nerveux'])('étiquette « %s »', (etiquette) => {
    expect(i18n.exists(`cal.etiquette.${etiquette}`)).toBe(true);
  });
});
