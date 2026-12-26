# 025 — Planche A4 de QR codes (PDF)

> **Validé par le porteur le 2026-12-25** : maquette (`docs/design/maquettes-024-028.md`).

- Taille : M — Écran : oui (écran et mise en page du PDF) — US : BAT-2 (parent P3)
- Dépend de : 024. Livre la **liste à cocher** réutilisée par le 027c : ne pas lancer les deux en même temps.
- Statut : en revue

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
- [x] Un numéro contenant `<`, `&` ou des guillemets s'imprime tel quel. Numéro très long : réduit, puis « … », code intact.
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
- Rangement par numéro (« B-9 » avant « B-10 »), à l'écran et sur la page : la maquette ne fixe pas l'ordre.

**Pour le PO**
1. Retour de l'aperçu : la planche dessine « Choix », sans clé au §8.3. Affiché : « QR codes à imprimer », le nom de l'écran. Proposition : le garder.
2. Partage ou impression impossibles alors que le PDF est créé : aucun texte. Affiché : `bat.planche.erreur`, inexact dans ce cas. Proposition, `bat.planche.envoi_impossible` : « La planche est prête, mais le téléphone n'a pas pu l'ouvrir. Réessaie. »
3. Numéro très long : la fin est coupée, donc « CNHL MiniStar 08 » et « CNHL MiniStar 09 » donnent la même étiquette « CNHL MiniS… ». Le code reste juste. Proposition : l'accepter au MVP.

**Non vérifié sur appareil** : conversion par Android et par l'iPhone, partage, impression, mode avion, lecture sur papier, lecteur d'écran.
