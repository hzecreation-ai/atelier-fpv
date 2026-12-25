# 013 — Catalogue : liste, recherche, fiche pièce

> **Validé par le porteur le 2026-12-25** : la maquette, l'entrée par catégories (M1, D17) et le lien « Voir la source » (M4, D20).

- Taille : M — Écran : oui — US : CAT-1
- Dépend de : 005, 012 et 043 (réserves), donc du 007 et du 008.
- Branche : `feature/013-catalogue`
- Statut : **terminé** (2026-12-25), revue + QA verte, captures validées par le porteur le 2026-12-25 — **Non vérifié sur appareil**, non vérifié sur iPhone

## But
Retrouver une pièce parmi environ 450 au départ et jusqu'à 1 500 (D17, ticket 041), voir ses caractéristiques, ce qui manque et d'où vient le chiffre, sans réseau.

Références : `docs/design/maquettes-013-015.md` §1, §2, §5.1 et §8 ; planche `maquettes-013-015.html`, partie « Catalogue » ; `docs/design/identite.md`.

## Dans ce ticket
1. Entrée « Catalogue » dans l'onglet « Plus ». Dans une version diffusée, elle suit l'interrupteur `calculateur` : ses textes parlent des builds.
2. Accueil, catégorie, fiche d'une pièce du catalogue.
3. Affichage des réserves dans la fiche. Champ, textes et codes viennent du 043.

**Arrivent avec le 014** : « Mes pièces », « Ajouter cette pièce », `cat.liste.ajouter`, « Corriger cette pièce », les mentions d'origine. Pas de bouton sans effet : d'ici là, l'écran sans résultat montre seulement `cat.vide.titre` et, si un filtre est actif, `cat.vide.toutes_tailles`.

## Règles
- **Compte d'une catégorie** : ce que la liste montrerait sans filtre ni recherche. Une pièce retirée du catalogue n'est pas comptée.
- **Filtre de taille** : « toutes tailles » au premier lancement, puis dernier choix gardé, y compris après fermeture. C'est une préférence du téléphone, comme le thème : pas dans la sauvegarde. La recherche de l'accueil ignore ce filtre.
- **Données montrées dans la fiche** : toutes celles de la catégorie dans `docs/catalogue.md`. Absente : « Donnée manquante » avec son icône. Deux exceptions, où la ligne est omise :
  - `helice_max_po` et `helice_conseillee_po` : une seule suffit ; « Donnée manquante » si les deux sont absentes ;
  - S et volts d'un VTX : une seule plage suffit. Pour une caméra, la plage est omise si elle manque, car aucun contrôle ne s'en sert.
- **Tableau de poussée** : `cat.fiche.poussee_connue` ou « Donnée manquante » avec `cat.fiche.poussee_manquante`. Le détail des mesures n'est pas affiché.
- **Récepteur** : poids et source seulement.
- **Source** : type, date et lien. Le lien ouvre l'adresse de `source.url`, telle quelle, sans rien y ajouter.
- **Réserves** : `source.remarque` n'est jamais affichée (§8 de la maquette).

## Textes
Ceux du §5.1 et du §8 de la maquette, mot pour mot.

## Critères d'acceptation

### Vérifiés par des tests
- [x] Les 9 catégories s'affichent dans l'ordre de la maquette, avec leur compte.
- [x] Accueil : « xing 2306 » donne les 3 moteurs iFlight 2306, sous le titre « Moteurs ». Effacer la recherche ramène les catégories.
- [x] Catégorie : recherche sans accents ni casse, sur le nom et la marque ; liste triée par nom ; compte juste au singulier et au pluriel.
- [x] Filtre : une pièce à deux classes apparaît dans les deux ; le choix est repris après relance ; il n'est pas dans le fichier de sauvegarde.
- [x] Aucun résultat avec un filtre actif : « Chercher dans toutes les tailles » passe le filtre à « toutes tailles » et garde le texte cherché. Sans filtre, l'action n'est pas là.
- [x] Fiche du XING2 2306 1755KV : 32,5 g, « Poids d'un seul moteur », tableau de poussée manquant avec son explication, réserve `s_max_deduit`, source et date.
- [x] Pour **chaque** pièce du catalogue, la fiche s'affiche sans erreur ; aucune donnée absente n'apparaît comme 0, vide ou « OK » ; aucun nom de champ (`s_max`, `tension_v`…) n'est visible.
- [x] Une pièce `retiree` est absente des listes, mais sa fiche s'ouvre par son identifiant avec `cat.fiche.retiree`.
- [x] Carte tout-en-un : « Intègre aussi : … » dans la liste et dans la fiche.
- [x] Pièce à plusieurs réserves : une ligne chacune, sous la source ; `source.remarque` n'apparaît dans aucune fiche.
- [x] Avec 1 500 pièces générées pour l'essai, dont 300 dans une catégorie : comptes, tri, filtre et recherche justes ; seules les lignes proches de l'écran sont dessinées. Ces pièces ne sont jamais livrées dans l'appli.
- [x] Erreur de lecture : `cat.erreur` et « Réessayer ».
- [x] Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; une ligne se lit d'un bloc au lecteur d'écran.
- [x] `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
**Non vérifié sur appareil** : les quatre points restent à faire. Les captures existent, mais faites dans un navigateur.
- [ ] Mode avion : liste, recherche et fiche complètes ; le lien laisse la fiche ouverte.
- [ ] Avec les 1 500 pièces d'essai [P] : première ouverture du catalogue en moins de 300 ms, résultats moins de 100 ms après la frappe, défilement rapide sans saccade ni zone vide qui dure. Mesures notées ici.
- [ ] Police du téléphone au maximum : rien de coupé ni superposé.
- [x] Captures nuit et terrain jointes pour le porteur : validées le 2026-12-25 (rendu web).

## Technique (architecte, 2026-12-25)
- **Réserves sorties du 013** : ticket 043, après la fusion du 007 et du 008, avant le 013. Il porte `source.reserves` (ADR 0005), son contrôle, les textes `cat.reserve.*`, les codes sur les pièces et `docs/catalogue.md`. Le 013 ne fait que les afficher. Le 039, s'il passe après, pose lui-même son code `helice_rapprochee`.
- **Données** : `chargerCatalogue()` et `rechercher()` existants. Une erreur de lecture n'est pas gardée en mémoire : « Réessayer » rappelle `chargerCatalogue()`. Le tri par nom est à faire ici, `rechercher` garde l'ordre des fichiers.
- **Filtre** : clé `catalogue.taille` du stockage clé-valeur, comme l'apparence du 012 (ADR 0013). Valeur inconnue : toutes tailles.
- **Fiche** : route par identifiant, avec `pieceParId`, qui rend aussi une pièce retirée. Les lignes viennent d'une description par catégorie (champ, libellé, unité, exceptions), réutilisée par le 014 ; pas un écran par catégorie.
- **Lien** : ouvert par le navigateur du téléphone. L'appli ne fait elle-même aucune requête.
- **Listes** : composants virtualisés, jusqu'à 1 500 pièces (PO, D17). `chargerCatalogue()` contrôle tout au premier appel : si la mesure dépasse 300 ms, demander à l'architecte avant de changer ce contrôle.

## Hors périmètre
Ajout et correction (014), choix pour un build (015), saisie d'une poussée (016), mise à jour en ligne.

## Réalisation (2026-12-25)

### Ce qui est fait
- « Plus » → « Catalogue » : accueil (avec les onglets), catégorie et fiche en plein écran, comme sur la planche. Tout suit l'interrupteur `calculateur`.
- Lignes de la fiche décrites par catégorie dans `src/ui/catalogue/caracteristiques.ts`, à réutiliser au 014.
- Filtre : `catalogue.taille`. La lecture et l'écriture d'une préférence sont sorties du thème (`src/ui/preferences.ts`), qui s'en sert aussi.
- **Remarque 6 du 012 corrigée** : un lien direct vers un écran caché (démonstration, catalogue, catégorie, fiche) mène à « Plus », avec ses onglets. C'est l'option `redirectTo` du routeur, avec un nom d'écran (une adresse y est dépréciée). Le test `it.failing` est devenu normal. Constaté aussi sur l'export web de la version diffusée.
- **Délai des tests d'écran** (ajout demandé en cours de ticket) : le premier test de `appli.test.tsx` chargeait tous les modules de l'appli (1,5 s sur un poste libre, 0,1 s pour les suivants), et pouvait dépasser 5 s sur un poste chargé. `prechargerAppli()` fait ce chargement avant les tests, avec un délai de 30 s ; chaque test garde 5 s et vérifie la même chose. Même traitement pour `catalogue.test.tsx`.
- Aucune bibliothèque ajoutée.

### Choix faits, à confirmer en revue
| Sujet | Choix |
|---|---|
| Choix de la taille (non dessiné) | la liste s'ouvre sous le bouton et se referme au choix ; textes en minuscules, tels que fixés |
| Deux tailles d'hélice absentes, ou S et volts d'un VTX absents | une seule ligne « Donnée manquante » : « Taille d'hélice annoncée », « Alimentation » |
| Autres entraxes moteur d'un châssis | sur la même ligne que le premier : aucun libellé séparé n'est fixé |
| Hélice, FC simple, VTX simple, récepteur dans une liste | marque seule : la maquette ne fixe pas de donnée utile |
| Poids | tel que publié (« 0,16 g ») : l'arrondi au dixième des calculs aurait affiché « 0,2 g » |
| Tri | « 900KV » avant « 1700KV » |
| Retour depuis une fiche ouverte par la recherche de l'accueil | « Catalogue », recherche gardée |
| Identifiant ou catégorie inconnus | retour à l'accueil du catalogue |

**Texte hors tableau** : `cat.poids.a11y` (« 33,1 grammes », lecteur d'écran), d'après le §1 de la maquette. À valider par le PO.

### Fichiers
- `app/(onglets)/plus/` (`plus.tsx` y devient `index.tsx`), `app/catalogue/`, `app/_layout.tsx`.
- `src/ui/catalogue/`, `src/ui/preferences.ts`, `src/ui/useRetour.ts`, `src/ui/nombres.ts`, `src/i18n/fr.json`.
- `src/ui/composants/` : `ChampRecherche`, `Rang`, `BoutonNavigation` (nouveaux), `Ecran` (accepte une liste), `BoutonFermer`.
- Tests : voir `docs/tests.md`, « Catalogue, écrans ».

### Résultats
- Après fusion de `develop` (039 compris) : types, lint, expo-doctor (20/20), export Android + iOS verts ; 74 suites, 3 378 tests réussis, aucun échec.
- Rendu vu dans un navigateur (méthode du 012), en nuit et en terrain à 412 de large ; en nuit seulement à 320, et à 320 avec police × 2. Aucun texte ne déborde sur les écrans du catalogue, aucune zone tactile sous 48.
- **Durées sur le PC, à titre indicatif seulement** : lecture de 1 500 pièces 20 ms, recherche 2 ms. Elles ne disent rien du téléphone, et les pièces d'essai sont plus simples que les vraies.

### Points ouverts
- Mesures sur le S25 : si la première ouverture dépasse 300 ms, demander à l'architecte (contrôle complet au premier appel).
- Les 1 500 pièces d'essai sont dans `tests/jeux/catalogue.ts`, hors de l'appli : pour la mesure sur le S25, il faut un moyen temporaire de les charger, à ne pas fusionner.
- Dans le navigateur, le texte du champ de recherche ne suit pas la police agrandie simulée : à regarder sur le téléphone.
- Date du 1er du mois : « 1 janvier 2027 », sans « 1er » (format du système).
- Une adresse inconnue de l'appli ouvre toujours la page d'erreur du routeur, en anglais (déjà noté au 012).

## Revue + QA (2026-12-25)

**Verdict : vert.** Aucun bloquant, aucun important. **Non vérifié sur appareil**, non vérifié sur iPhone : les quatre points du S25 et la validation des captures par le porteur restent à faire avant la PR.

### Résultats
- Types, lint, expo-doctor (20/20), export Android + iOS : verts. Tests : 74 suites et 3 378 réussis avant ajout ; 75 suites et 3 396 réussis après, suite complète rejouée 3 fois pendant que types et lint tournaient.
- 18 tests ajoutés : `tests/ui/catalogue-limites.test.tsx`. Aucun code de production modifié.
- Les 14 critères « vérifiés par des tests » sont remplis.

### Points contrôlés
- **Textes** : ceux du §5.1 comparés mot pour mot par un test ; ceux du 014 et du 015 dans une liste fermée. `cat.poids.a11y` reste à valider par le PO.
- **Données absentes, noms de champ, `source.remarque`** : contrôlés sur la fiche de chaque pièce livrée.
- **Liens directs, version diffusée** : catalogue, catégorie (même inconnue), fiche et démonstration mènent à « Plus », utilisable. Constaté par les tests et dans l'export web diffusé.
- **Navigation du 012** : ses tests passent. Fiche → catégorie → catalogue → « Plus » marche aussi quand l'appli est ouverte par un lien.
- **Source** : adresse exacte, paramètres compris ; aucune requête de l'appli ; ni « acheter », ni prix, ni ajout à l'adresse.
- **Filtre et recherche** : relance, valeur inconnue, panne de lecture et d'écriture, accents composés, caractères spéciaux, espaces, texte de 5 000 lettres. « Réessayer » relit vraiment.
- **Accessibilité** : zones ≥ 48 mesurées dans le navigateur à 320 et 412 ; rangs lus d'un bloc ; couleurs prises dans les paires déjà contrôlées au 012.
- **Captures** : les 44 regardées, plus des essais en terrain à 320 (police × 1,3 et × 2) et 412 (× 2). Rien de coupé ni superposé sur les écrans du catalogue.
- **`prechargerAppli()`** : ne masque rien. Sans lui, les mêmes tests passent ; un lancement cassé fait échouer 67 tests.

### Mineur (non bloquant)
1. **Virgule décimale dans la recherche** : « 2306,5 » ne trouve rien, « 2306.5 » trouve les moteurs. 69 noms du catalogue ont un point décimal, alors que l'appli affiche partout la virgule. Même chose pour `5”` (guillemet courbe, que le clavier iPhone peut mettre) au lieu de `5"`. Vient de `rechercher` (005), hors critères : au PO de décider.
2. **Écart titre-champ** dans une catégorie : 12, contre 16 sur la planche et à l'accueil. Le champ bouge de 4 d'un écran à l'autre (`entete` de `[categorie].tsx`).
3. Rangs à deux lignes un peu plus hauts que la planche (marge de 12 au lieu de 10).
4. À 320 et police × 2, « Voir la source (webleedfpv.com) » dépasse de 3 dans la marge de droite, sans être coupé.
5. En police agrandie, « 5 / pouces » ou « 25 / décembre » peuvent se couper entre le nombre et le mot.

### Choix non dessinés, à montrer au porteur
- **Liste des tailles** : elle s'ouvre sous le bouton et pousse la liste vers le bas. Lisible et sobre ; ses lignes commencent par une minuscule (« toutes tailles »), car le texte fixé sert aussi dans « Quad : … ».
- Les autres choix du tableau « Choix faits » sont cohérents avec la maquette. Absents comme prévu jusqu'au 014 : « Mes pièces », « Ajouter cette pièce », le texte d'aide sans résultat, « Corriger cette pièce ».

### Contre-épreuves
Douze modifications, toutes annulées. Dix cassaient le code et sont détectées : redirection du catalogue, adresse modifiée, remarque affichée, manque affiché 0, filtre non gardé, lecture non protégée, « Réessayer » sans effet, zone trop petite, tri absent, lancement cassé. Les deux autres ne font rien échouer :
- retrait de `prechargerAppli()`, résultat attendu ;
- retrait de `redirectTo="index"` dans `plus/_layout.tsx` : le routeur revient déjà à « Plus » sans lui.

**À surveiller** : pendant la contre-épreuve du tri, le test « « Plus » → « Catalogue » » a aussi échoué une fois, sans lien visible avec le tri. Non reproduit (seul avec la même modification, 3 fois sur le code normal, 3 suites complètes). Cause non établie ; poste chargé à ce moment-là.

### Non vérifié
- Tout le S25 : mode avion, durées avec 1 500 pièces, fluidité, police au maximum (le texte du champ de recherche ne suit pas la police simulée dans le navigateur), clavier, TalkBack, ouverture réelle du navigateur.
- iPhone.

## Réponses du PO (2026-12-25) [P]
1. **`cat.poids.a11y`** : validé, au singulier et au pluriel (« 0,16 gramme », « 33,1 grammes »). À ajouter au tableau §5.1 de la maquette.
2. **Une seule ligne « Donnée manquante »** pour les deux tailles d'hélice, ou pour S et volts d'un VTX : validé. Deux lignes feraient croire à deux manques.
3. **Autres entraxes moteur sur la même ligne** : validé.
4. **Liste des tailles** : **majuscule en début de ligne** dans la liste ouverte (« Toutes tailles », « Whoop 65 mm »), minuscules gardées ailleurs. La majuscule est mise à l'affichage : pas de nouvelle clé, `cat.taille.*` inchangé.

## Finitions avant fusion (2026-12-25)
- **Recherche** (mineur 1) : dans `normaliser` (`src/catalogue/chargeur.ts`), une virgule entre deux chiffres vaut un point, une autre virgule sépare deux mots, guillemets et apostrophes courbes valent les droits. Vaut pour le texte cherché et les noms ; `src/pieces` en profite sans copie (testé). Limite : « 2306,1750 », sans espace, se lit comme un nombre décimal.
- **Réponses du PO** appliquées : majuscule dans la liste ouverte, `cat.poids.a11y` au §5.1 (le test des textes le compare maintenant au tableau).
- **Mineurs 2 à 5** : 16 entre titre et champ ; marge de rang de 10 (`MARGE_RANG`), zones toujours ≥ 48 ; lien limité à la largeur de l'écran ; espaces insécables après un nombre (`insecable`), posés à l'affichage, `fr.json` inchangé. À 320 et police × 2, la parenthèse fermante de « (webleedfpv.com) » passe seule à la ligne.
- **Test « Plus » → « Catalogue »** : **cause de l'échec non établie**, échec non reproduit, même avec trois processus de calcul par cœur.
  - Écarté : une attente trop courte. `renderRouter` utilise une horloge simulée, et les 30 tests du fichier passent avec un délai d'attente de 0. Seule la limite de 5 s par test dépend du poste.
  - Trouvé : ce test, premier à ouvrir le catalogue, payait le chargement des composants de liste et de champ (jusqu'à 1,2 s, contre environ 0,1 s ensuite). `prechargerAppli(...adresses)` ouvre maintenant ces écrans avant les tests : environ 0,1 s dès le premier. C'est une piste plausible, pas une preuve. Aucun délai allongé. Si l'échec revient, garder le message complet.
- Captures refaites dans le navigateur : aucun débordement sur les écrans du catalogue, aucune zone sous 48. **Non vérifié sur appareil**, ni sur iPhone.
- Vérifications après fusion de `develop` (042 compris) : types, lint, expo-doctor (20/20), export Android + iOS verts ; 78 suites, 3 526 tests réussis, aucun échec.
