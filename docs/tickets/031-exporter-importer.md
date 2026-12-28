# 031 — Exporter et importer mes données

> **Validé par le porteur le 2026-12-25** : maquette, demander si le fichier est arrivé avant de noter la date (D32), « Sauvegarder d'abord ce téléphone » en bouton principal (D33).

- Taille : L, donc fiche parent et quatre sous-tickets — Écran : oui — US : SAV-1, SAV-2
- Dépend de : 011, 012, BUG-004. Le format passe en version 2 avec le 047 : fusionner le 047 avant 031d, ou rejouer ses tests ensuite.
- Statut : 031a et 031b terminés ; 031c terminé, revue + QA verte (`031c-ecran-sauvegarde.md`) ; 031d terminé, revue + QA verte, fusion acceptée par le porteur (`031d-ecran-import.md`)

## But
Mettre ses données à l'abri dans un fichier, et les retrouver, sans perdre une donnée ni oublier une batterie dangereuse par surprise.

Références : `docs/design/maquettes-031-033.md` §1 à §5, §7 et §9 ; fiche 011, « Réponses du PO » et « Pour le ticket 031 » ; ADR 0006 et 0013.

## Sous-tickets

| # | Contenu | Taille | Écran | Dépend de |
|---|---|---|---|---|
| 031a | Écrire, partager, choisir et lire le fichier | S | non | 011 |
| 031b | Comparer le téléphone et le fichier ; garder l'état prudent | S | non | 011 |
| 031c | Écran Sauvegarde et export | S | oui | 031a, 012 |
| 031d | Import : refus, confirmation, bilan | M | oui | 031b, 031c |

031a et 031b avancent en parallèle. Détail de 031b : `031b-comparaison-import.md`, qui fait foi pour ce sous-ticket.

## Règles

### Export
- **Manques avant le partage** : une sauvegarde incomplète montre sa liste, puis « Partager le fichier ».
- **Date notée** seulement après « Oui, il est enregistré » (S1), même si la sauvegarde est incomplète. C'est la date de création du fichier (`exporteLe`), pas celle de l'appui.
- « Partager à nouveau » reprend le même fichier.
- **Pièce de quad à la copie abîmée** (décision de l'architecte pour le BUG-013) : elle sera notée `champ_vide` et doit s'afficher avec `sauvegarde.manque.pieces_quad`, pas avec le texte général « une information ».

### Import
- **Rien n'est écrit** avant « Importer » ou « Importer le reste ».
- **État prudent** [P] : pour une même batterie (même identifiant ou même code de QR), l'état d'ici est gardé s'il est plus grave que celui du fichier.

| Ici ↓ / Fichier → | Bonne | À surveiller | Gonflée | Retirée |
|---|---|---|---|---|
| Bonne | Bonne | À surveiller | Gonflée | Retirée |
| À surveiller | **À surveiller** | À surveiller | Gonflée | Retirée |
| Gonflée | **Gonflée** | **Gonflée** | Gonflée | **Gonflée** (BUG-041) |
| Retirée | **Retirée** | **Retirée** | Gonflée | Retirée |

  En gras : état d'ici gardé, donc annoncé avant et après. Si deux batteries d'ici correspondent à une seule du fichier, la plus grave compte ; entre Gonflée et Retirée, Gonflée.
- L'état gardé est relu et écrit **dans la transaction** de l'import, avec un événement `etat` à la date de l'import. Le reste de la batterie vient du fichier, sauf la charge d'une gonflée.
- **Gonflée après l'import et chargée ici, non chargée dans le fichier** (BUG-042, 2026-12-28) [P] : elle garde sa marque « chargée », donc son rappel quotidien, qu'elle soit gonflée ici ou dans le fichier. Un marquage « chargée » est ajouté à l'historique importé. Fichier déjà chargé : sa date vaut. Autres batteries : la charge du fichier, comme avant.
- **État ou charge gardés : `derniere_sauvegarde` est effacée**, et le bilan demande une nouvelle sauvegarde (`sauvegarde.apres.refaire`). Décidé dans la transaction, d'après ce qui a été réellement gardé.
- **Gonflée dans le fichier, autre état ou état illisible ici** : annoncée avant et après (`etat_gonflee_fichier`).
- **État illisible ici** : celui du fichier est pris, et l'appli demande de vérifier la batterie. Si elle est absente du fichier : `batterie_illisible`, avant et après.
- **Lignes de batterie à risque** (gonflée, état gardé, état illisible) : jamais repliées dans « Tout voir ».
- **Base illisible ici** : `sauvegarde.perte.inconnue`, l'import reste possible. Si la base était lisible à la confirmation et ne l'est plus à l'import : échec, rien n'est remplacé.
- **Pertes** : comparées au fichier **après** son tri, avec les noms (§4.3 de la maquette).
- **`sauvegarde.perte.rien`** seulement si rien de ce téléphone n'est absent ou différent dans le fichier. Ce que le fichier a en plus n'est pas une perte.
- **« Sauvegarder d'abord ce téléphone »** garde le fichier choisi : après la sauvegarde, retour à la confirmation avec « Importer » en bouton principal.
- **Après réussite seulement** : brouillons de pièce et de batterie effacés, rappels replanifiés, anciennes photos effacées. Les préférences du téléphone restent (ADR 0013).
- **Liste des manques** : la même avant et après, et la même qu'à l'export. Le 031d reprend `ListeManques` et `resumerManques` (031c) : une ligne par sorte de perte et par élément (maquette §5).

## Textes
- Nouveaux et corrigés : §7.3 de la maquette, clés `sauvegarde.*` hors `sauvegarde.rappel.*` et `sauvegarde.ligne.*` (032), mot pour mot.
- Déjà rédigés : fiche 011, « Pour le ticket 031 ».
- `sauvegarde.manque.pieces_build` remplace celui de la fiche 011 : « Build {nom} : une partie des pièces. Ses résultats et ses alertes peuvent être faux. Ouvre-le et vérifie chaque pièce. »
- `sauvegarde.manque.pieces_quad` s'affiche aussi quand `quadPieces.instantane` est vidé (`champ_vide`, BUG-013). Texte du PO (2026-12-26), qui dit aussi quoi faire : fiche 031d.

## Critères d'acceptation

### 031b, vérifiés par des tests
- [ ] Les 16 cas du tableau, par identifiant et par code de QR.
- [ ] Deux batteries d'ici, « À surveiller » et « Gonflée », pour une seule « Bonne » du fichier : « Gonflée ».
- [ ] État gardé : un événement `etat` de plus, daté de l'import ; cycles, charge (sauf gonflée après l'import et chargée ici, BUG-042) et caractéristiques sont ceux du fichier. État du fichier pris : aucun événement ajouté, sauf la trace « gonflée » manquante (BUG-020).
- [ ] B-07 passée « Gonflée » entre la confirmation et l'import : elle reste « Gonflée » et figure au bilan.
- [ ] Erreur au milieu de l'import : base identique à avant, sans événement ajouté.
- [ ] Batterie, quad, build et pièce présents ici et absents du fichier trié : tous nommés. Une batterie écartée au tri mais présente ici est dans les manques et dans les pertes.
- [ ] Cycles perdus : seuls les cycles non annulés des batteries gardées sont comptés.
- [ ] Même contenu des deux côtés : aucune perte. Un seul champ modifié : `sauvegarde.perte.autres`, jamais `sauvegarde.perte.rien`.
- [ ] Batterie d'ici à l'état illisible : signalée, l'import n'échoue pas. Absente du fichier : dans sa propre liste, une seule fois.
- [ ] « Gonflée » dans le fichier, autre état ou illisible ici : signalée avant et après.
- [ ] Un état gardé : `derniere_sauvegarde` absente après l'import. Aucun état gardé et fichier complet : date du fichier.

### 031c, vérifiés par des tests
- [x] Aucun partage sans appui sur « Sauvegarder mes données ». Double appui : un seul fichier, un seul partage.
- [x] Sauvegarde incomplète : la liste est affichée avant l'ouverture du partage.
- [x] « Je vérifierai plus tard », retour du téléphone ou appli fermée : la date ne change pas. « Oui, il est enregistré » : elle vaut `exporteLe`.
- [x] Rien à sauvegarder : bouton désactivé, raison écrite.
- [x] Rien à sauvegarder : import possible (fait au 031d).
- [x] Données trop grosses, partage indisponible, échec : chacun son texte, et le bouton redevient actif. Jamais de message technique.
- [x] Sans date : « Aucune sauvegarde notée sur ce téléphone. » Date future : « date à vérifier ».

### 031d, vérifiés par des tests
- [x] Les quatre refus et le fichier impossible à ouvrir : texte exact, base inchangée. Choix annulé : retour sans message.
- [x] B-07 « Gonflée » ici, « Bonne » dans le fichier : `etat_gonflee` avant, « Gonflée » en base, `apres.etat_gonflee` et `apres.refaire` après. Aucun état gardé : pas de `apres.refaire`.
- [x] Batterie « Gonflée » dans le fichier, « Bonne » puis illisible ici : `import.etat_gonflee_fichier` avant, `apres.etat_gonflee_fichier` après, jamais `etat_illisible`.
- [x] Batterie à l'état illisible ici et absente du fichier : `perte.batterie_illisible` avant, `apres.batterie_illisible` après, et absente de `perte.batteries`.
- [x] Batterie gonflée absente du fichier : nommée avant et au bilan, jamais repliée dans « Tout voir ».
- [x] « Fermer » et retour du téléphone sur la confirmation : base, brouillons et rappels inchangés. « Fermer » est testé ; le retour du téléphone reste à essayer sur l'appareil.
- [x] Ordre des boutons selon les trois cas du §4.2, et `deja_sauve_incomplet` si la sauvegarde faite dans ce parcours a des manques.
- [x] Échec : données **et photos** d'avant intactes, brouillons gardés ; « Réessayer » reprend le même fichier. Photos : à vérifier au 021, aucune n'est encore rangée sur le téléphone.
- [x] Réussite : brouillons effacés, rappels replanifiés, préférences gardées.
- [x] Pièce d'un quad écartée (`ligne_ecartee`) ou à la copie vidée (`champ_vide`) : `sauvegarde.manque.pieces_quad`, avec le nom du quad, avant l'import et au bilan (BUG-013, BUG-014).
- [x] Mêmes manques avant et après. 11 manques : 10 lignes, « et 1 autre », puis « Tout voir » les montre tous.
- [x] Import d'au moins une batterie, même sur un téléphone vide : `sauvegarde.apres.charge` au bilan.
- [x] `reference-v1.json` s'importe depuis l'écran après le passage du format en version 2.
- [x] Lecteur d'écran : chaque ligne du tableau dit l'origine de ses deux nombres.
- [x] Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Sauvegarder vers les fichiers du téléphone et vers un cloud, puis relire chaque fichier.
- [ ] Même chose en mode avion, dans les fichiers du téléphone.
- [ ] Ouvrir le partage puis l'annuler : l'appli pose la question, la date ne change pas.
- [ ] Importer une ancienne sauvegarde après avoir noté une batterie « Gonflée » : elle le reste.
- [ ] Un QR déjà collé ouvre la bonne batterie après l'import (si le 026 est passé).
- [ ] Un gros fichier avec photos : durée notée, l'appli ne se ferme pas.
- [ ] Police au maximum et 320 de large : aucun texte coupé, et « Importer cette sauvegarde ? » ne se coupe pas au milieu d'un mot. Captures nuit et terrain jointes pour le porteur.

## Rendre l'écran visible (PO, 2026-12-26)
Le 031d est complet, mais l'écran reste caché en version diffusée. `sauvegarde` passe à `true` dans `fonctions.ts` quand :
- [ ] les essais 1 à 8 de la fiche 031d sont faits sur le S25, et leurs résultats notés ;
- [ ] le porteur a donné son accord.

Au plus tard avec la première fonction rendue visible qui enregistre des données (019, 023 ou 030) : un pilote ne doit pas saisir ses données sans pouvoir les sauvegarder.

## Hors périmètre
Fusionner deux téléphones, choisir quoi importer, mot de passe sur le fichier, envoi automatique, synchronisation, historique des sauvegardes, rappel mensuel (032).
