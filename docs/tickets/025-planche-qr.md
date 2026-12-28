# 025 — Planche A4 de QR codes (PDF)

> **Validé par le porteur le 2026-12-25** : maquette (`docs/design/maquettes-024-028.md`).

- Taille : M — Écran : oui (écran et mise en page du PDF) — US : BAT-2 (parent P3)
- Dépend de : 024. Livre la **liste à cocher** réutilisée par le 027c : ne pas lancer les deux en même temps.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusion acceptée par le porteur — **Résultat de l'essai sur Galaxy S25 non précisé** : critères d'appareil encore ouverts ; consigne de découpe et essai d'impression : réponse du porteur attendue

## But
Passer d'une série de batteries à des étiquettes collées, dont chaque code se lit du premier coup.

Références : maquette §4 et §8 ; planche, partie « Planche de QR codes » ; ADR 0007 ; architecture §8 ; D14.

## Dans ce ticket
1. Liste à cocher des batteries, depuis le menu « … » et après une série.
2. Aperçu, consignes d'impression et de découpe.
3. **Écran après une série** (PO, 2026-12-26 ; laissé de côté au 024a) : `bat.ajout.serie_faite`, `bat.ajout.serie_suite` dessous, puis « Créer la planche » (`bat.ajout.creer_planche`), qui ouvre la liste avec la série cochée, et « Plus tard » (`bat.ajout.plus_tard`), qui ramène à « Mes batteries ». Remplace le retour direct à la liste de `app/batteries/ajouter.tsx`. Les trois derniers textes (maquette §8.3, partie 024) sont à ajouter à `fr.json`. Une seule batterie ajoutée : inchangé.
4. PDF A4 aux cotes du §4 de la maquette ; « Partager le PDF » et « Imprimer ».

## Règles
- **Contenu du code** : l'identifiant seul (`AFPV:B:` et le code). L'étiquette ne porte que le numéro (D14).
- **Taille constante** : version 1 (21 modules), correction Q, mode alphanumérique, imposés.
- **Noir sur blanc** dans les deux modes ; marge blanche de 4 modules jamais entamée par le trait de coupe.
- **Gonflées et retirées non proposées**, avec `bat.liste.masquees.info` ; **états illisibles non proposés**, avec `bat.lot.illisibles`. Aucune batterie n'est écartée sans que l'écran le dise.
- **Découpe avant la pose** [P] : une lame sur une batterie peut la percer. `bat.planche.decoupe` est dans l'appli et sur la page.
- Imprimer à nouveau une étiquette ne change jamais le code.

## Textes
§8.3 de la maquette, partie 025, mot pour mot ; `bat.liste.masquees.info` (besoins §6.6). `bat.planche.decoupe` va aussi dans le tableau du §6.6.

## Critères d'acceptation

### Vérifiés par des tests
- [x] Chaque code du PDF, relu par `lireContenuQr`, redonne le code de sa batterie, et son numéro est dessous.
- [x] Tous les codes ont 21 modules de côté, quel que soit le code tiré.
- [x] 90 batteries : une page ; 91 : deux pages. L'écran annonce les mêmes nombres.
- [x] Série de 10 enregistrée : l'écran après une série s'affiche ; « Plus tard » ramène à la liste, avec les 10 batteries.
- [x] Après une série de 10 : ces 10 sont cochées, les autres non. Depuis le menu : rien n'est coché.
- [x] Une bonne, une à surveiller, une gonflée, une retirée, une illisible : deux lignes proposées, et les deux notes.
- [x] Sélection B-03 et B-08 : le titre du PDF est « Atelier FPV · 2 QR codes ».
- [x] Rien de coché : bouton désactivé et `bat.planche.aucune`. Aucune batterie : `bat.planche.vide`.
- [x] Échec du PDF : `bat.planche.erreur`, « Réessayer », la sélection reste. Partage annulé : retour à l'aperçu, sans message.
- [x] Deux batteries au même numéro : deux étiquettes, deux codes différents.
- [x] Un numéro contenant `<`, `&` ou des guillemets s'imprime tel quel. Numéro très long : réduit, puis coupé au milieu par « … » (PO, 2026-12-26), code intact.
- [x] Consignes d'échelle et de découpe présentes dans l'écran et dans le PDF.
- [x] Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés en vrai par le porteur, avant la PR
- [ ] Imprimée à 100 % : le trait mesure 50 mm (± 0,5) et un code 15 mm (± 0,3).
- [ ] 10 étiquettes découpées sur le trait : chaque code est lu par le S25 Ultra. Tant que le 026 n'est pas fait, l'appareil photo doit lire `AFPV:B:` et le bon code.
- [ ] Une étiquette collée sur une batterie arrondie est lue du premier coup.
- [ ] Essai sur une petite batterie 1S, si le porteur en a : noter si 21 mm est trop large.
- [ ] Mode avion : le PDF est créé et partagé.
- [ ] Captures nuit et terrain jointes pour le porteur.

## Hors périmètre
Imprimante d'étiquettes, choix de la taille du code (à ouvrir si l'essai 1S échoue), logo ou caractéristiques sur l'étiquette, scan (026).

## Réalisation (développeur, 2026-12-26)

**Fait**
- Menu « … » de « Mes batteries » (absent si la liste est vide), choix des batteries, aperçu, puis « Partager le PDF » ou « Imprimer ».
- Écran après une série ; « Créer la planche » le remplace : le retour de la planche mène à la liste.
- PDF : `src/qr/planche.ts` écrit la page HTML, `src/qr/pdfExpo.ts` la convertit, la partage et l'imprime. Cotes dans `PLANCHE_QR` (`parametres.ts`), pages et places dans `src/domaine/batteries/planche.ts`.
- Le PDF n'est créé qu'à l'appui, dans le cache du téléphone. Un seul fichier (`atelier-fpv-qr-codes.pdf`), remplacé à la planche suivante.
- Codes et traits dans un seul dessin en millimètres par page ; le numéro est échappé et coupé à son cadre, sous la marge blanche.
- **Pour le 027c** : `ListeACocher` (`src/ui/batteries/ListeACocher.tsx`), avec « Tout choisir » et les deux notes. `LigneCase` accepte une seconde ligne (`detail`) ; ses autres usages ne changent pas.

**Bibliothèques**, ajoutées par `npx expo install` : `expo-print` (inclus dans Expo Go), `qrcode` (JavaScript pur, ADR 0007). Pour les tests seulement : `jsqr` (décodeur) et `@types/qrcode`.

**Vérifié**
- Décodage réel : à chaque passage des tests, les étiquettes de 1, 10, 90, 91 et 181 batteries sont dessinées à 300 points par pouce, découpées sur leur trait et relues par `jsqr`.
- Vrai PDF produit par Edge, relu à 300 et 200 points par pouce : 119 codes sur 119 redonnent la bonne batterie. Code mesuré : 14,99 mm ; trait : 49,95 mm.
- Contre-épreuves : sans échappement, version 2, marge de 2 mm, 81 étiquettes par page, gonflée proposée, série non cochée, sans verrou contre le double appui. Chacune fait échouer un test.

**Comment tester** : Batteries, « Ajouter », une série de 10, « Créer la planche », « Voir la planche », « Partager le PDF ». Puis menu « … », « QR codes à imprimer ».

**Pour la revue**
- Android : `textZoom: 100`, sinon la taille de texte du téléphone agrandirait les numéros du PDF. À essayer avec une grande police.
- Android ne dit pas si l'impression a été annulée ; l'iPhone le dit par une erreur, ignorée ici.
- Rangement par numéro (« B-9 » avant « B-10 »), à l'écran et sur la page : ordre gardé par le PO.

**Non vérifié sur appareil** : conversion par Android et par l'iPhone, partage, impression, mode avion, lecture sur papier, lecteur d'écran.

## Réponses du PO (2026-12-26)

1. **Retour de l'aperçu** : « QR codes à imprimer », gardé.
2. **PDF créé, partage ou impression en panne** : un texte par action, `bat.planche.partage_impossible` et `bat.planche.impression_impossible`. « Réessayer » refait la même action, l'autre bouton efface le message.
3. **Numéro long** : couper la fin est refusé, deux étiquettes identiques peuvent finir sur la mauvaise batterie. Coupure au milieu, tous les chiffres de la fin restent s'ils tiennent. Si deux étiquettes portent encore le même texte, l'aperçu prévient sans bloquer : `bat.planche.identiques`.
4. **Ordre par numéro** : gardé ; même numéro, la plus ancienne d'abord.
5. **Consigne de découpe**, écran et PDF : « Découpe les étiquettes, puis colle-les. Ne coupe jamais sur la batterie : tu pourrais la percer. » **À valider par le porteur** : elle remplace un texte qu'il avait validé. Repli s'il préfère plus court : « Découpe les étiquettes avant de les coller. Ne coupe jamais sur la batterie. » À relire aussi par le pilote expérimenté. **2026-12-28 (069)** : texte accepté par le porteur, pilote.

### Réalisation de ces réponses
- `src/qr/numero.ts` : texte imprimé, taille et doublons. « CNHL MiniStar 08 » donne « CN…tar 08 ». Accents et emojis composés jamais coupés en deux ; espaces en trop et signes invisibles retirés.
- La page ne peut pas mesurer le texte : les largeurs sont comptées larges. En secours, si la police du téléphone est plus large, les 4 derniers signes ne rétrécissent jamais (`.fin`).
- En-tête du PDF : textes à 3,2 mm au lieu de 3,4 pour la nouvelle consigne. Elle tient sur une ligne et finit à 18 mm du haut ; la grille commence à 24. Dans une police très large (Verdana), deux lignes, jusqu'à 22 mm. Cotes de la grille, des codes et du trait inchangées.
- Vrais PDF refaits avec Edge : 132 codes sur 132 redonnent la bonne batterie, dont une série de 20 « CNHL MiniStar » et une de 20 « Batterie longue distance rouge ».
- Contre-épreuves : chiffres de fin non protégés, fin coupée, signes composés coupés, sans avertissement, un seul message d'échec, messages inversés. Chacune fait échouer un test.
- La planche `maquettes-024-028.html` garde l'ancienne consigne ; le texte à jour est au §8.3 de la maquette.

**Limite connue, base abîmée seulement, à reprendre après le MVP** (revue, M1) : si le code d'une batterie est abîmé dans la base, toute la planche échoue sans dire quelle batterie décocher.

## Revue + QA (2026-12-26) — **vert**

Deux passes : la première version (7d5a37c), puis la version corrigée d'après le PO (abed380). Rien de bloquant ni d'important.

**Contrôles de la version corrigée**
- Vrai PDF fait avec Edge, relu par un décodage séparé : 192 étiquettes sur 3 pages, dont la dernière incomplète. 192 codes sur 192 redonnent la bonne batterie, avec le bon texte dessous. Séries longues, « WWW… », chiffres seuls, emojis, accents, signes du HTML et 90 numéros au hasard.
- 100 000 numéros au hasard : le début et la fin sont toujours ceux du numéro, et une fin de 8 chiffres au plus est toujours gardée en entier.
- Avertissement : sur ces 192 étiquettes, les textes lus en double dans le PDF sont exactement ceux annoncés.
- Cotes inchangées : code de 14,99 à 15,07 mm, trait 49,95 mm. Consigne exacte, entière, sur une ligne : elle finit à 18 mm du haut (grille à 24) et à 9,6 mm du trait. L'en-tête à 3,2 mm (9 points) se lit bien sur l'image du PDF.
- Partage ou impression en panne : le bon message, « Réessayer » refait la même action, l'autre bouton l'efface. Captures regardées : 320 police × 2 et 412, sans débord.
- Contre-épreuves : 7 sur 7 à la première passe, 11 sur 11 à la seconde.
- Suite complète : 170 suites, 7 328 tests réussis. Types, lint, expo-doctor et export Android + iOS réussis.

**Corrigé pendant la revue (mineur, commit séparé)**
- Emojis et touches comme « 1️⃣ » comptés trop étroits : la page recoupait le texte une seconde fois, sans que l'avertissement le sache.
- La césure invisible distinguait deux numéros imprimés pareil : elle est maintenant ignorée.

**Remarques mineures, sans correction demandée**
- M1, code abîmé dans la base : accepté pour le MVP, voir la limite connue.
- M2, numéro qui change au milieu (« Tattu R-Line 01 6S 1300 ») : étiquettes au même texte. L'appli prévient, comme voulu par le PO.
- M3, `maquettes-024-028.html` laissée telle quelle : la consigne n'y est pas seule à changer, le retour de l'aperçu y est encore « Choix ». À reprendre une fois la consigne validée.
- M4, police très large (Verdana) : le début peut être recoupé par la page, jamais les 4 derniers signes ; un doublon créé ainsi ne serait pas annoncé.

**Attend le porteur** : la nouvelle consigne de découpe remplace un texte qu'il avait validé.

**Non vérifié sur appareil** : conversion en PDF par Android et par l'iPhone, échelle à mesurer sur chacun, partage, impression, mode avion, lecture sur papier (dont une étiquette au numéro long), lecteur d'écran.
