/** Lance la vraie appli (dossier `app/`) dans un test d'écran. Le stockage du téléphone est simulé en mémoire. */
import { renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { StyleSheet } from 'react-native';

import { DELAI_DOUBLE_APPUI_MS } from '@/domaine/parametres';
import type { Fonction } from '@/fonctions';
import * as fonctions from '@/fonctions';

export async function lancerAppli() {
  const rendu = await renderRouter('./app');
  await screen.findAllByRole('tab');
  return rendu;
}

/** Ouvre un écran par son adresse et attend ses données : avant, il n'a que son bouton de retour. */
export async function ouvrirEcran(initialUrl: string) {
  const rendu = await renderRouter('./app', { initialUrl });
  await waitFor(() =>
    expect(screen.queryAllByRole('header').length + screen.queryAllByRole('button').length).toBeGreaterThan(1),
  );
  return rendu;
}

/**
 * À appeler en tête d'un fichier qui lance l'appli. Le premier lancement charge tous ses modules
 * (1,5 s sur un poste libre, contre 0,1 s ensuite) et pouvait dépasser les 5 s d'un test sur un poste
 * chargé. Il est fait ici, avec son propre délai : chaque test garde celui de 5 s.
 *
 * `adresses` : écrans à ouvrir aussi. React Native ne charge un composant (liste, champ…) qu'à sa
 * première utilisation : sans cela, le premier test qui ouvre l'écran paie ce chargement.
 */
export function prechargerAppli(...adresses: string[]) {
  beforeAll(async () => {
    const rendu = await lancerAppli();
    await rendu.unmount();
    for (const initialUrl of adresses) {
      const ecran = await renderRouter('./app', { initialUrl });
      await ecran.unmount();
    }
  }, 30_000);
}

/** Version diffusée simulée, avec seulement ces fonctions rendues visibles. */
export function simulerVersionDiffusee(...visibles: Fonction[]) {
  jest
    .spyOn(fonctions, 'estVisible')
    .mockImplementation((fonction) => visibles.includes(fonction));
}

/** Un bouton qui s'ouvre sous le doigt ne répond pas pendant la première seconde. À appeler une fois son écran affiché. */
export const passerPremiereSeconde = () => void jest.setSystemTime(Date.now() + DELAI_DOUBLE_APPUI_MS);

/**
 * « Annuler » de la confirmation ne répond pas pendant la première seconde : avance l'heure, que le lanceur fige,
 * sans déclencher les minuteries. À appeler une fois la confirmation affichée.
 */
export const passerDelaiAnnuler = () => void jest.setSystemTime(Date.now() + DELAI_DOUBLE_APPUI_MS);

type Element = ReturnType<typeof screen.getByRole>;

/** Style final d'un élément, tous tableaux aplatis. */
export const styleDe = (element: Element) => StyleSheet.flatten(element.props.style) as Record<string, unknown>;

/** Noms des onglets affichés, dans l'ordre. */
export const onglets = () => screen.getAllByRole('tab').map((onglet) => onglet.props.accessibilityLabel as string);
