/**
 * @jest-environment node
 *
 * Type des batteries du catalogue (ticket 041-19) : types lus sur les pages, et effet sur les calculs du catalogue entier.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { pousseeMaxDuBuild } from '@/domaine/calcul/poussee';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';

import { buildCompatible } from '../jeux/compatibilite';

/** Listes de la fiche du ticket : un type ajouté ou changé demande sa citation dans la fiche. */
const LIHV = `
  tattu-4s-650-95c-hv-long tattu-r-line-4s-750-95c-hv tattu-4s-850-95c-hv-long tattu-6s-850-95c-hv-long
  geprc-4s-720-100c-lihv geprc-6s-1100-60c-lihv geprc-6s-lihv-1550-60c flywoo-explorer-4s-hv-900-80c
  gnb-4s-lihv-850-120c gnb-6s-lihv-1300-120c gnb-6s-lihv-1500-120c gnb-4s-lihv-650-120c tattu-1s-450-75c
  tattu-1s-550-75c tattu-r-line-2s-hv-550-95c tattu-2s-hv-300-75c tattu-1s-ph2-0-270-75c tattu-1s-bt2-0-270-95c
  dogcom-1s-300-75c dogcom-1s-320-75c cnhl-pizza-1s-350-75c cnhl-ministar-1s-450-70c cnhl-ministar-hv-2s-450-70c
  auline-1s-500-80c auline-2s-hv-450-80c betafpv-lava-1s-550-75c betafpv-bt2-0-1s-300-30c betafpv-bt2-0-1s-550-40c
  betafpv-lava-2s-lihv-450-75c betafpv-lava-ii-2s-lihv-580-95c sub250-1s-380-90c thefpv-1s-300-30c thefpv-1s-450-80c
  thefpv-2s-hv-ph2-0-350-70c thefpv-2s-lihv-380-90c flywoo-explorer-1s-450-80c flywoo-explorer-1s-v2-750-80c
  newbeedrone-nitro-nectar-gold-1s-300-40c happymodel-1s-300-30c gnb-a30-1s-660-90c gnb-a30-1s-720-100c
  gnb-hv-2s-380-90c gnb-hv-2s-450-80c pyrodrone-hyperjuice-1s-300-60c cnhl-ministar-4s-lihv-550-70c
  geprc-4s-lihv-530-90c geprc-4s-lihv-660-90c gnb-4s-lihv-720-100c tattu-2s-hv-650-95c tattu-2s-hv-750-95c
  tattu-4s-hv-450-95c cnhl-ministar-4s-lihv-450-70c betafpv-lava-4s-lihv-550-75c betafpv-lava-bt3-0-2s-lihv-550-75c
  cnhl-ministar-hv-2s-550-70c flywoo-explorer-2s-hv-550-80c cnhl-lightning-4s-lihv-750-120c
  cnhl-ministar-4s-lihv-550-150c betafpv-lava-ii-2s-lihv-680-95c
`;
/** Page absente, muette, qui se contredit, ou sans tension pour confirmer. */
const SANS_TYPE = `
  cnhl-ministar-6s-1300-120c cnhl-ministar-6s-1500-120c cnhl-pizza-6s-1350-150c cnhl-pizza-v2-6s-1200-120c
  cnhl-ultra-black-6s-1050-150c cnhl-ultra-black-6s-1400-150c cnhl-ultra-black-6s-1550-150c cnhl-black-6s-1100-130c
  cnhl-black-v2-6s-1300-130c cnhl-black-v2-6s-1500-130c cnhl-black-v2-4s-1300-130c cnhl-ministar-4s-1500-120c
  geprc-4s-1100-110c-lihv tbs-graphene-4s-650-80c tbs-graphene-6s-660-90c tbs-graphene-6s-850-80c
  betafpv-lava-ii-1s-280-95c betafpv-lava-ii-1s-320-95c betafpv-lava-ii-1s-480-95c betafpv-lava-ii-1s-580-95c
  betafpv-lava-ii-1s-680-95c betafpv-lava-1s-260-80c betafpv-lava-1s-300-75c betafpv-lava-1s-450-75c
  gnb-a30-1s-300-60c gnb-ph2-0-1s-300-80c gnb-ph2-0-1s-380-90c gnb-ph2-0-1s-450-80c gnb-a30-1s-530-90c
  gnb-ph2-0-1s-550-100c newbeedrone-nitro-nectar-gold-1s-250-40c newbeedrone-nitro-nectar-nx69-1s-300-80c
  newbeedrone-nitro-nectar-nx69-1s-550-80c dogcom-bt2-0-1s-330-95c sub250-a30-1s-530-90c gnb-hv-2s-350-70c
  tbs-graphene-6s-500-90c tbs-graphene-4s-1500-75c tbs-graphene-6s-1300-75c
  dogcom-ucell-4s-850-150c dogcom-ucell-6s-650-150c dogcom-ucell-6s-1300-150c dogcom-ucell-6s-1350-150c
  dogcom-ucell-6s-1550-150c thefpv-the-battery-v3-4s-1500 thefpv-the-battery-v3-6s-1100 tattu-1s-220-45c
  dogcom-1s-450-120c tbs-graphene-4s-380-80c
`;
const ids = (liste: string) => liste.trim().split(/\s+/).map((id) => `batterie-${id}`).sort();

const { pieces } = chargerCatalogue();
// Les batteries longue distance du 041-16 ont leurs propres tests.
const batteries = pieces.flatMap((p) => (p.categorie === 'batterie' && !p.classes.includes('7po') ? [p] : []));
const parType = (chimie?: string) => batteries.filter((b) => b.caracteristiques.chimie === chimie).map((b) => b.id).sort();

describe('types du catalogue', () => {
  it('128 lipo, 59 LiHV, aucune Li-ion, 49 sans type', () => {
    expect(batteries).toHaveLength(236);
    expect(parType('lihv')).toEqual(ids(LIHV));
    expect(parType()).toEqual(ids(SANS_TYPE));
    expect([parType('lipo').length, parType('lihv').length, parType('li_ion').length, parType().length]).toEqual([128, 59, 0, 49]);
  });
});

describe('avant / après, avec chaque pièce alimentée du catalogue', () => {
  const base = buildCompatible();
  const poser = (build: BuildResolu, role: string, piece: object): BuildResolu => ({
    ...build, lignes: build.lignes.map((l) => (l.role === role ? ({ ...l, piece } as LigneBuild) : l)),
  });
  const alimentees = pieces.filter((p) => ['moteur', 'esc', 'fc', 'vtx', 'camera'].includes(p.categorie));
  const sansRemarqueLihv = (controles: ReturnType<typeof controlerCompatibilite>) =>
    controles.map((c) => ({ ...c, complements: c.complements.filter((m) => m.cle !== 'cal.elements.lihv') }));

  it('lipo : seule la remarque LiHV disparaît ; LiHV : rien ne change ; aucun nouvel « ok »', () => {
    let retirees = 0;
    // Les contrôles ne lisent que le type, le S, la capacité et le C : un pack de chaque suffit.
    const packs = new Map(batteries.filter((b) => b.caracteristiques.chimie).map((b) => [JSON.stringify(b.caracteristiques), b]));
    for (const batterie of packs.values()) {
      const sansType = { ...batterie, caracteristiques: { ...batterie.caracteristiques, chimie: undefined } };
      for (const piece of alimentees) {
        const build = poser(base, piece.categorie, piece);
        const avant = controlerCompatibilite(poser(build, 'batterie', sansType));
        const apres = controlerCompatibilite(poser(build, 'batterie', batterie));
        const attendu = batterie.caracteristiques.chimie === 'lipo' ? sansRemarqueLihv(avant) : avant;
        if (JSON.stringify(apres) !== JSON.stringify(attendu)) expect([batterie.id, piece.id, apres]).toEqual([batterie.id, piece.id, attendu]);
        if (JSON.stringify(apres) !== JSON.stringify(avant)) retirees++;
      }
    }
    expect(retirees).toBeGreaterThan(0);
  });

  it('poussée, rapport et temps de vol : identiques pour les 236 batteries', () => {
    const chiffres = (batterie: object) => {
      const build = poser(base, 'batterie', batterie);
      return [pousseeMaxDuBuild(build), rapportPousseePoids(build), tempsVol(build, 'freestyle'), tempsVol(build, 'calme')];
    };
    for (const batterie of batteries) {
      expect(chiffres(batterie)).toEqual(chiffres({ ...batterie, caracteristiques: { ...batterie.caracteristiques, chimie: undefined } }));
    }
  });
});
