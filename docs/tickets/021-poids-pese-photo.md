# 021 — Poids pesé et photo du quad

> **Validé par le porteur le 2026-12-25** : maquette, poids toujours pesé sans batterie (D26).

- Taille : S — Écran : oui — US : QUAD-2, QUAD-1 pour la photo (parent P2)
- Dépend de : 020, **047** (colonne `quad.poids_pese_le`, migration 002 et format v2), **049** (pesée et avis « à vérifier »)
- Statut : en revue

## But
Noter ce que dit la balance, comprendre l'écart avec le calcul, et reconnaître son quad d'un coup d'œil.

Références : `docs/design/maquettes-020-022-029.md` §2, §4, §7 et §9.

## Dans ce ticket
1. Saisir, modifier, retirer le poids pesé ; écart avec le calcul.
2. Avis « À vérifier » quand une pièce a changé depuis la pesée.
3. Prendre, choisir, retirer une photo ; vignette dans la liste.

## Règles

### Poids
- **Toujours sans batterie**, comparé au calculé sans batterie. Chaque poids porte son mot, « Pesé » ou « Calculé ».
- **Écart** = pesé − calculé, au dixième, sans couleur ni jugement. Absent si le calculé manque ou si la pesée est dépassée.
- **Date de pesée** : écrite à chaque enregistrement, même du même chiffre ; vidée quand le poids est retiré.
- **Pesée dépassée** : l'historique contient un changement plus récent que cette date (pièce ou divers posé, remplacé ou retiré). Le poids reste, avec sa date et « À vérifier ».
  - Ne comptent pas : la batterie prévue et « Corriger ici » (022).
  - Changement annulé : l'avis part.
  - Poids sans date : dépassé si un tel changement existe, valable sinon.
- **Pesé avec la batterie ?** [P] Avertissement, sans bloquer, si la batterie prévue pèse au moins 50 g et si la saisie est strictement à moins d'une demi-batterie du calculé avec batterie.
- **Liste** : pesé s'il est valable, sinon calculé avec « estimation ».

### Photo
- Une par quad. L'autorisation est demandée à l'appui, pas avant ; un refus laisse toujours l'autre chemin.
- L'appli garde une copie réduite, **sans aucune donnée de position**. L'original n'est ni modifié ni effacé.
- Retirer la photo : « Annuler » pendant 6 s, puis le fichier est effacé. Supprimer le quad efface aussi le fichier.
- La nouvelle photo ne remplace l'ancienne qu'une fois enregistrée.

## Textes
Ceux du §7 de la maquette, mot pour mot.

## Critères d'acceptation

### Vérifiés par des tests
- [x] 512 saisi pour 494,2 calculé : « 17,8 g de plus que le calcul », avant validation. 494,2 : « Même poids que le calcul ».
- [x] Même quad, 697,2 g avec sa batterie de 203 g : avertissement à 596, 715 et 798, pas à 595 ni à 799. L'enregistrement marche dans tous les cas.
- [x] Batterie prévue de 49 g, ou absente : jamais d'avertissement.
- [x] Vide, 0, négatif ou « abc » : `perso.poids.invalide`, rien d'enregistré.
- [x] Changement de pièce après la pesée : « À vérifier », date de pesée, aucun écart, même après redémarrage ; la liste montre le calculé. Enregistrer le même chiffre efface l'avis.
- [x] Changement annulé : l'avis part. Batterie prévue changée : pas d'avis.
- [x] Poids sans date, sans changement : écart affiché, « Pesé » sans date. Avec un changement : « À vérifier ».
- [x] Export puis import : poids et date de pesée retrouvés.
- [x] Calculé manquant : pesé affiché, « Donnée manquante », pas d'écart.
- [x] Appareil photo refusé, galerie refusée, choix annulé, photo illisible, téléphone plein : les textes prévus ; l'ancienne photo reste.
- [x] Fichier photo absent : fiche et liste s'ouvrent, « Photo introuvable ».
- [x] Copie d'une photo géolocalisée : aucune donnée de position dans le fichier.
- [x] Photo retirée puis « Annuler » : elle revient. Délai passé, ou quad supprimé : plus de fichier.
- [x] « Pesé » et « Calculé » lus avec leur valeur. Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Prendre une photo, en choisir une, refuser chaque autorisation deux fois.
- [ ] Effacer l'original de la galerie : la fiche garde sa photo.
- [ ] Saisie du poids : clavier numérique, écart et bouton visibles clavier ouvert.
- [ ] Captures nuit et terrain pour le porteur : pesé et calculé, pesée à vérifier, panneau photo.

## Technique
- `expo-image-picker`, `expo-image-manipulator` et `expo-file-system` par `npx expo install` ; présence dans Expo Go à confirmer.
- Taille de la copie, tranchée le 2026-12-26 : **1 200 px au plus sur le grand côté, JPEG qualité 0,6**.
- La sauvegarde des photos est traitée par le 031.

## Hors périmètre
Plusieurs photos, recadrage à la main, peser avec la batterie, historique des pesées.

## Réalisation (2026-12-26)

**Bibliothèques** : `expo-image-picker` et `expo-image-manipulator` ajoutées par `npx expo install`, `expo-file-system` déjà là. Toutes trois « Included in Expo Go » dans la documentation du SDK 58.

| Quoi | Où |
|---|---|
| Écart, « pesé avec la batterie ? » | `src/domaine/calcul/pesee.ts`, seuils dans `parametres.ts` et `docs/sources.md` |
| Écran de saisie | `app/quad/[id]/pesee.tsx`, `src/ui/quads/pesee.ts` |
| Pesé et calculé sur la fiche | `src/ui/quads/PoidsQuad.tsx` |
| Photo en tête de fiche, panneau | `src/ui/quads/PhotoQuad.tsx`, `PanneauPhoto.tsx` |
| Fichiers des photos | `src/photos/index.ts` (copie, retrait, nettoyage), `jpeg.ts` (métadonnées), `choisir.ts` (autorisation, appareil, galerie) |
| Liste | `src/ui/quads/LigneQuad.tsx` |
| Commun | `Confirmation.tsx` : option `onDisparue` ; `Dialogue.tsx` : `Fenetre bas` |

**Photo, règles tenues**
- La copie est relue octet par octet et toutes ses métadonnées sont retirées : la documentation d'Expo ne dit pas ce que devient la position. Testé sur un vrai JPEG géolocalisé fabriqué pour le test, avec un faux traitement d'image qui garde tout.
- La base fait foi : une photo est écrite, puis notée, puis l'ancienne est effacée. Un fichier noté nulle part est effacé après chaque opération et à l'ouverture de l'appli, donc aussi après une fermeture pendant le délai. Base illisible : rien n'est effacé.
- Le fichier part quand la confirmation disparaît, pas après 6 s comptées à part : avec un lecteur d'écran, elle reste plus longtemps.
- Les copies de travail des bibliothèques, dont une garde la position, sont vidées du cache après chaque photo et à l'ouverture.

**Sauvegarde : modifiée, à relire de près.** Cette fiche renvoie au 031, mais les 031a, 031c et 031d renvoient au 021, et rien n'était branché : export sans photos, import qui les perdait. Le texte validé `quad.photo.aide` aurait été faux. `useExport` et `useImport` lisent et rangent donc les photos ; le format ne change pas. Anciennes photos effacées après la réussite de l'import seulement ; après un échec, elles restent.

**Écarts et textes à confirmer par le PO**
1. Autorisation de la caméra sur iPhone : « Aucune image n'est enregistrée » (026) devient faux. Mis : « La caméra sert à lire le QR code de tes batteries et à prendre la photo de ton quad. »
2. Autorisation des photos sur iPhone, texte absent de la maquette. Mis : « Tes photos servent à choisir celle de ton quad. L'appli en garde une copie, sur ton téléphone. »
3. Autorisation refusée : bouton « Annuler » ajouté sous les deux de la maquette. Sans lui, l'iPhone, sans bouton retour, n'a pas de sortie.
4. Galerie refusée : « Prendre une photo » proposé en principal, comme l'inverse pour l'appareil.
5. Avertissement « avec batterie » : l'écart reste affiché au-dessus (la planche, sur un extrait, ne le montre pas).
6. Écart : les deux poids sont arrondis au dixième d'abord, pour que la soustraction tombe juste à l'écran.
7. « Enregistrer le poids » est fixe en bas de l'écran, pour rester visible clavier ouvert ; la planche le met sous l'aide.

**Tests** : `tests/domaine/pesee`, `tests/photos/*`, `tests/ui/quads-pesee`, `tests/ui/quads-photo`, plus export et import dans `tests/ui/sauvegarde` et `import-sauvegarde`. Suite complète : 193 suites, 7 841 tests verts. Types, lint, expo-doctor (20/20) et export Android + iOS verts. 31 contre-épreuves, toutes détectées. Tests existants adaptés : `quads.test` et `quads-revue.test` (le poids se lit « Calculé, 494,2 g, estimation »), `import-sauvegarde` (la photo est maintenant gardée).

**Non vérifié sur appareil** : appareil photo, galerie, refus d'autorisation, orientation d'une vraie photo, poids réel d'une copie (environ 200 Ko, estimation), clavier ouvert. iPhone : jamais essayé.

**À savoir pour l'essai**
- Android 13 et plus : la galerie du système s'ouvre sans demander d'autorisation. « Galerie refusée » n'y est donc pas reproductible ; elle l'est sous Android 12 et sur iPhone.
- Limite acceptée : si Android ferme l'appli pendant que l'appareil photo est ouvert, la photo est à reprendre.
