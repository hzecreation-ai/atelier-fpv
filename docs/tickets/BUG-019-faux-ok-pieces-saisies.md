# BUG-019 — Whoops : deux « ok » de trop, surtout sur des pièces saisies

- Trouvé le 2026-12-26 pendant la revue + QA des BUG-017 et BUG-018.
- Gravité : mineure, mais ce sont de faux « ok ». N'empêche jamais d'enregistrer.
- Statut : **terminé** (2026-12-26), revue + QA verte — **Non vérifié sur appareil**

## Constat
1. **Hélice et châssis.** Deux tailles situées de part et d'autre d'une même taille vendue se lisaient pareil. Châssis de 1,19 pouce (30,2 mm), hélice de 1,25 (31,8 mm) : les deux lues 31 mm, donc « ok », malgré 1,5 mm de trop.
2. **KV.** Un moteur 0702 saisi sans sa taille gardait son « ok » avec une hélice de 40 mm. Avec sa taille, il est « non vérifié » (BUG-018).

## Réponse du PO (2026-12-26) [P]
### 1. Hélice et châssis : 1 mm d'écart réel ou plus n'est jamais « ok »
Châssis de 45 mm ou moins, hélice et châssis lus à la **même taille** :
- l'hélice dépasse de moins de 1 mm en taille réelle (pouces × 25,4) : « ok », comme avant ;
- elle dépasse de 1 mm ou plus : les deux tailles réelles se comparent, avec les seuils actuels (3 % et 10 %), et s'écrivent en mm avec une décimale.

Aucun nouveau texte. Pourquoi 1 mm : les 39 couples corrigés au BUG-017 ont 0,51 ou 0,76 mm d'écart, et l'arrondi des pouces n'explique pas plus.

| Châssis | Hélice | Écart réel | Maximum annoncé | Taille conseillée | Tailles écrites (hélice, châssis) |
|---|---|---|---|---|---|
| 1,57 | 1,6 | 0,76 mm | ok | ok | 40 mm, 40 mm |
| 1,38 | 1,4 | 0,51 mm | ok | ok | 35 mm, 35 mm |
| 1,19 | 1,25 | 1,52 mm | rouge | orange | 31,8 mm, 30,2 mm |
| 1,2 | 1,24 | 1,02 mm | rouge | orange | 31,5 mm, 30,5 mm |
| 1,55 | 1,6 | 1,27 mm | rouge | orange | 40,6 mm, 39,4 mm |
| 1,36 | 1,4 | 1,02 mm | orange | non vérifié | 35,6 mm, 34,5 mm |
| 1,76 | 1,8 | 1,02 mm | orange | non vérifié | 45,7 mm, 44,7 mm |
| 1,25 | 1,19 | hélice plus petite | ok | ok | 31 mm, 31 mm |

- [x] Chaque ligne du tableau, tailles écrites comprises.
- [x] De 0,8 à 1,8 pouce, au centième : aucun « ok » si l'hélice dépasse le châssis de 1 mm ou plus.
- [x] Les 39 couples du BUG-017 restent « ok » et aucun couple du catalogue ne change.
- [x] Châssis de plus de 45 mm : mêmes résultats, mêmes phrases.
- [x] Seuil de 1 mm dans `parametres.ts` ; `tailleHelice_mm` inchangée.
- [x] Limite corrigée dans la fiche BUG-017 et `besoins.md`.

### 2. KV : taille du moteur manquante, jamais « ok » avec une hélice de 36 à 40 mm
Remplace « résultat inchangé » dans la décision B du BUG-018. KV dans le repère et taille du moteur absente ou illisible : « non vérifié », et la taille du moteur est citée comme donnée manquante. Orange et rouge ne changent pas, les autres hélices non plus. La taille ne se devine pas d'après le nom.

Textes exacts : `cal.kv.non_verifie_taille_moteur` et `cal.donnee.taille`, dans `docs/besoins.md` §7 bis.

- [x] 40 mm en 1S, 23 000 KV sans taille : « non vérifié », nouveau texte, taille du moteur dans les données manquantes. Avec 0702 : `non_verifie_petit_moteur`. Avec 0802 : « ok ».
- [x] Taille illisible (« 702 », texte vide) : comme une taille absente.
- [x] Sans taille : 25 001 KV orange, 31 301 KV rouge. Même règle en 2S et 3S.
- [x] Sans taille, hélice de 31, 35 ou 45 mm, ou de 1,9 pouce et plus : inchangé.
- [x] Moteur, KV, hélice ou batterie absents : toujours `cal.kv.donnee_manquante`.
- [x] Changements sur le catalogue listés plus bas.
- [x] `besoins.md` §7 bis, `sources.md` et fiche BUG-018 à jour.

## Réalisation
- `src/domaine/parametres.ts` : `DEPASSEMENT_REEL_WHOOP_MM`.
- `src/domaine/compatibilite/` : `mecanique.ts` (`taillesAComparer`), `taille-helice.ts` (taille réelle, écriture au dixième), `electrique.ts` (`refuserMoteur`, à la place d'`estTropPetit`), `resultat.ts` (donnée `taille`).
- `src/i18n/fr.json` : les deux textes du PO.
- Tests : `mecanique.test.ts`, `electrique.test.ts`, `textes-compatibilite.test.ts`, et la règle réécrite à part dans `whoops-regles-revue.test.ts`. Écrits avant la correction, ils échouaient.
- **Jeux d'essai complétés** : `tailles-actuelles.ts`, `compatibilite-regles.test.ts` et `kv-whoops-revue.test.ts` ont des moteurs sans taille ; ils en ont maintenant une. Leurs résultats attendus n'ont pas changé.

Comment tester : `npx jest src/domaine/compatibilite tests/domaine/whoops-regles-revue tests/i18n/textes-compatibilite`.

Résultats : 134 suites, 5889 tests verts ; types, lint et export Android et iPhone sans erreur.

### Avant et après sur tout le catalogue
- **Hélice et châssis** : 127 châssis et 150 hélices, 19 050 couples. Aucun ne change, texte compris.
- **KV** : 223 moteurs et 150 hélices, en 1S à 6S et 8S, 234 150 cas. 225 changent, tous de « ok » à « non vérifié » : cinq moteurs de 5 pouces sans taille publiée, avec les 15 hélices de 40 mm (11 écrites 1,57 et 4 écrites 1,6), en 1S, 2S et 3S. Ce sont T-Motor F60PRO V-LV 1950 et 2020KV, T-Motor P22.6-7 1880 et 1980KV, RCinPower Wasp Major V2 22.6-6.6 1980KV. Builds sans usage réel : accepté par le PO. Aucune alerte ne change.

### Points d'attention
- Une taille de moteur mal écrite dans une copie ou une sauvegarde (« 07022 », « 0702 II ») compte comme illisible, donc « non vérifié ».
- Rien à voir sur appareil : aucun écran ne montre encore ces contrôles.

## Revue + QA (2026-12-26)

**Verdict : vert.** Tous les critères du PO sont tenus. Aucun défaut trouvé, aucune correction faite. Travail relu : ba92be4, sur `develop` à jour.

- **Hélice et châssis saisis** : 102 040 cas de 0,8 à 1,85 pouce, au millième, avec un maximum ou une taille conseillée. Aucun « ok » dès 1 mm réel de trop, aucun résultat moins sévère qu'avant. Seuls d'anciens « ok » d'au moins 1 mm changent.
- **KV saisi** : 221 085 cas, 17 tailles de moteur dont absente, vide, espace, « 702 », « 0702 II » et nombre, comparés à la règle réécrite à part. Aucun écart, aucun orange ni rouge perdu.
- **Catalogue, ancien code contre nouveau** : 19 050 couples hélice et châssis, aucun changement. 234 150 cas KV, 225 changements, tous de « ok » à « non vérifié » : les cinq moteurs et les hélices annoncés plus haut.
- **Jeux d'essai complétés** : aucune couverture perdue. Remis dans leur ancienne version, ils n'échouent que sur « ok » devenu « non vérifié » avec une hélice de 36 à 40 mm. L'absence de taille est testée à part, par deux tests écrits différemment. Le quatrième fichier, `electrique.test.ts`, donne « 0802 » par défaut.
- **Contre-épreuves** : 10 sur 10 détectées, puis annulées (seuil de 1 mm des deux côtés, décimale, même taille lue, taille absente ou mal écrite, orange perdu, donnée non citée, borne de 36 mm).
- **Résultats** : 134 suites, 5 889 tests verts (`--maxWorkers=2`) ; types, lint et export Android et iPhone sans erreur. `expo-doctor` non lancé : aucune dépendance changée.

Non vérifié : appareil (aucun écran n'appelle encore ces contrôles) et CI.
