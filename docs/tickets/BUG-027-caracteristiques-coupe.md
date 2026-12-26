# BUG-027 — « Caractéristiques » se coupe avant le « s » sur un petit écran

- Trouvé le 2026-12-26, pendant la passe finale du 028. Déjà noté dans la fiche 024 : antérieur au 028.
- Gravité : mineure. **Priorité basse.** Rien n'est perdu ni bloqué, le mot reste lisible.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusion acceptée par le porteur — **Résultat de l'essai sur Galaxy S25 non précisé**

## Reproduire
Fiche d'une batterie, écran de 320, police × 2, nuit ou terrain. Vu dans un navigateur ; non vérifié sur appareil.

Attendu : « Caractéristiques » sur une seule ligne. Obtenu : « Caractéristique », puis « s » seul à la ligne.

## Cause
Mot trop long pour la largeur laissée par le chevron et les marges dans `src/ui/composants/Ligne.tsx`. Ce composant est partagé : regarder aussi les autres écrans qui l'utilisent.

## Critères
- [x] À 320 et police × 2, aucun mot de la fiche batterie n'est coupé, chevron visible.
- [x] À 412 et 360, en police normale, rien ne change.
- [x] Zone tactile d'au moins 48.

## Réalisation (2026-12-26)
**Non vérifié sur appareil.**

- `src/ui/composants/Ligne.tsx` : en police agrandie, l'écart de 12 entre le texte et le chevron disparaît pour les lignes `Ligne` qui s'ouvrent. Le chevron a déjà du vide dans son cadre. Le texte passe de 244 à 256 de large, sa taille ne change pas.
- Vu dans un navigateur, en nuit et en terrain. À 320 et police × 2, « Caractéristiques » tient sur une ligne, chevron visible. À 360 et 412 en police normale, captures identiques avant et après.
- Autres écrans qui utilisent `Ligne` : l'onglet Plus, identique avant et après à 320 et police × 2, et la page de démonstration, non capturée. `LigneChoix` et `LigneCase` ne changent pas.
- Tests : `tests/ui/composants.test.tsx`, écart et hauteur d'au moins 48 en police × 1, × 1,3 et × 2. Jest ne mesure pas les textes : la coupure elle-même n'est vue que par capture. Contre-épreuve : écart gardé en police agrandie, ou retiré partout : un test échoue à chaque fois.
- Avec les deux corrections (BUG-026 et BUG-027) : 192 suites, 7 848 tests verts ; types et lint verts.

**Pour la revue** : il ne reste que quelques points de marge à 320 et police × 2. Sur un écran plus étroit, ou avec une police plus grande, le mot peut encore se couper.

## Revue + QA (2026-12-26)
**Verdict : vert.** Les trois critères sont tenus. Passe commune avec BUG-026, qui porte les chiffres de la suite complète.

**Vérifié**
- Captures refaites dans un navigateur, en nuit et en terrain : fiche batterie et page de démonstration, à 412 et 360 en police normale, à 320 en police × 1,3 et × 2. « Caractéristiques » tient sur une ligne, chevron visible.
- Page de démonstration, que le développeur n'avait pas capturée : rien de coupé ni de couvert.
- Valeur longue (quatre lignes, ajoutée dans une copie jetable) : elle passe à la ligne entre les mots, sans toucher le chevron. « Caractéristiques » en gras, plus large, tient aussi à 320 et police × 2.
- Plus, fiche batterie et démonstration, en police × 1, × 1,3 et × 2 : hauteur d'au moins 48, un seul chevron, écart de 12 gardé en police normale (`tests/ui/police-agrandie-revue.test.tsx`).
- `LigneChoix` et `LigneCase` : pas touchées par le diff.

| N° | Classe | Remarque |
|---|---|---|
| 1 | Mineur | Déjà noté par le développeur : peu de marge à 320 et police × 2. Le mot peut encore se couper sur un écran plus étroit ou avec une police plus grande. Accepté. |

**Contre-épreuves** (code remis ensuite) : écart gardé en police agrandie, écart retiré partout, hauteur minimale à 40, chevron retiré, texte qui ne cède plus la place au chevron. Un test au moins échoue à chaque fois.

**Non vérifié** : essai sur appareil. Le rendu du texte y diffère un peu de celui du navigateur ; avec si peu de marge, c'est le point à regarder.
