# 026 — Scanner et « +1 cycle »

> **Validé par le porteur le 2026-12-25** : maquette, rester sur la fiche après « +1 cycle » (D29), pas de message « tension basse » au MVP (D31).

- Taille : M — Écran : oui — US : BAT-3 (parent P3)
- Dépend de : 024, 035, 037. En parallèle avec 025.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusion acceptée par le porteur — **Résultat de l'essai sur Galaxy S25 non précisé** : critères d'appareil encore ouverts ; reste une correction : ligne sous l'avertissement au lieu du bandeau

## But
Noter une batterie en moins de 5 secondes, dehors, avec des gants, sans se tromper.

Références : maquette §5 et §8 ; planche, partie « Scanner » ; `identite.md` §5.2 et §8 ; `docs/besoins.md` BAT-3 et §6.6 ; fiches 010, 035 et 037.

## Dans ce ticket
1. « Scanner » dans la liste, écran du scanner, lampe, cas d'erreur.
2. Dans la fiche : compteur, « +1 cycle », « -1 », « Annuler », lignes facultatives, « Scanner la suivante ».
3. Fiches gonflée et retirée : « Noter un vol déjà fait ».

## Règles
- **Gonflée d'abord** : le bloc rouge est au-dessus du numéro, avec `bat.scan.gonflee.resume` en entier. Ni « +1 cycle » en grand, ni charge, ni stockage, ni facultatif.
- **État illisible** : le scan ouvre le choix de l'état, avec `bat.illisible.texte`. Aucun cycle avant ce choix [P]. L'erreur `ErreurLigneIllisible` est rattrapée, jamais montrée comme un code inconnu.
- **Charge** : « +1 cycle » la retire, « -1 » et « Annuler » la remettent avec sa date d'origine. La confirmation le dit toujours (`bat.fiche.cycle_note_plus_chargee`, `bat.fiche.cycle_retire_chargee`), y compris pour une gonflée, dont le rappel s'arrête alors.
- **Un appui, un cycle** : un deuxième appui dans la seconde est ignoré.
- **Facultatif** : visible après l'appui, enregistré dans ce cycle-là. Une valeur valable en cours de saisie est enregistrée quand on quitte la fiche ou qu'on touche « Scanner la suivante » ; une valeur refusée affiche son erreur et garde la fiche ouverte. Le cycle, lui, est déjà noté.
- **Tension au repos** : par élément ; au-dessus de 4,5 V, refusée [P], jamais convertie. Aucun commentaire sur une tension basse (B3).
- **Code étranger** : rien n'est ouvert, le scanner continue.
- **Code inconnu, « Créer une batterie »** : une seule batterie, qui reprend ce code ; `bat.ajout.numero_etiquette` sous le numéro. Une saisie déjà commencée au 024 n'est ni remplacée ni mélangée.
- Après chaque cycle ajouté ou retiré, appeler `replanifierRappels` (027a) s'il est fusionné ; un échec n'annule pas le cycle.

## Textes
`identite.md` §8 (`bat.fiche.*`, `bat.scan.*`) et maquette §8.3, partie 026, mot pour mot. `bat.scan.inconnu.aide` n'est affiché qu'une fois le 031 fait.

## Critères d'acceptation

### Vérifiés par des tests
- [x] 42 cycles, chargée depuis hier, « +1 » : 43, `cycle_note_plus_chargee` avec 43. « Annuler » : 42, chargée depuis hier. Même résultat avec « -1 ».
- [x] Deux appuis en moins d'une seconde : un seul cycle.
- [x] Échec du « +1 » : le compteur revient, `bat.fiche.erreur_cycle`.
- [x] 0 cycle : « -1 » désactivé, avec `bat.fiche.moins_un.aucun`.
- [x] Une durée saisie après le cycle 43 est dans le cycle 43. Durée tapée puis « Scanner la suivante » : elle est enregistrée.
- [x] Tension 4,5 acceptée ; 4,6 et 25,2 refusées avec `bat.fiche.tension_repos.erreur`, fiche toujours ouverte et cycle gardé ; 3,2 acceptée sans message.
- [x] Aucun quad : pas de ligne « Quad utilisé ».
- [x] Gonflée : bloc rouge avant le numéro ; aucun bouton de charge ni ligne facultative. « Noter un vol déjà fait » ajoute un cycle sans changer l'état.
- [x] Gonflée et chargée, vol déjà fait noté : la confirmation dit qu'elle n'est plus marquée chargée ; « Annuler » remet la marque.
- [x] Retirée : même structure en gris, avec `bat.scan.retiree.resume`.
- [x] État illisible scanné : choix de l'état, aucun « +1 cycle », jamais `bat.scan.inconnu`.
- [x] QR d'un site web, code tronqué : `bat.scan.autre_code`, aucun lien ouvert, le scanner lit encore le suivant.
- [x] Code inconnu : la batterie créée a exactement ce code ; un nouveau scan l'ouvre.
- [x] Caméra refusée, caméra en panne : textes et boutons de la maquette ; « Choisir dans la liste » marche dans les deux cas.
- [x] Le code reconnu n'ouvre la fiche qu'une fois, même lu plusieurs fois de suite.
- [x] Lecteur d'écran : la gonflée est annoncée avant son numéro ; la confirmation est lue sans déplacer le point de lecture et « Annuler » reste.
- [x] Aucun texte en dur ; « +1 cycle » ≥ 112 de haut ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Appli fermée, mode avion, gants fins, plein soleil : de l'icône au cycle noté en moins de 5 s, 9 fois sur 10. Noter les temps. Refaire hors d'Expo Go à la première version installable.
- [ ] Six batteries à la suite avec « Scanner la suivante » : six compteurs justes.
- [ ] Étiquettes de la planche, au soleil, à l'ombre et avec la lampe.
- [ ] Autorisation de la caméra refusée, puis accordée dans les réglages : le scanner marche au retour.
- [ ] 320 × 640 et police au maximum : « +1 cycle » visible sans défiler (en navigateur si besoin).
- [ ] Captures nuit et terrain jointes pour le porteur : scanner, avant, après, gonflée.

## Technique
- `expo-camera` et `expo-haptics`, par `npx expo install`, compatibles Expo Go.
- Ne pas passer de date à `cycles.ajouter`.

## Hors périmètre
Bouton de charge et de stockage dans la fiche (027), message « tension basse » (B3), correction d'un ancien cycle, liste des cycles, associer une batterie à un quad (029).

## Réalisation (2026-12-26)

**Non vérifié sur appareil** : vraie caméra, lampe, vibration, réglages du téléphone, gants et soleil.

### Ce qui est fait
- **Liste** : « Scanner » fixe en bas, 64 de haut ; secondaire quand l'atelier est vide.
- **Scanner** (`app/batteries/scanner.tsx`, `src/ui/batteries/Viseur.tsx`, `src/batteries/scan.ts`) : autorisation demandée à l'ouverture de l'écran, une seule fois, relue au retour des réglages. L'écran est remplacé par la fiche : le retour mène à la liste. Format du QR inchangé (035).
- **Fiche** (`BlocCycles`, `LignesFacultatives`, `useCycles`, `src/batteries/cycles.ts`) : l'état est relu en base avant chaque « +1 ». S'il a changé depuis l'affichage (gonflée, illisible, supprimée), aucun cycle n'est noté et la fiche se met à jour.
- **« Annuler »** vise le cycle qu'il annonce (`cycles.annuler`), pas le dernier de la liste.
- **Ajout depuis une étiquette** : `/batteries/ajouter?code=…`, une seule batterie, brouillon séparé par code.
- **320 × 640, police × 2** : « +1 cycle » est visible sans défiler. Le nom, les caractéristiques et la date du dernier cycle passent dessous.
- Bibliothèques : `expo-camera` et `expo-haptics`, par `npx expo install`, compatibles Expo Go. `app.json` : texte iPhone de la caméra, micro désactivé.

### Comment tester
`npx jest scanner cycle-batterie cycles-batterie facultatifs dernierCycle`. Contre-épreuve : dix règles cassées une par une (délai d'une seconde, relecture de l'état, verrou du scanner, code étranger, état illisible, gonflée, « Annuler », code repris, valeur refusée, 4,5 V), dix détectées.

### Textes proposés au PO, tous acceptés le 2026-12-26
| Où | Proposition |
|---|---|
| `bat.fiche.erreur_retrait` | Le cycle n'a pas été retiré. Réessaie. |
| `bat.fiche.dernier_cycle_aujourdhui` / `_hier` | Dernier cycle : aujourd'hui, {heure} / Dernier cycle : hier, {heure}. Sinon : « 24 déc., 16:20 » |
| `bat.fiche.duree.minutes` / `.secondes` | Minutes / Secondes |
| `bat.fiche.duree.erreur` | Entre une durée en nombres entiers, plus grande que 0, avec 59 secondes au plus. |
| `bat.fiche.bouton_cycle.a11y`, singulier | Ajouter un cycle. Batterie {nom}, {n} cycle. |
| `app.json`, autorisation de l'iPhone | La caméra sert à lire le QR code de tes batteries. Aucune image n'est enregistrée. |

### Écarts et points pour la revue
- Quad et valeur refusée : tranchés par le PO, voir « Corrections » plus bas.
- Police agrandie : le retour est en icône seule (nom lu par le lecteur d'écran). Dans le scanner, le message du code étranger remplace la consigne, sinon l'image sortirait de l'écran.
- À 320 × 640 en police × 2, la confirmation couvre « +1 cycle » pendant 6 s au plus.
- iPhone : le glissement de retour est désactivé tant que les lignes facultatives sont ouvertes.
- `depots.batteries.lister()` rend aussi `dernier_cycle_le`. `ajouter.tsx` et `ajout.ts` peuvent croiser le 025.

## Revue + QA (2026-12-26), première passe

**Verdict : rouge.** Version relue : `9f6fc59`. Les cinq points déjà renvoyés par le PO (« Aucun », « +1 » non bloqué, garde sur « Annuler », numéro long, marge de la confirmation) ne sont pas repris ici. La suite complète et l'export seront faits sur la version corrigée.

### À corriger
| Niveau | Défaut | Où | Attendu |
|---|---|---|---|
| Important | « Scanner » touché deux fois ouvre deux scanners. Après le scan, la caméra du premier reste allumée sous la fiche, et le retour ramène au scanner au lieu de la liste | `app/(onglets)/batteries.tsx`, `app/batteries/scanner.tsx` | Un seul scanner ; caméra montée seulement quand l'écran est au premier plan (`useIsFocused`), ce qui couvre aussi tout écran posé dessus plus tard |
| Important | Durée ou tension valable en cours de saisie, puis menu, « Supprimer », « Passer en Retirée » : elle est perdue sans message. C'est la seule sortie qui ne passe pas par l'enregistrement | `app/batteries/[id]/index.tsx`, `retirer` | Enregistrer ce qui est valable avant de changer l'état ; une valeur refusée ne doit pas empêcher de retirer la batterie |
| Mineur, à trancher | Maquette §8.4 : à l'ouverture par scan, le lecteur d'écran annonce « Batterie B-07, bonne, chargée aujourd'hui, 42 cycles » et se place sur « +1 cycle ». Ni fait, ni signalé comme écart | `app/batteries/scanner.tsx` | Le faire, ou noter l'écart avec l'accord du PO |

Les deux défauts importants ont leur test dans `tests/ui/scanner-revue.test.tsx`, marqué `.failing` : retirer la marque avec la correction.

### Vérifié
- Un geste, un cycle : double appui, écriture de plus d'une seconde, retour aussitôt, même batterie scannée deux fois, 300 gestes au hasard comparés à un modèle. Jamais sous zéro ; « Annuler » vise son cycle.
- État relu avant « +1 » : gonflée, illisible, supprimée, aucun cycle.
- QR vide, très long, tronqué, avec espace ou retour à la ligne, adresse de l'appli : refusés, aucun lien suivi, le scanner continue.
- « Fermer » pendant la lecture : la fiche ne s'ouvre pas après coup.
- Sorties de la fiche : vider le champ suffit, avec une valeur refusée comme avec une base en panne. Le bouton de retour reste sur iPhone.
- Configuration native calculée : caméra seule, ni `RECORD_AUDIO` ni `NSMicrophoneUsageDescription`. Aucune photo ni vidéo prise par le code, aucun envoi par le code de l'appli. Sur Android, ML Kit envoie des mesures techniques à Google (précisé le 2026-12-26, ticket 059).
- Autorisation refusée puis accordée dans les réglages (caméra simulée).
- « Aujourd'hui » et « hier » justes autour de minuit et aux deux changements d'heure de 2026, fuseau de Paris (essai ponctuel).
- `lister()` : l'index sert aux dates ; 5 ms pour 100 batteries et 30 000 cycles sur PC.
- `Bouton` et `BoutonNavigation` relus : sans les nouvelles options, seuls changent la disposition en ligne et une largeur minimale de 48. À confirmer par la suite complète.
- 32 planches regardées : rien d'autre que les points du PO.
- 22 tests de revue verts, dont les 2 `.failing` ; types, lint et expo-doctor (20/20) sans erreur.

### Contre-épreuves
Six règles cassées une par une, six détectées : garde après « Fermer », verrou de lecture, relecture de l'état, code allongé, une écriture à la fois, cible d'« Annuler ». Le test de l'écriture lente ne prouvait rien au premier essai ; il a été corrigé, puis rejoué.

### Non vérifié
Appareil réel : caméra, lampe, vibration, extinction de la caméra en arrière-plan (gérée par `expo-camera`, lue dans son code), TalkBack, gants, soleil. iPhone : rien.

## Corrections (2026-12-26)

**Toujours non vérifié sur appareil.**

### Réponses du PO (2026-12-26)
| Point | Décision | Fait |
|---|---|---|
| 1 à 5, textes | acceptés | inchangés |
| 6, quad | « Aucun » en tête de liste, coché au départ | enlève le quad du cycle, durée et tension gardées |
| 7, valeur refusée | le « +1 cycle » passe toujours | valeurs valables dans le cycle d'avant ; `cycle_note_refus` ou `cycle_note_refus_plus_chargee`, avec « Annuler ». Une valeur valable impossible à écrire bloque encore |
| 8, gonflée ou retirée | conforme ; limite à faire relire | question ajoutée à `docs/sources.md` pour le pilote expérimenté ; acceptée par le porteur, pilote, le 2026-12-28 (069) |
| 9, confirmation | « Annuler » ignoré pendant la première seconde [P] | `DELAI_DOUBLE_APPUI_MS`, inscrit dans `docs/sources.md` |
| 9, numéro long | une ligne, coupé au milieu, entier sous les boutons | police agrandie, bonne ou à surveiller seulement |
| Bandeau à 412 | même marge à droite qu'à gauche, de l'air en haut | pour toutes les confirmations |

Trouvé en corrigeant le point 7 : « 4 » minutes s'enregistrait en passant aux secondes, puis restait en base si « 75 » était refusé. Une valeur refusée efface maintenant ce que ce champ avait enregistré.

### Points de la QA
| Point | Correction |
|---|---|
| Deux scanners, caméra allumée sous la fiche | « Scanner » n'ouvre qu'un écran ; caméra montée seulement au premier plan |
| Saisie perdue par « Passer en Retirée » | valeurs valables enregistrées d'abord ; une valeur refusée ne bloque pas ; une écriture en panne le dit et ne change pas l'état |
| Autres sorties | « État », « Caractéristiques », menu « Modifier », retour, bouton du téléphone, « Scanner la suivante » passent déjà par l'enregistrement. Une suppression est refusée dès qu'un cycle existe |
| Maquette §8.4 | ouverte par scan : la batterie est dite, le curseur va sur « +1 cycle » ; gonflée ou retirée, il va sur l'avertissement, dit en premier. Ordre réel des paroles à vérifier avec TalkBack et VoiceOver |

### Réunion avec le 025
- `qa/025-planche-qr` (760c3de) réunie ici : les deux tickets partent ensemble.
- Une seule coupure au milieu, celle du 025, dans `src/qr/numero.ts` : `couperAuMilieu(numero, place)` sert à la fiche et à l'étiquette (`texteImprime`).
- `tests/ui/chaine-qr.test.tsx` : planche imprimée par l'appli, codes relus par un vrai décodeur, puis scannés. Chacun ouvre sa batterie, même avec deux numéros identiques.

Huit conflits réglés à la main (`8881766`) :

| Fichier | 026 | 025 | Gardé |
|---|---|---|---|
| `app/(onglets)/batteries.tsx` | bouton « Scanner » en bas | menu en haut | les deux ; menu seulement s'il y a des batteries |
| `app/_layout.tsx` | écran du scanner | deux écrans de la planche | les trois |
| `app/batteries/ajouter.tsx` | code de l'étiquette scannée | planche proposée après une série | les deux ; un brouillon par étiquette |
| `src/batteries/ajout.ts` | `codeEtiquette` en entrée | batteries créées en sortie | les deux |
| `src/i18n/fr.json` | `bat.liste.scanner` | `bat.liste.menu.a11y` | les deux clés |
| `src/qr/numero.ts` | coupure pour la fiche | coupure pour l'étiquette | une seule : largeurs et signes invisibles du 025, place en paramètre du 026 |
| `tests/outillage/textes-batteries.test.ts` | une clé | une clé | les deux, dans l'ordre |
| `tests/ui/mes-batteries.test.tsx` | « Scanner » en dernier | menu après le mode | ordre complet des boutons ; zones d'au moins 48 |

### À savoir pour la revue
- Le délai sur « Annuler » ne vaut que pour « Cycle noté ». Le PO garde cette limite ici ; le reste de l'appli est au 051.

### Complément du PO (2026-12-26) : « Passer en Retirée » avec une valeur refusée
Écarter la batterie compte plus qu'une durée : le passage se fait, puis `bat.fiche.valeur_refusee_perdue` le dit, dans la page.

**Complément 3 du PO (2026-12-26), remplace le bandeau** : un texte de sécurité ne doit pas être caché par une information facultative. Pour « Gonflée » et « Retirée », la perte s'écrit juste sous le bloc de sécurité, avant le numéro, en texte courant, sans annonce à part. Elle reste jusqu'au retrait du cycle, au vol suivant ou à la fermeture de la fiche.

- [x] Cycle 43, durée 4 min 75, tension 3,8 : bloc gris en tête, puis le texte avec 43. La tension est dans le cycle, pas la durée.
- Texte raccourci par le PO le 2026-12-26 (complément 2) : « Cycle {n} : valeur refusée non enregistrée. »
- Lignes facultatives qui ne reviennent pas une fois la batterie écartée : accepté par le PO le 2026-12-26.
- [x] Rien de refusé (champs vides ou valables) : aucun texte.
- [x] Passage en échec : `bat.etat.echec` seul, saisie toujours là.
- [x] « Cycle 43 noté » encore affiché : il finit son temps, « Retirée » reste lisible en entier. « -1 » retire toujours le cycle, et le texte avec.
- [x] 320 × 640, police × 2 : « Retirée » reste visible. La fiche défilée jusqu'à la saisie laissait le bloc de sécurité hors de l'écran : elle remonte maintenant en haut quand la batterie devient « Gonflée » ou « Retirée ».
- [x] Mesuré dans le navigateur, retour de « État » en « Gonflée », aucun bandeau :

| Écran | Titre | Bas du bloc | Texte | Haut du numéro |
|---|---|---|---|---|
| 320 × 640, police × 2, nuit | 142 à 346 | 1110 | 1138 à 1282 | 1310 |
| 320 × 640, police × 2, terrain | 146 à 350 | 1114 | 1142 à 1286 | 1314 |
| 412 × 915, nuit et terrain | 140 à 174 | 378 | 406 à 430 | 458 |

  Après défilement à 320, le texte se lit en entier (211 à 355), au-dessus de « Scanner la suivante » (518). « Retirée » juste après « +1 cycle » : titre 142 à 210, bandeau « Cycle 43 noté » à partir de 384.
- [ ] Lecteur d'écran : texte lu à sa place, entre le bloc et le numéro ; à vérifier avec TalkBack.

L'ouverture de « État » avec une valeur refusée est au BUG-024.

## Revue + QA (2026-12-26), seconde passe sur 79f44cc

**Aucun défaut bloquant ni important.** Verdict final à donner sur la version suivante, avec la suite complète et l'export, pas encore lancés. **Non vérifié sur appareil.**

### Vérifié
- Les défauts de la première passe sont corrigés et les réponses 6, 7 et 9 du PO suivies ; textes mot pour mot.
- Réunion avec le 025 et le 041-19 relue : une seule coupure du numéro, menu et « Scanner » ensemble, code de l'étiquette gardé. Une étiquette ne crée jamais une série : nombre fixé à 1.
- Batterie créée depuis une étiquette inconnue : la planche réimprime le même code, qui ouvre sa fiche.
- « Annuler » avec un lecteur d'écran : sans effet à 0,9 s, bon à 1 s. Immédiat sur les autres écrans.
- Liste avec menu et « Scanner », captures web à 412 et à 320 × 640 police × 2 (ces dernières refaites à la passe finale : la première copie n'appliquait pas la disposition agrandie), nuit et terrain, menu ouvert et liste vide : rien de coupé, zones d'au moins 48. Seuls « Batteries » et « Atelier » de la barre d'onglets le sont en police × 2, déjà connu et propre au navigateur (fiche 015). Dix planches v2 du développeur regardées aussi.
- Suites liées au ticket : 20 suites, 791 tests verts, puis 4 tests de revue ajoutés ; types, lint et expo-doctor (20/20) sans erreur.

### Contre-épreuves
Onze règles cassées, onze détectées : un seul scanner, caméra au premier plan, délai d'« Annuler », pas de délai ailleurs, durée refusée effacée, « +1 » non bloqué, annonce unique, curseur du lecteur d'écran, coupure du numéro, code de l'étiquette, menu de la liste. L'annonce unique n'était couverte par aucun test ; il est ajouté.

### Remarque mineure
- État changé ailleurs pendant que la fiche est ouverte, avec une valeur refusée encore tapée : « +1 cycle » recharge la fiche sans dire que la valeur est perdue. Vu à la lecture, non testé, très improbable ; ne retient pas le ticket.
  - **Réglé** par le complément du PO : devenue « Gonflée » ou « Retirée », même texte `bat.fiche.valeur_refusee_perdue`, aucun cycle ajouté. Devenue « À surveiller », la saisie reste. Trois tests dans `tests/ui/cycle-batterie.test.tsx`.

### Non vérifié
Appareil réel : caméra, lampe, vibration, ordre des paroles de TalkBack, gants, soleil. iPhone : rien.

## Revue + QA (2026-12-26), passe finale

**VERT**, avec un point d'affichage ouvert chez le PO. **Non vérifié sur appareil.** Relu : ce qui suit 79f44cc, plus les deux textes du complément 2, changés pendant la passe à la demande du coordinateur, dans un commit à part, à relire par lui.

- « Passer en Retirée » : la batterie est écartée, la fiche remonte, le bandeau dit le cycle, sans « Annuler » ; aucun cycle en trop.
- Détail de « État », textes et point ouvert : BUG-024.
- Suite complète : 179 suites, 7 555 tests verts. Types, lint `--no-cache`, expo-doctor (20/20) et export Android et iOS sans erreur.

### Point ouvert, important, au PO
**Réglé** par le complément 3 : plus de bandeau, mesures plus haut.

À 320 × 640 en police × 2, le texte raccourci tient encore sur **quatre** lignes, pas trois : le bandeau cache toujours « utiliser » dans « Gonflée : ne plus utiliser », pendant 6 s, et jusqu'à l'action suivante avec un lecteur d'écran. Le titre finit à 346 (terrain 350), le bandeau commence à 284 (280). Une ligne de moins (48) ne suffirait pas. À 412 en police normale, rien n'est caché. « Retirée » se lit en entier partout.

### Non vérifié
Appareil réel et TalkBack, comme à la seconde passe. iPhone : rien.

## Revue du complément 3 (2026-12-26) — **vert**
Avec le 027b (`71555d1`). Valeur perdue écrite sous le bloc de sécurité, avant le numéro, sans bandeau ; elle part avec « -1 », un autre vol ou le retour à « Bonne ». Captures à 320 police × 2 en nuit regardées. Deux règles cassées (texte absent, texte gardé pour un autre cycle), deux détectées. Vaut aussi pour BUG-024. Non vérifié sur appareil.
