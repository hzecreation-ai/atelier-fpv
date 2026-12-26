# 030 — Rendre visible les batteries

- Taille : S — Écran : oui — US : BAT-1 à BAT-7, QUAD-4
- Dépend de : 023, 025, 026, 027, 028, 029.
- Branche : `feature/019-calculateur-visible`, commune aux 019, 023 et 030 (une seule QA)
- Statut : **terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil** : critères du Galaxy encore ouverts

## But
Dans une version diffusée, le pilote enregistre ses batteries, les retrouve en les scannant, compte leurs cycles, et reçoit un rappel quand l'une reste chargée.

Dans Expo Go, rien ne change : toutes les fonctions y restent visibles (ADR 0010).

## Avant toute diffusion réelle
- **`sauvegarde` reste cachée** : elle sera rendue visible après le 032 et l'essai sur le téléphone. Les quatre fonctions sont diffusées ensemble (chef de projet, 2026-12-26, fiche 019).
- Les textes « sans sauvegarde » restent nécessaires : aide de la photo d'un quad, QR code inconnu.
- Les textes `…_sans_quad` et `…_sans_batterie` du 019 ne s'affichent plus avec ces réglages. Ils sont à retirer avec les textes « sans sauvegarde », dans le ticket qui rendra la sauvegarde visible. **Fait au 060.**

## Critères d'acceptation

### Vérifiés par des tests
- [x] Version diffusée : onglets Batteries, Builds, Atelier et Plus ; l'appli s'ouvre sur Batteries. Rappels préparés au lancement.
- [x] Aucun écran ni texte ne mène à la sauvegarde ou ne la promet.
- [x] Parcours complet : série de trois, planche, relance, deux étiquettes scannées à la suite, cycles et « -1 », quad utilisé, première charge et autorisation, lot chargé, rappel touché, mise en stockage, gonflée, retirée, batterie associée au quad, relance.
- [x] Une gonflée ou une retirée n'est plus proposée : ni vol, ni charge, ni quad. Son étiquette affiche d'abord l'avertissement.

### À essayer sur le Galaxy S25 Ultra
Chaque écran a ses essais dans sa fiche, « Vérifiés sur le Galaxy S25 Ultra » : **024** (liste, série), **025** (impression, étiquettes), **026** (scan en moins de 5 s, caméra), **027** (rappels, canal), **028** (résistance interne), **029** (batteries d'un quad). S'y ajoute :
- [ ] D'une traite, en mode avion : créer une série, imprimer ou partager sa planche, scanner deux étiquettes, noter un cycle sur chacune, marquer le lot chargé, fermer complètement l'appli, la rouvrir. Tout est là.
- [ ] Appli fermée, rappel de stockage touché : « Marquer en stockage » s'ouvre, le retour mène à la liste.
- [ ] Version installable : caméra demandée à l'ouverture du scanner, notifications après la première charge, jamais au lancement.

## Réalisation (2026-12-26)
- `src/fonctions.ts` : `batteries: true`. Aucun autre code ni texte changé.
- `tests/ui/parcours-batteries.test.tsx` (nouveau) : `__DEV__` faux et vrais interrupteurs ; caméra, impression et notifications simulées. Les étiquettes scannées sont celles de la planche, relues par un vrai décodeur.
- `tests/ui/version-diffusee.test.tsx` : liste des textes des batteries qui parlent de la sauvegarde ; contrôle des rappels au lancement resserré (il passait sans eux).
- `tests/ui/appli.test.tsx` : quatre onglets attendus dans une version diffusée. Ce fichier est donc rouge sur le seul commit du 023, qui n'en avait que trois ; il est vert ici.

### Comment tester
`npx jest tests/ui/parcours-batteries tests/ui/version-diffusee src/fonctions`.

Contre-épreuve : onze défauts introduits un par un. Huit sont détectés par ces fichiers, deux par d'autres : `scanner.test.tsx` (aide du QR code inconnu) et `charge-rappels.test.tsx` (« Rappel de stockage » absent de Plus). Le dernier, le quad non enregistré dès son choix, n'a pas d'effet visible dans ce parcours : il l'est de toute façon en quittant la fiche.

Suite complète non lancée (QA).

## Revue + QA (2026-12-26)
**Verdict : vert.** Passe commune aux 019, 023 et 030 : détail et remarques dans la fiche 019.

Pour les batteries :
- **Consignes de sécurité** (`docs/besoins.md` §6.6, 42 textes) : 29 lus à l'écran ou dans une notification, en version diffusée. Les 13 autres ne s'affichent qu'après une panne, une saisie ou selon le nombre de batteries. Aucun ne dépend d'un interrupteur, et ils ont leurs propres tests.
- **Rappels** : aucun tant qu'aucune batterie n'est chargée. L'explication vient avant la demande du téléphone, posée une seule fois.

**Non vérifié** : essai sur appareil, dont une vraie notification touchée, appli fermée.
