import type { MessageControle } from '@/domaine/compatibilite/resultat';

/** Fonction de traduction d'i18next, réduite à ce qui sert ici : les clés viennent du moteur. */
type Traduire = (cle: never, parametres: never) => unknown;

/** Texte d'un message de contrôle, y compris ses paramètres eux-mêmes à traduire. */
export function traduireMessage(t: Traduire, { cle, parametres, textes = {} }: MessageControle): string {
  const traduits = Object.entries(textes).map(([nom, liste]) => [
    nom,
    liste.map((texte) => traduireMessage(t, texte)).join(', '),
  ]);
  // Clé connue seulement à l'exécution : le typage strict des clés ne s'applique pas.
  return String(t(cle as never, { ...parametres, ...Object.fromEntries(traduits) } as never));
}
