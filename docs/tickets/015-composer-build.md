# 015 — Composer un build

> **Validé par le porteur le 2026-12-25** : la maquette, le build créé tout de suite avec un nom provisoire (M3, D19) et la portée d'une correction (M2, D18).

- Taille : M — Écran : oui — US : CAL-1 (parent P1)
- Dépend de : 009, 012, 013 et 042 (données des corrections). « Ajouter ma pièce » demande le **014** : à passer après lui de préférence ; sinon ce lien n'est pas affiché et arrive avec le 014.
- Statut : **terminé** (2026-12-25), écrans validés par le porteur, revue + QA verte — **Non vérifié sur appareil**

## But
Composer un quad pièce par pièce, dans n'importe quel ordre, s'arrêter et reprendre sans rien perdre.

Références : `docs/design/maquettes-013-015.md` §1, §4 et §5.3 ; planche, partie « Builds » ; ADR 0011.

## Dans ce ticket
1. Liste des builds, à la place de l'état vide du 012 ; `commun.pas_encore_disponible` disparaît de cet onglet.
2. Créer, renommer, dupliquer, supprimer un build.
3. Choisir, remplacer, retirer la pièce de chaque rôle ; divers.
4. Affichage des rôles intégrés et des doublons.
5. Confirmation avec « Annuler » pendant 6 s (composant de `identite.md` §3.5), si aucun autre ticket ne l'a déjà faite.

**Arrivent avec le 016** : « Voir les résultats » et tout chiffre calculé. Seuls les poids des pièces s'affichent ici, sans total.

## Règles
- **Enregistrement immédiat** : chaque choix est écrit aussitôt. Aucun bouton « Enregistrer » pour le build.
- **Un build = une pièce par rôle**, sauf les divers. Moteurs et hélices : × 4 d'office. **Une seule batterie** : pas de quantité à saisir, les batteries de rechange n'en font pas partie.
- **Rôle à choisir** : ni pièce posée, ni rôle intégré à une autre pièce. Les divers ne sont jamais « à choisir ».
- **Nom provisoire** (M3, par défaut) : date du téléphone ; « (2) », « (3) »… si le nom existe déjà. Quitter le build sans pièce, sans divers et sans nom changé l'efface. Un nom vidé reprend l'ancien.
- **Dupliquer** : copie les pièces, les divers, le style de vol et la poussée saisie, sous le nom « … (copie) », puis l'ouvre.
- **Supprimer** : après confirmation. Les quads issus du build et les pièces du pilote restent.
- **Annuler** un remplacement ou un retrait remet la pièce d'avant. Une première pose n'a pas de bandeau : la pièce se change ou se retire depuis sa ligne. Un divers remis revient en fin de liste. (PO, 2026-12-25)
- **Choix d'une pièce** : même liste et même filtre que le catalogue. L'appli ne masque pas une pièce peu compatible : les alertes viennent au 017 et n'empêchent rien.
- **Rôles intégrés** : règles de l'ADR 0011, avec les fonctions du 034. L'appli ne retire jamais une pièce d'elle-même.
- **Valeurs affichées** : celles du pilote s'il a corrigé la pièce (M2).
- **Pièces du pilote non lues** (base illisible ; PO, 2026-12-25) : le build n'affiche ni résultat ni « ok » calculé avec les valeurs du catalogue. Il montre l'erreur et « Réessayer ».

## Textes
Ceux du §5.3 de la maquette, mot pour mot, plus `cal.liste.titre` et `cal.liste.vide` (012).

## Critères d'acceptation

### Vérifiés par des tests
- [x] Aucun build : `cal.liste.vide` et « Nouveau build ».
- [x] « Nouveau build » deux fois le même jour, avec une pièce dans chacun : « Build du 25 déc. », puis « Build du 25 déc. (2) ».
- [x] Ouvert puis quitté sans rien toucher : aucun build en plus. Avec un seul divers : il reste.
- [x] Un build vide renommé, ou incomplet, s'enregistre et se rouvre à l'identique.
- [x] Base rouverte juste après un choix : la pièce est là.
- [x] Liste triée par date de modification ; « aujourd'hui », « hier » et la date changent à minuit, heure du téléphone.
- [x] De 1 à 4 rôles vides : ils sont nommés. À partir de 5 : leur nombre. Aucun : `build.pieces_choisies`.
- [x] Moteur posé : « 4 × 31,6 g ». Aucun total affiché.
- [x] AIO avec ESC, VTX et récepteur : trois lignes « Intégré à… », sans poids ; restent à choisir châssis, moteurs, hélices, batterie et caméra.
- [x] Récepteur posé en plus : note `build.doublon.recepteur`, les deux poids visibles ; « Retirer… » enlève le récepteur seul, et la ligne redevient « Intégré à… ».
- [x] AIO retirée : les rôles couverts repassent à « Choisir » ; un récepteur posé à part reste.
- [x] Unité caméra + VTX : la caméra est intégrée.
- [x] Les rappels « cartes tout-en-un » s'affichent pour l'ESC, le VTX, le récepteur et la caméra, pas pour les autres rôles.
- [x] Remplacer puis « Annuler » remet l'ancienne pièce ; de même après un retrait. Chaque message est bien accordé, pour les 9 rôles.
- [x] Divers : ajouter, modifier, retirer ; nom vide ou poids à 0 refusés avec leur message.
- [x] Dupliquer puis modifier la copie ne change pas l'original. Supprimer un build ne touche ni un quad ni une pièce du pilote.
- [x] Pièce introuvable : `build.piece.introuvable` sur sa ligne, le reste intact. De même pour un ESC introuvable quand la carte en intègre un ; si le pilote le retire, la ligne devient « Intégré à… ». Pièce retirée du catalogue : gardée.
- [x] Échec d'enregistrement : message, l'ancienne pièce reste affichée.
- [x] Pièces du pilote non lues : erreur et « Réessayer », aucun résultat ni « ok ».
- [x] Version diffusée simulée : l'onglet Builds reste caché (jusqu'au 019).
- [x] Aucun texte en dur ; zones tactiles ≥ 48 × 48, dont le « i » et la ligne à côté ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Composer un 5 pouces complet, puis un whoop avec une AIO.
- [ ] Tuer l'appli juste après un choix, rouvrir : rien n'est perdu.
- [ ] Le « i » s'ouvre sans choisir la pièce par erreur.
- [ ] Police au maximum, noms longs : rien de coupé ni superposé.
- [ ] Captures nuit et terrain jointes pour le porteur.

## Technique (architecte, 2026-12-25)
- **Pièces** : listes, recherche et build résolu viennent de `src/pieces` (ADR 0012). Aucun écran n'applique une correction lui-même.
- **Garder `Pieces` en mémoire** dès ce ticket, le 016 recalculera à chaque choix :
  - `chargerPieces` une fois à l'ouverture. Ne pas appeler `lireBuildPret` à chaque choix : il relit les pièces du pilote, puis refait et retrie tout le catalogue.
  - Après un choix : relire seulement le build et ses lignes, puis `resoudre`.
  - Recharger les pièces après un ajout, une correction ou un retrait de pièce, et au retour sur l'écran.
  - Build résolu gardé par `useMemo`, pour que le résumé et les résultats du 016 s'en servent tous les deux. Ni délai, ni résultat enregistré en base. `lireLignes` n'est pas à optimiser (BUG-010).
- **Référence posée** : identifiant du catalogue pour une pièce du catalogue, corrigée ou non ; `perso` seulement pour une pièce ajoutée.
- **Pièce introuvable ou illisible** : le build résolu (042) la signale par rôle au lieu d'échouer, et **garde sa ligne** avec une pièce vide. L'écran ne la retire pas et n'affiche pas « Intégré à… » à sa place, même si une carte couvre ce rôle : sinon le faux « ok » B1 du 038 revient.
- **Liste des builds** : lire les pièces de tous les builds en une requête (méthode à ajouter au dépôt), pas une par build ; « à choisir » utilise `rolesCouverts` du 034.
- **Dupliquer** : méthode du dépôt, dans une seule transaction. Copier la ligne entière, sauf identifiant, nom et dates : le 047 y ajoute une colonne.
- **Annuler** : reposer l'ancienne référence, ou les mêmes nom, poids et quantité pour un divers. Pas de suppression différée : chaque geste est déjà écrit.
- **Build laissé vide** : effacé en quittant l'écran s'il a été créé pendant cette visite, sans pièce ni nom changé. Après un arrêt brutal, la liste efface à son ouverture ceux qui n'ont aucune ligne et dont `modifie_le` égale `cree_le`, donc jamais touchés.

## Hors périmètre
Résultats (016), alertes (017), comparaison (018), « Valider en quad » (020), notes du build, partage.

## Réalisation (2026-12-25)

**Non vérifié sur appareil.** Essai sur le Galaxy S25 Ultra à faire avant la PR.

### Ce qui est fait
- Liste, création, renommage, copie et suppression des builds ; choix, remplacement et retrait des pièces ; divers ; rôles intégrés et doublons.
- Les écrans d'un build forment leur propre pile (`app/build/[id]/_layout.tsx`) et partagent une seule lecture (`FournisseurBuild`, `src/ui/builds/useBuild.tsx`). Après un choix, seuls le build et ses lignes sont relus. **Le 016 trouvera le build résolu dans `useBuild()` (`etat.pret`)** et pourra ajouter son écran dans ce dossier.
- « Ajouter ma pièce » pendant un choix : même formulaire et même brouillon que le catalogue. La pièce est créée et posée dans une seule transaction.
- Dépôt : `dupliquer`, `supprimerSiVide`, `supprimerJamaisTouches`, `listerToutesPieces`, `remettrePiece`.
- « Dupliquer » copie toutes les colonnes décrites dans `TABLES.build`. Le test exige qu'elles soient toutes remplies : la colonne du 047 devra y être ajoutée, il échouera sinon.
- Aucune bibliothèque ajoutée.

### Fichiers
- Écrans : `app/(onglets)/builds.tsx`, `app/build/[id]/` (`index`, `choisir/[role]`, `piece/[piece]`, `ajouter/[role]`, `divers`), `app/_layout.tsx`.
- Interface : `src/ui/builds/`. Composants partagés touchés : `Champ` (fin de saisie), `Dialogue` (découpé pour le menu, même rendu), `ErreurLecture` (nouvelle clé), `EtatVide` (commentaire).
- Données et textes : `src/donnees/depots/builds.ts`, `src/i18n/fr.json` (bloc `build`, `cat.fiche.voir.a11y`).
- Tests : `tests/ui/builds.test.tsx`, `tests/donnees/builds-composer.test.ts`, `tests/i18n/textes-builds.test.ts`, `src/ui/builds/roles.test.ts`, `src/ui/builds/dates.test.ts`.

### Comment tester
`npm run verifier`, puis dans l'appli : Builds, « Nouveau build », choisir une FC tout-en-un, ajouter un récepteur, remplacer une pièce et toucher « Annuler ».

### Écarts et questions au PO
Acceptés par le PO le 2026-12-25. Le menu « … » et le renommage sont à montrer au porteur, avec les captures.

| Sujet | Choix fait |
|---|---|
| « Annuler » une première pose | aucun bandeau : la pièce se retire par « Retirer… » (règle corrigée) |
| « Retirer… de ce build » | fixe en bas de l'écran ; en fin de liste si la police est agrandie, pour laisser la place aux pièces |
| Catégorie changée dans « Ajouter ma pièce » | la pièce va dans le rôle de sa catégorie |
| Date d'une autre année | l'année est ajoutée : « Modifié le 2 nov. 2025 » |
| « Annuler » le retrait d'un divers | il revient en fin de liste des divers |
| Menu « … » et champ du nom | absents de la planche, faits avec les composants existants |

### Points d'attention pour la revue
- Un build neuf laissé vide est effacé à la fermeture de son écran (`useQuitter`, `app/build/[id]/index.tsx`). La liste se relit après cette écriture, grâce à la file des transactions.
- Le bandeau de confirmation peut recouvrir « Nouveau build » pendant 6 s au plus si le pilote revient aussitôt à la liste. Un « Annuler » touché à ce moment ne rafraîchit pas la liste avant le prochain passage.
- Les guillemets et les deux-points peuvent passer seuls à la ligne (« FC » coupé avant « : ») : les textes de toute l'appli ont des espaces simples. À traiter à part.
- Captures dans un navigateur, nuit et terrain, à 412, 360 et 320 de large et en police × 2. Les libellés « Batteries » et « Atelier » de la barre d'onglets y sont coupés en police × 2, comme avant ce ticket.

## Revue + QA (2026-12-25)

**Verdict : vert**, pour 0ab0f4b réuni avec develop (f89ef1e). Aucun défaut bloquant ni important. **Non vérifié sur appareil.**

Types, lint, expo-doctor (20/20, au second essai : coupure réseau au premier) et export Android + iOS verts. Suite complète en trois parts : 100 suites, 4 609 tests réussis. Deux tests ajoutés ensuite, réussis avec leurs fichiers. Deux tests comptent comme réussis parce que leur défaut est toujours là (`it.failing`, remarques 1 et 2).

| N° | Classe | Défaut | Reproduction |
|---|---|---|---|
| 1 | mineur | `src/ui/builds/useChoix.ts` (et `divers.tsx`, `ajouter/[role].tsx`) : `router.dismissAll()` part même si le pilote a déjà fait « retour » pendant l'enregistrement. Le build se ferme et on arrive à la liste. La pièce est bien enregistrée. Remède : ne fermer que si l'écran du choix est encore affiché. | `tests/ui/builds-limites.test.tsx`, `it.failing` |
| 2 | mineur | Build neuf dont la seule pièce est retirée, puis quitté dans la seconde : il est effacé, mais le bandeau « Annuler » reste. Le toucher affiche une erreur d'enregistrement. Après une seconde, le bandeau se ferme avec l'écran. | même fichier, `it.failing` |
| 3 | mineur | « Annuler » touché depuis la liste : la pièce revient bien, mais la ligne du build garde « À choisir » et l'heure d'avant jusqu'au prochain passage. Déjà signalé par le développeur. | lecture du code |
| 4 | mineur | Divers : fermer le formulaire, ou perdre l'appli, efface le nom et le poids tapés sans demander, contrairement à « Ajouter une pièce ». Deux champs seulement ; la fiche ne le demande pas. À voir par le PO. | lecture du code |

**Vérifié en plus** : appuis répétés sur une pièce et sur « Dupliquer » ; double appui sur un rôle ; build neuf quitté aussitôt après un choix (gardé) ; « Annuler » depuis la liste ; échecs de suppression, de copie et d'ajout d'un divers ; ESC introuvable sous une carte qui l'intègre, toujours « à choisir » dans le build et la liste ; catégorie changée vers un rôle déjà pris (demande du PO). Une pièce sans poids ne peut pas exister : la base la refuse.

**Contre-épreuves** (11, code restauré). Dix font échouer un test : effacement d'un build vide sans regarder son contenu, ou son nom ; garde du double appui ; échec muet ; pièces du pilote non lues ; pièce introuvable montrée comme intégrée, ou comptée comme choisie ; nom en cours de saisie ; copie sans les divers ; « Annuler » qui laisse deux pièces. La onzième passait : l'effacement à l'ouverture de la liste pouvait emporter un build avec une pièce sans qu'aucun test le voie. Test ajouté (`tests/donnees/builds-composer.test.ts`), il échoue bien.

**Captures** : liste, build en cours, complet, tout-en-un, doublon, textes longs, menu, renommage, suppression, remplacement et choix, nuit et terrain. Conformes à la maquette à 412, 360 et 320, et en police × 2 à 412 et 320. Fonds bruns sur quelques vues du menu et de la suppression : couleurs faussées par le navigateur.

**Barre d'onglets en police × 2** : « Batteries » (412 et 320) et « Atelier » (320) sont coupés dans le navigateur. `BarreOnglets.tsx` demande au téléphone de réduire le texte (`adjustsFontSizeToFit`), ce que le navigateur ne fait pas. Pas de bug ouvert ; à confirmer sur le Galaxy.

**Non vérifié** : tout l'essai sur le Galaxy S25 Ultra, dont l'arrêt brutal réel, la barre d'onglets et le clavier en police maximale, et le bouton « Retirer… » fixe (ne cache pas la dernière pièce, ne se touche pas par erreur). Lecteur d'écran réel et iPhone non essayés.
