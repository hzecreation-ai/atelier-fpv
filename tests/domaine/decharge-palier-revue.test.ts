/**
 * @jest-environment node
 *
 * Revue du ticket 062 : le palier ne s'ouvre que si le même build serait « ok » avec une batterie sans limite, une
 * donnée aberrante ne l'ouvre jamais, et les deux courants affichés diffèrent toujours quand l'appli n'a pas dit « ok ».
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import type { PieceCatalogueDe } from '@/catalogue/schema';
import { controlerDecharge } from '@/domaine/compatibilite/electrique';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';

import { buildCompatible, NOMBRES_ILLISIBLES } from '../jeux/compatibilite';

const PROCHE = 'cal.decharge.proche';

it('catalogue : « proche » exige un « ok » avec une batterie sans limite, une hélice de 2 pouces et pas de Li-ion', () => {
  const { pieces } = chargerCatalogue();
  const de = <C extends 'moteur' | 'helice'>(categorie: C) => pieces.filter((p) => p.categorie === categorie) as PieceCatalogueDe<C>[];
  const helices = de('helice').filter((_, i) => i % 9 === 0);
  const faux: string[] = [];
  let proches = 0;
  let refuses = 0;
  for (const moteur of de('moteur')) {
    for (const helice of helices) {
      const reponse = (s: number, c: number, chimie?: string) => {
        const batterie = { categorie: 'batterie', id: 'x', nom: 'x', caracteristiques: { s, capacite_mah: 1000, c, chimie } };
        const lignes = [moteur, helice, batterie].map((piece) => ({ role: piece.categorie, quantite: 1, piece }) as LigneBuild);
        return controlerDecharge({ id: 'b', nom: 'b', lignes });
      };
      for (const s of [4, 6]) {
        const { moteurs_a } = reponse(s, 0.001).message.parametres as { moteurs_a?: number };
        if (!moteurs_a) continue;
        const sansLimite = reponse(s, 1e6).niveau === 'ok' && (helice.caracteristiques.diametre_po ?? 0) >= 2;
        for (const part of [0.81, 0.99]) {
          const estProche = reponse(s, part * moteurs_a).message.cle === PROCHE;
          if (estProche) proches += 1;
          else refuses += 1;
          if (estProche && !sansLimite) faux.push(`${part} ${s}S ${moteur.id} ${helice.id}`);
          if (reponse(s, part * moteurs_a, 'li_ion').niveau !== 'orange') faux.push(`li_ion ${moteur.id} ${helice.id}`);
        }
      }
    }
  }
  expect(faux).toEqual([]);
  expect([proches > 500, refuses > 500]).toEqual([true, true]);
});

describe.each(NOMBRES_ILLISIBLES)('donnée %s : jamais « ok » ni « proche »', (_cas, valeur) => {
  const fiche = { courant_max_a: 40, poussee: undefined };
  it.each<[string, BuildResolu]>([
    ['capacité', buildCompatible({ moteur: fiche, batterie: { capacite_mah: valeur, c: 159 } })],
    ['C', buildCompatible({ moteur: fiche, batterie: { capacite_mah: 1000, c: valeur } })],
    ['S', buildCompatible({ moteur: fiche, batterie: { capacite_mah: 1000, c: 159, s: valeur } })],
    ['courant', buildCompatible({ moteur: { ...fiche, courant_max_a: valeur }, batterie: { capacite_mah: 1000, c: 159 } })],
    ['diamètre', buildCompatible({ moteur: fiche, helice: { diametre_po: valeur }, batterie: { capacite_mah: 1000, c: 159 } })],
    ['pales', buildCompatible({ moteur: fiche, helice: { pales: valeur }, batterie: { capacite_mah: 1000, c: 159 } })],
  ])('%s', (_nom, build) => {
    const { niveau, message } = controlerDecharge(build);
    expect([niveau === 'ok', message.cle === PROCHE]).toEqual([false, false]);
  });
});

it('capacité et C entiers : jamais deux fois le même courant affiché sans « ok »', () => {
  const nombre = new Intl.NumberFormat('fr');
  let vus = 0;
  for (let capacite_mah = 301; capacite_mah < 2300; capacite_mah += 7) {
    for (const c of [75, 95, 101, 120, 150]) {
      const batterie_a = (capacite_mah * c) / 1000;
      // Le courant de moteur au centième juste au-dessus de la batterie, puis celui d'au-dessous.
      for (const courant_max_a of [Math.ceil(batterie_a * 25) / 100, Math.floor(batterie_a * 25) / 100]) {
        const { niveau, message } = controlerDecharge(buildCompatible({ moteur: { courant_max_a, poussee: undefined }, batterie: { capacite_mah, c } }));
        const p = message.parametres as { batterie_a: number; moteurs_a: number };
        if (niveau === 'ok') continue;
        vus += 1;
        expect(nombre.format(p.batterie_a)).not.toBe(nombre.format(p.moteurs_a));
      }
    }
  }
  expect(vus).toBeGreaterThan(500);
});
