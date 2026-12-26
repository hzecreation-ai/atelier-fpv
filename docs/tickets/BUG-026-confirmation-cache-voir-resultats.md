# BUG-026 — En police agrandie, la confirmation cache le haut de « Voir les résultats »

- Trouvé le 2026-12-26, pendant BUG-025. Déjà là avant.
- Gravité : mineure. **Priorité basse.** Six secondes, petit écran et police très agrandie. Le bas du bouton répond toujours.
- Dépend de : BUG-025.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusion acceptée par le porteur — **Résultat de l'essai sur Galaxy S25 non précisé**

## Reproduire
Écran de 320 × 640, police × 2, build complet.
1. Retirer la caméra.
2. De retour sur le build, aller tout en bas.

Attendu : la confirmation « Caméra retirée » se pose au-dessus de « Voir les résultats ». Obtenu : elle en couvre la première ligne, avec ou sans passage par un autre écran.

## Cause
En police agrandie, le résumé et son bouton ne sont plus fixes : ils suivent la liste (`resumeFixe`, `app/build/[id]/index.tsx`). Personne ne donne donc la hauteur du bouton à la confirmation, qui garde la place d'un bouton d'une ligne.

## Critères
- [x] À 320, police × 2, en bas de liste : « Voir les résultats » est entièrement visible sous la confirmation.
- [x] Même chose au retour d'un autre écran.
- [x] Police normale : rien ne change.

## Piste
Même remède que pour la validation (`app/build/[id]/valider.tsx`) : mesurer le bouton et donner sa hauteur, marge du bas comprise, avec `useDeclarerPied`. Mesurer le bouton seul, pas tout le résumé : la confirmation monterait trop haut.

## Réalisation (2026-12-26)
**Non vérifié sur appareil.**

- `src/ui/builds/ResumeBuild.tsx` : en police agrandie, le bouton seul est mesuré et sa hauteur, marge du bas comprise, est donnée par `useDeclarerPied`. En police normale, il n'est pas mesuré : le pied fixe de l'écran s'en charge déjà. `Confirmation.tsx` n'est pas touché.
- Vu dans un navigateur, en nuit et en terrain. À 320 et police × 2, la confirmation finit 4 au-dessus du bouton ; elle en couvrait 52. À 360 et 412 en police normale, captures identiques avant et après.
- Le retour d'un autre écran est vérifié par test, sans capture.
- Tests : `tests/ui/confirmation-pied.test.tsx`, deux cas en police × 2. Contre-épreuve : hauteur non donnée, sans la marge du bas, ou donnée aussi en police normale : un test échoue à chaque fois.
- Avec les deux corrections (BUG-026 et BUG-027) : 192 suites, 7 848 tests verts ; types et lint verts.

**Pour la revue** : comme pour la validation, la place vaut pour le bas de la liste. Plus haut dans la liste, la confirmation se pose au même endroit, avec un vide dessous.

## Revue + QA (2026-12-26)
**Verdict : vert.** Les trois critères sont tenus. Passe commune avec BUG-027.

**Vérifié**
- Suite complète : 193 suites, 7 863 tests verts, dont 15 ajoutés dans `tests/ui/police-agrandie-revue.test.tsx`. Types, lint, expo-doctor (20/20) et construction verts.
- Police normale : les captures avant et après du développeur, à 360 et 412, sont identiques à l'octet près.
- Police changée pendant que l'appli est ouverte, dans les deux sens, build devant ou derrière un autre écran : aucune ancienne hauteur ne reste.
- Hauteur retirée derrière un autre écran, rendue au retour, à × 1,3 et × 2. Juste sous le seuil (× 1,29), seul le pied fixe est mesuré.
- Build vide, donc sans résumé : le bouton reste là, et sa hauteur est donnée. Build introuvable : retour à la liste, confirmation au-dessus des onglets.

| N° | Classe | Remarque |
|---|---|---|
| 1 | Mineur | Lu dans le code, pas reproduit. En police agrandie, si un enregistrement échoue pendant qu'une confirmation est affichée, le message d'échec prend un pied fixe sous la liste. La place est alors la plus grande des deux hauteurs, pas leur somme : le bouton peut être couvert quelques secondes. Cas rare, rien à corriger ici. |
| 2 | Mineur | Déjà noté par le développeur : la place ne vaut que pour le bas de la liste. Accepté, comme pour la validation. |

**Contre-épreuves** (code remis ensuite) : bouton jamais mesuré, marge du bas oubliée, mesure faite aussi en police normale, hauteur gardée derrière un autre écran, hauteur non rendue au retour, hauteur donnée depuis l'écran de derrière. Un test au moins échoue à chaque fois.

**Non vérifié** : essai sur appareil. Jest ne calcule pas la disposition : les hauteurs y sont simulées, la position réelle vient des captures du développeur dans un navigateur.
