# 058 — Glossaire

- Taille : S — Écran : oui — Priorité : **obligatoire avant la première version** (PO, 2026-12-26)
- Dépend de : 015, 016, 033a.
- Statut : **en revue** (2026-12-26). **Non vérifié sur appareil.**

## But
Un débutant comprend les sigles sans quitter l'appli. `docs/besoins.md` §3 promet un premier build « sans connaître tous les termes ».

Références : `docs/design/maquettes-058.md` et sa planche ; `docs/besoins.md` §5 et §6.6 ; écran « À propos » (033a).

Remplace la réponse 5 du PO dans la fiche 010 (« pas d'écran glossaire complet au MVP »).

## Dans ce ticket
1. Page « Glossaire », texte seul, sans recherche ni dépliage : 18 entrées en trois sections.
2. Deux entrées seulement : une ligne dans Plus, juste avant « À propos » ; un lien discret sous la liste des pièces d'un build.

## Règles
- **Une clé par entrée**, « Mot : définition », coupée à l'affichage au premier « : » entouré d'espaces.
- **`glossaire.tension_stockage` et `glossaire.batterie_gonflee`** : textes inchangés, et toujours affichés là où ils sont aujourd'hui.
- **Batterie gonflée** : texte entier, icône et mot en rouge, sur une surface. Pas d'aplat rouge.
- **Aucun nouveau composant de base, aucune nouvelle bibliothèque.**

## Textes
`maquettes-058.md` §3, mot pour mot. Définitions [P].
`glossaire.types` parle de charge : l'ajouter aussi au tableau du §6.6 de `docs/besoins.md`, dans le même commit que `fr.json`. Le nombre de textes attendu par `tests/ui/version-diffusee-revue.test.tsx` augmente d'un, et ce test doit ouvrir le glossaire. Texte à faire relire par le pilote expérimenté.

## Critères d'acceptation

### Critères du PO
- [x] La page s'ouvre sans réseau depuis Plus et depuis un build ; le retour ramène à l'écran de départ, le build intact.
- [x] Tous les textes visibles sans appui ; `glossaire.batterie_gonflee` jamais tronqué.
- [x] Titres de section annoncés par TalkBack ; police au maximum : rien de coupé (titres vérifiés par test, police × 2 dans un navigateur ; TalkBack à écouter sur l'appareil).
- [x] La ligne de Plus reste visible si le calculateur est caché.
- [x] Le résumé du build reste visible en bas de l'écran, le lien ne le recouvre pas.

### Précisions de la maquette, vérifiées par des tests
- [x] Les 18 entrées sont affichées dans l'ordre du §3 ; mot, « : » et définition mis bout à bout redonnent le texte de `fr.json`. Une entrée sans séparateur fait échouer le test.
- [x] « C » et « Lipo, LiHV, Li-ion », qui ont deux « : », sont coupés au premier.
- [x] Une entrée est un seul arrêt du lecteur d'écran, lu avec son texte complet. Titres : la page et les trois sections, rien d'autre.
- [x] Retour du téléphone et bouton du haut : « Plus » depuis Plus, « Pièces » depuis un build. Un build tout neuf, sans pièce, existe encore au retour.
- [x] Le lien est affiché pour un build vide comme pour un build complet ; police agrandie, il est entre la liste et le résumé.
- [ ] Zones tactiles ≥ 48 × 48 ; aucun texte en dur. **Reste à la QA** : `npm run verifier` et l'export Android + iOS.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Trouver « KV » puis « C » en faisant défiler, sans lire les autres définitions.
- [ ] Police au maximum et TalkBack.
- [ ] Captures nuit et terrain jointes pour le porteur : la page, Plus, le bas d'un build.

## Hors périmètre
Recherche, index, mots soulignés ou bulles dans les autres écrans. Autres textes de la relecture du 033 : rappels au moment du choix (`build.choix.rappel_*`), « Scanner » caché sur une liste vide, corrections de `fr.json`.

## Décisions du chef de projet (2026-12-26)
- Maquette acceptée, le porteur ayant délégué ses validations.
- La définition est seule sur sa ligne : sa première lettre s'affiche en majuscule. Les textes de `fr.json` ne changent pas.

## Réalisation (2026-12-26)
- **Page** : `src/ui/Glossaire.tsx`, ouverte par `app/(onglets)/plus/glossaire.tsx` et `app/build/[id]/glossaire.tsx`.
- **Entrées** : ligne dans Plus, toujours affichée ; lien sous « Divers » dans le build, dans le contenu qui défile.
- **Retour au build** : `useFermer`, comme les choix de pièces. Le build reste ouvert dessous, avec un nom en cours de saisie et un build neuf encore vide.
- **Textes** : les 21 clés de la maquette. `glossaire.types` est aussi au §6.6 de `docs/besoins.md` ; le test des textes de sécurité en attend 43 et ouvre le glossaire.

### Texte à confirmer par le PO
`glossaire.cycle` cite « +1 cycle », un bouton absent si les batteries sont cachées. Dans ce cas seulement, l'écran affiche `glossaire.cycle_sans_batterie` : « Cycle : une utilisation de la batterie, soit un vol puis une recharge. » C'est le texte validé, moins sa dernière phrase. À retirer avec les autres variantes du 019, une fois toutes les fonctions visibles.

### Comment tester
`npx jest tests/ui/glossaire tests/ui/version-diffusee tests/outillage/textes-batteries`.

Contre-épreuve : douze défauts introduits un par un, tous détectés (dont un, la page ouverte deux fois, après avoir complété le test).

Captures dans un navigateur, nuit et terrain, à 412 et à 320 police × 2 : page, Plus, bas d'un build. Rien de coupé dans la page.

Suite complète et export : à faire par la QA.
