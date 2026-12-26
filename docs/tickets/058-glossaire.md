# 058 — Glossaire

- Taille : S — Écran : oui — Priorité : **obligatoire avant la première version** (PO, 2026-12-26)
- Dépend de : 015, 016, 033a.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil** : critères du Galaxy encore ouverts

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

### Texte ajouté, accepté le 2026-12-26
`glossaire.cycle` cite « +1 cycle », un bouton absent si les batteries sont cachées. Dans ce cas seulement, l'écran affiche `glossaire.cycle_sans_batterie` : « Cycle : une utilisation de la batterie, soit un vol puis une recharge. » C'est le texte validé, moins sa dernière phrase. À retirer avec les autres variantes du 019, une fois toutes les fonctions visibles. **Retiré au 060.**

### Comment tester
`npx jest tests/ui/glossaire tests/ui/version-diffusee tests/outillage/textes-batteries`.

Contre-épreuve : douze défauts introduits un par un, tous détectés (dont un, la page ouverte deux fois, après avoir complété le test).

Captures dans un navigateur, nuit et terrain, à 412 et à 320 police × 2 : page, Plus, bas d'un build. Rien de coupé dans la page.

Suite complète et export : à faire par la QA.

## Revue + QA (2026-12-26)
**Verdict : rouge, pour une seule phrase.** La définition de « mAh » est fausse dans un cas courant. Le reste est vert.

**À corriger**
`glossaire.mah` : « À poids égal, plus elle est grande, plus tu voles longtemps. » C'est faux si le nombre d'éléments change. Calcul de l'appli, même quad (XING2 2207, sans tableau de poussée), deux batteries de 210 g : 4S 1800 mAh, 4,7 min ; 6S 1300 mAh, 5,1 min. Un débutant qui compare une 4S et une 6S choisirait mal.
Proposition, à valider par le PO : « mAh : capacité de la batterie. À poids et nombre d'éléments égaux, plus elle est grande, plus tu voles longtemps. » À changer dans `fr.json` et dans `maquettes-058.md` §3 ; aucun test à modifier.

| N° | Classe | Remarque |
|---|---|---|
| 1 | **Important**, au PO puis au développeur | `glossaire.mah`, ci-dessus. |
| 2 | Mineur, corrigé | Deux appuis rapides sur « Glossaire » dans Plus ouvraient deux pages : il fallait deux retours du téléphone. Commit séparé, avec son test. |
| 3 | Mineur, au PO | `glossaire.esc` : « le courant de tes moteurs ». L'appli compare l'ESC au courant d'**un** moteur ; un débutant peut additionner les quatre. « Le courant de chaque moteur » serait plus clair. |
| 4 | Mineur, hors ticket | « Catalogue », « À propos » et « Rappel de stockage » utilisent le même `push` dans Plus : même double ouverture probable, non essayée. |
| 5 | Mineur, au choix | Police × 2 à 320 : « 1,1 × / 100 » et « Li- / ion » se coupent en fin de ligne. Lisible. |

**Définitions, confrontées à `besoins.md` §5, à `sources.md` et au code**
- Les 17 autres sont justes. KV : les repères de l'appli baissent bien avec le nombre d'éléments et la taille d'hélice. C : même calcul que le contrôle de décharge. S : 6 × 3,7 V = 22,2 V. Poussée / poids : poids avec batterie, comme dans l'appli. Pas : « en général » est nécessaire, un essai du catalogue montre l'inverse.
- Entraxe : « doit être le même » simplifie. L'appli tolère 0,5 mm et parle d'adaptateur. Prudent, gardé.
- Aucune promesse. Les textes de sécurité renvoient au fabricant.

**Vérifié**
- 18 textes mot pour mot, coupés au premier « : », majuscule à l'affichage, texte complet pour le lecteur d'écran.
- « Batterie gonflée » entière, seule surface et seul rouge de la page, dans les deux modes. 43 textes de sécurité.
- Depuis un build : retour par le bouton et par le téléphone, build intact, nom en cours de saisie gardé, une seule page après deux appuis. Le résumé n'est jamais recouvert.
- Par adresse : depuis Plus, depuis un build, depuis un build disparu (le retour mène aux builds), et calculateur caché (renvoi à Plus). Développement, version diffusée actuelle et autres combinaisons.
- **Les 24 captures regardées**, 412 et 320 en police × 2, nuit et terrain : rien de coupé ni de recouvert dans la page et le build.
- Suite complète : 231 suites, 8872 tests verts. Types, lint, expo-doctor (20/20) et construction verts.

**Ajouté** : 2 tests dans `tests/ui/glossaire.test.tsx` (double appui dans Plus, build disparu).

**Contre-épreuves** (code remis ensuite) : dix défauts, dix détectés. Coupure au dernier « : », minuscule gardée, lecture sans le mot, gonflée tronquée, gonflée sans rouge, « +1 cycle » cité à tort, page ouverte deux fois depuis le build puis depuis Plus, lien absent d'un build vide, consigne du fabricant retirée.

**`glossaire.cycle_sans_batterie`** : accepté (chef de projet, 2026-12-26).

**Non vérifié** : appareil, TalkBack, plein soleil, vrai bouton de retour du téléphone ; relecture des définitions par un pilote expérimenté.

**Remarques 1 et 3 corrigées (chef de projet, 2026-12-26)** : textes proposés par la revue appliqués dans `fr.json` et la maquette. Le double appui des autres lignes de Plus est suivi dans BUG-032.
