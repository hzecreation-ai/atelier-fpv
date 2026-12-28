# 070 — Dernière relecture par le porteur, pilote : 14 règles et 23 textes

- Taille : S — Écran : non — US : CAL-3 à CAL-5, BAT-1, BAT-4 à BAT-6, SAV-2
- Dépend de : 069. Branche : `docs/070-derniere-relecture`
- Statut : **en revue** (2026-12-28) — documentation seulement

Le relecteur est le porteur du projet, pilote FPV expérimenté : **ce n'est pas une relecture indépendante**.

## Présenté et accepté le 2026-12-28
**Sa réponse, mot pour mot** : « Tout me va ».

Il a vu une page avec les règles **R3 à R16**, chacune avec la proposition « garder », et les textes **T1 à T23**. Le message qui l'accompagnait attirait son attention sur R4, R8, R11 et R15. Les phrases exactes sont dans la fiche 069, « Dernière liste » et « Textes hors du §6.6 ».

**Pas sur la page** : R1 et R2. Il a seulement été dit au porteur qu'ils étaient en correction (BUG-041 et BUG-042). Ils ne sont donc pas relus.

| N° | Ligne du registre | Portée acceptée |
|---|---|---|
| R3 | 30 | état illisible ici : celui du fichier est pris, avec « Vérifie-la » ; registre pas encore mis à jour, voir plus bas |
| R4 | 76 | whoop sans essai : OK jusqu'à 1,4 et 1,8 pouce. **Limite acceptée** |
| R5 | 74 | moteur sans essai : + 20 % par pale au-delà de 3, pas jamais regardé |
| R6 | 81 | moteur ajouté sans essai ni taille : OK possible, avec une remarque |
| R7 | 72 | dès 2 pouces, courant qui monte comme le pas, sans marge pour la batterie |
| R8 | 83 | pas plus petit mais plus gourmand : pas vu par l'appli. **Limite acceptée** |
| R9 | 54 | pales ou pas inconnus : essai repris, en « estimation approchée » |
| R10 | 92 | taux C gardé si la page lève le doute ; gamme limitée au même taux |
| R11 | 90 | type d'une batterie du catalogue ; **risque d'erreur accepté**, types pas vérifiés un par un |
| R12 | 12, 13, 14 | seuils orange et rouge des KV de whoop ; 36 à 39 mm comptés comme 40 mm |
| R13 | 18 | whoop : dépassement du châssis de moins de 1 mm pas signalé |
| R14 | 48 | dès 2 pouces, haut du temps de vol relevé par le calcul par le poids |
| R15 | 46, 47 | trois temps de vol en freestyle ; **aucun vol mesuré ne les confirme** |
| R16 | 88 | Li-ion : chiffres d'une lipo, avec une note |
| T1 à T23 | 29, 30 | les 23 textes hors du §6.6, dans l'ordre de la fiche 069 (R17) |

Une limite acceptée n'est pas une valeur vérifiée : le porteur sait que l'appli ne couvre pas ce cas.

**Un texte ou une valeur modifié après le 2026-12-28 est à relire**, y compris si le BUG-041 ou le BUG-042 change un des 23 textes.

## Écarts du 069, tranchés
« Garder l'appli » pour les points 32 (R4), 33 (R5, R6), 34 (R9), 36 pour l'état illisible (R3), 44 (R10), 47 pour le vrai cas (R8) et 50 (R13). Le 46 n'avait rien à présenter. L'appli ne change pas.

Pas tranchés ici : 36 pour Gonflée ou Retirée (BUG-041) et 36 bis (BUG-042).

## Écarts entre la page et l'appli
| N° | Sur la page | Constaté | Suite proposée |
|---|---|---|---|
| R8 | « Seul cas connu » | **Inexact.** Le catalogue contient cinq cas, même moteur, même S, même diamètre et mêmes pales : AF2207.5 1960KV (+ 11 %, celui de la page), F40 Pro V 2306.8 1950KV et 2150KV (+ 4 %), P22.6.7 1880KV (+ 2 %) et 1980KV (+ 3 %). Le plus fort est bien celui présenté | le dire au porteur ; corriger « seul cas connu » dans la règle, ligne 83 |
| R4 | « Le seul essai comparable » : + 23 % de 1,57 à 1,77 pouce | Exact pour ces deux diamètres. Il y a d'autres paires de whoop, mais le pas y change beaucoup : + 8 à + 16 % de 1,22 à 1,4 pouce, + 42 % de 1,4 à 1,57 pouce avec un pas de 0,6 puis 3,5 | le dire au porteur |
| R14, R15 | temps au dixième de minute | l'appli affiche des minutes et secondes, arrondies aux 10 s inférieures : un peu moins | aucune |
| R11 | « sinon, aucun type » | une ligne « Type : LiPo » sans tension donne aussi lipo | aucune, règle de saisie |
| T1 à T23 | `{nom}`, `{batterie_a}` | noms de valeurs simplifiés, le reste est identique | aucune |

## Import : à écrire au registre après la fusion des deux bugs
La ligne « Import d'une sauvegarde : même batterie, états différents » n'est **pas modifiée ici** : deux branches en cours la changent. Elle reste comptée « en partie ». Après leur fusion, y écrire :
- **R3 accepté** (dernière liste, 2026-12-28) : état illisible sur ce téléphone, celui du fichier est pris, avec « Vérifie-la avant de la recharger ».
- **Textes d'import acceptés** (T4 à T15 et T19 à T21), s'ils n'ont pas changé entre-temps.
- **Gonflée contre Retirée, et marque « chargée » d'une gonflée** : règle corrigée (BUG-041, BUG-042), **annoncée au porteur, pas présentée comme point à relire**. Ne pas écrire « relu ».

## État du registre
| État | Après le 069 | Après le 070 |
|---|---|---|
| Relues | 28 | 38 |
| Relues en partie | 30 | 24 |
| Sans objet pour un pilote | 33 | 33 |
| Pas encore présentées | 4 | 0 |
| Source à ouvrir par une personne | 2 | 2 |
| **Total** | **97** | **97** |

- **Passées à « relues »** (10) : 13, 18, 29, 48, 54, 74, 81, 83, 88, 92. La 83 l'est comme limite acceptée, comme la 44 et la 50 avant elle.
- **En partie, reste sans objet pour un pilote** (20) : 3, 6, 14, 15, 16, 25, 46, 47, 52, 55, 67, 69, 72, 76, 77, 82, 86, 89, 90, 94.
- **En partie, reste une page à ouvrir** (3) : 12, 19, 93.
- **En partie, attend les bugs d'import** (1) : 30.

## Ce qui reste avant la diffusion
1. **BUG-041 et BUG-042** : revue + QA, fusion, essai, puis la ligne 30.
2. **Pages à ouvrir par une personne** : lignes 1 et 62, plages publiées des lignes 12, 19 et 93, deux guides T-Motor des lignes 16 et 17. Liste : `docs/sources.md`, « Pages à relire par une personne », dont les six pages de temps de vol.
3. **Avis juridique** : ML Kit, code de `react-native-svg` sans licence retrouvée, politique de confidentialité à compléter puis à faire relire.
4. **Essais sur le téléphone** : liste dans `docs/reprise.md`, dont l'import, jamais essayé, et le rappel d'une gonflée (BUG-040).
5. **Autres textes** : `apropos.estimations.securite`, presque identique à T23, et les alertes ESC, KV et tension n'étaient dans aucune des pages du 067 au 070. À présenter si le porteur veut les relire mot pour mot.

Une relecture par un pilote indépendant n'a pas eu lieu. Le `CLAUDE.md` demande « un pilote expérimenté », sans dire « indépendant » : au porteur de dire si la sienne suffit.

## Réalisation (2026-12-28)
**Documents** : `sources.md` (introduction et dernière colonne de 17 lignes), `besoins.md` (§6.6 et risques), `reprise.md`, `decoupage.md`, fiche 069 (statut, renvois). `catalogue.md` : aucune phrase devenue fausse. Aucun changement de code, de texte affiché ni de catalogue.

### Comment tester
1. `npx jest --maxWorkers=1 tests/outillage`
2. Compter les états dans la dernière colonne du registre.

### Points d'attention pour la revue
- Ligne 90 : « Type : LiPo » sans tension et charge incomplète à 4,2 V n'étaient pas sur la page. Classés « sans objet (070) », comme les autres règles de saisie : à confirmer.
- Ligne 46 : 2 et 2,5 pouces n'ont pas eu d'exemple. Même calcul, dont les 300 W/kg et le bas à − 60 % sont déjà acceptés : à confirmer.
- D'autres fiches (BUG-007, BUG-018, BUG-023, 024, 064) gardent des notes datées du 069 qui disent « à relire » : hors du périmètre, pas modifiées.

### Résultats
- Par script : les 14 règles et leurs propositions sont identiques à la fiche 069 ; les 23 textes sont identiques à `fr.json` et à la fiche 069, aux noms de valeurs près.
- Compte par script : 38 + 24 + 33 + 0 + 2 = 97.
- Exemples chiffrés : comparés à la sortie de la revue du 069, code inchangé depuis ; catalogue relu pour R4, R6, R8, R9 et R10.
- `tests/outillage`, `--maxWorkers=1` : 9 suites, 420 tests verts. Lint sans erreur.
- Pas vérifié : pages des fabricants. Suite complète, types, `expo-doctor` et export non lancés : aucun code changé, la CI les fera.
