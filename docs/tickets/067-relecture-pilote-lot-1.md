# 067 — Relecture par le porteur, pilote : premier lot de 12 points

- Taille : S — Écran : non (le niveau et la plage affichés par le contrôle KV changent en 7 pouces) — US : CAL-5
- Dépend de : 041-14, 041-15. Branche : `feature/067-relecture-pilote`
- Statut : **terminé** (2026-12-28), revue + QA verte, fusionné dans `develop` ; à essayer sur le téléphone — **Non vérifié sur appareil**

## Contexte
Les valeurs [P] et les textes de sécurité doivent être relus par un pilote expérimenté avant la publication. Le 2026-12-28, le chef de projet a présenté 12 points au porteur, en tant que pilote.

**Le relecteur est le porteur du projet, pilote FPV expérimenté. Ce n'est pas une relecture indépendante.**

**Sa réponse, mot pour mot** : « les 12 points me vont ».

## Les 12 points
| N° | Présenté et accepté | Pas présenté, donc à relire |
|---|---|---|
| 1 | Texte `bat.etat.gonflee.alerte` ; l'appli ne dit pas comment décharger une batterie gonflée | les autres textes de sécurité ; « pas de chargeur, même pour le stockage » |
| 2 | Stockage à environ 3,8 V par élément ; rappel après 2 jours, réglable de 1 à 7 | renvoi à la valeur du fabricant pour les autres types ; heure du rappel |
| 3 | Capacité utilisable : 80 %, Li-ion comprise | – |
| 4 | ESC : rouge sous le courant maximal du moteur, orange jusqu'à 20 % de marge, OK au-delà | courant annoncé sans preuve (066) ; « OK » à 120 % tout juste |
| 5 | ESC de 35 A, moteur à 35,08 A : rouge | – |
| 6 | Décharge : orange sous 80 %, non vérifié de 80 à 100 %, jamais rouge ; Li-ion : orange sous 100 % | taux maximal (065) ; hélices de moins de 2 pouces ou sans diamètre ; courant trop peu sûr ; « OK » à 100 % tout juste |
| 7 | Caméra et VTX de systèmes vidéo différents : rouge (044, pas codé) | deux DJI séparés ; système absent ; pièces vendues ensemble |
| 8 | KV, hélice de 7 pouces en 6S : « ok » de 980 à 1 500, orange au-dessus de 1 500, rouge au-dessus de 1 800 | la plage publiée, sur sa page |
| 9 | Whoop de 31 ou 35 mm en 2S : orange au-dessus de 17 500 KV | la 3S |
| 10 | Étiquettes poussée/poids : moins de 2, 2 à 3, 3 à 5, 5 à 8, plus de 8 | rapport égal à une borne |
| 11 | Facteurs de style : 1,2 / 2 / 3 | – |
| 12 | Pas plus fort sur un whoop : plafond de 25 % de courant en plus | absence de marge à la décharge |

## Ce qui n'est PAS couvert
- La troisième colonne ci-dessus.
- Toutes les autres lignes du registre de `docs/sources.md` encore à « non », et tous les autres textes de sécurité de `docs/besoins.md` §6.6.
- Un second lot est présenté au porteur à part. Ce ticket ne dit rien de ses réponses.

## Critères
- [x] Hélice de 7 pouces en 6S : 1 500 KV « ok », 1 501 et 1 800 orange, 1 801 rouge.
- [x] La plage affichée ne contredit pas le niveau : 980–1 500 KV dans les trois phrases.
- [x] Aucun autre seuil ne change ; `versionCatalogue` inchangée.
- [x] Moteurs classés 7 pouces comptés par niveau, avant et après.
- [x] D38 remplace D36, dont le texte reste lisible ; table des repères corrigée, plage publiée toujours citée.
- [x] Registre : date du porteur seulement sur ce qui a été présenté, portée écrite quand la ligne contient plus.
- [ ] Galaxy S25 Ultra : un build de 7 pouces en 6S, moteur de 1 350 KV puis de 1 600 KV.

## Réalisation (2026-12-28)
**Code** : une ligne de `REPERES_KV`, dans `src/domaine/parametres.ts`. Aucun texte de `fr.json` ne change.

**Ce que l'appli affiche** : les phrases du contrôle KV citent la plage du code, soit « 980–1 500 KV » au lieu de « 980–1 300 KV ». Garder 1 300 aurait donné, à 1 400 KV, un « ok » disant que le KV ne dépasse pas 1 300. La phrase parle de « repère courant », pas de plage publiée.

**Moteurs classés 7 pouces, avec une hélice de 7 pouces en 6S (30 moteurs)**

| Niveau | Avant (1 300 / 1 600) | Après (1 500 / 1 800) |
|---|---|---|
| ok | 13 | 25 |
| orange | 13 | 4 : XING2 2809 1600, C287 1750, SPEEDX2 2806.5 1760, XING 2806.5 1800 |
| rouge | 4 | 1 : V2808 1950 |

Le quad d'exemple « Sans essai » du 041-15 (EM2807 1350KV) n'a plus d'alerte KV.

**Exception à noter** : ailleurs, le rouge vaut le haut + 25 %, soit 1 900 ici. Le porteur a accepté 1 800, plus sévère.

**Tests**
- D'abord adaptés, 5 échecs constatés, puis verts après le changement.
- `electrique.test.ts` : nouvelles valeurs. La règle des + 25 % reste vérifiée sur toutes les autres lignes ; celle des 7 pouces est la seule exception admise, avec ses valeurs exactes.
- `pieces-7-pouces-041-15.test.ts` : liste exacte des moteurs par niveau ; le troisième quad attend un KV « ok ».
- `textes-compatibilite.test.ts` : test ajouté sur les phrases à 1 500, 1 501, 1 800 et 1 801 KV.

**Documents** : `besoins.md`, `sources.md`, `tests.md`, `reprise.md`, `decoupage.md` ; une note datée dans les fiches qui portaient une question au pilote (017, 024, 041-14, 041-15, 044, 062, BUG-018, BUG-022).

### Comment tester
1. `npx jest --maxWorkers=1 src/domaine/compatibilite/electrique.test.ts tests/domaine/pieces-7-pouces-041-15.test.ts tests/i18n/textes-compatibilite.test.ts`
2. Dans l'appli : build avec une hélice de 7 pouces et une batterie 6S ; un moteur de 1 350 KV ne donne plus d'alerte KV, un 1 600 KV donne l'orange.

### Points d'attention pour la revue
- Registre : comparer chaque cellule datée au tableau des 12 points.
- Point 10 : seules les tranches ont été présentées ; la ligne du registre donne aussi le sort des bornes.
- Point 12 : le plafond apparaît dans deux lignes du registre, datées pour lui seul. La ligne « pas inconnu » (BUG-022) reste à « non ».

### Résultats
- Domaine en entier : 81 suites, 4 870 tests. Catalogue, textes, outillage et écrans des résultats, des alertes, de la comparaison et du catalogue : 42 suites, 1 797 tests. Tous verts, `--maxWorkers=1`.
- Types et lint sans erreur.
- Suite complète, `expo-doctor` et export non lancés, sur consigne : la CI les fera.

**Non vérifié sur appareil.**

## Revue + QA (2026-12-28)
**Verdict : vert**, après correction des portées trop larges ci-dessous. Aucun défaut dans le code.

**Seuils** (code de `develop` contre code du ticket, script non gardé)
- 7 pouces en 6S, identique à 6,8, 7 et 7,2 pouces : 979, 980 et 1 500 KV « ok » ; 1 501 et 1 800 orange ; 1 801 rouge. À 6,79 et 7,21 : non vérifié. Sous 980 KV, « ok » comme avant : un KV bas n'alerte jamais.
- Catalogue : 259 moteurs × 214 hélices × 5 nombres d'éléments, 277 130 verdicts KV. Seuls ceux des hélices de 7 pouces en 6S changent. Grille de 0,5 à 10 pouces, de 1S à 8S et 12S : aucun autre écart.
- Moteurs classés 7 pouces : 13 / 13 / 4 avant, 25 / 4 / 1 après.

**Affichage** : « repère courant » est honnête, aucun texte de l'appli n'attribue la plage à une source. « D'où viennent ces chiffres ? » ne parle pas du KV. La seule phrase qui dit « repère publié » (`cal.kv.orange_sans_repere`) ne sert qu'aux whoops.

**Registre** : 15 lignes datées, dont 11 à portée limitée après correction (10 avant) ; 82 lignes restent à « non ». La 16e mention de la date est la phrase d'introduction. Chaque ligne datée renvoie à un des 12 points.

**Corrigé en revue** (important, documents seulement)
- ESC : la ligne était datée en entier, alors que le point 4 ne tranche pas le cas de 120 % tout juste. Portée ajoutée.
- Décharge : même chose à 100 % tout juste. Portée ajoutée, ici, au registre et au 062, qui oubliait aussi deux cas à relire.
- `besoins.md` : H2 et H3 disaient tout accepté, bornes et précisions comprises. La phrase « Source des plages [F] » du §7 bis et le commentaire de `REPERES_KV` excluent maintenant le haut des 7 pouces.

**Autres documents** : D36 lisible et remplacée par D38, table des repères et 8 fiches annotées justes, liens valides, aucune donnée personnelle ni nom.

**Contre-épreuve** : rouge à 1 900, 3 tests échouent ; haut à 1 499, 4 tests échouent. Annulé.

**Tests**, `--maxWorkers=1` : domaine 81 suites, 4 870 tests ; catalogue et textes 17 suites, 1 071 ; résultats, alertes et comparaison 6 suites, 142 ; fiches du catalogue 1 suite, 26. Tous verts. Types et lint sans erreur.

**Pas vérifié** : essai sur le Galaxy S25 Ultra, suite complète, `expo-doctor` et export (CI).

**Non vérifié sur appareil.**

## Reporté au second lot (chef de projet, 2026-12-28)
Bornes exactes à relire : ESC à 120 %, décharge à 100 %, poussée/poids à 2, 3, 5 et 8. **Acceptées par le porteur le même jour, au second lot** : `068-relecture-pilote-lot-2.md`, qui ferme aussi d'autres cas de la troisième colonne. Suite et reste : `069-relecture-pilote-lots-3-et-4.md`.
