# 033 — Finitions du MVP

> **Validé par le porteur le 2026-12-25** : maquette de l'écran « À propos ».

- Taille : M — Écran : oui
- Dépend de : 019, 023, 030, 031, 032. BUG-001 avant toute version diffusée.
- Statut : à faire. L'écran « À propos » (point 1) peut partir plus tôt : il ne dépend que du 013.

## But
Dire d'où viennent les chiffres et jusqu'où leur faire confiance, puis vérifier l'appli entière en conditions réelles.

Références : `docs/design/maquettes-031-033.md` §6.2, §6.3, §7.3 et §9 ; `docs/besoins.md` §3 et §6.6 ; `identite.md` §3.2.

## Dans ce ticket
1. Écran « À propos », depuis l'onglet Plus.
2. Relecture de tous les textes de `fr.json`.
3. Contraste, taille des zones tactiles, police agrandie, lecteur d'écran, sur chaque écran.
4. Parcours complet sur le téléphone du porteur.

Un défaut trouvé aux points 2 à 4 est corrigé ici s'il tient en quelques lignes ; sinon il devient un bug.

## Règles
- **Avertissements visibles en entier**, sans dépliage : `apropos.estimations.securite`, `apropos.batteries.rappels` et `glossaire.batterie_gonflee`.
- **Nombres calculés** depuis le catalogue embarqué, par type de source. Les pièces mesurées par l'équipe ont leur phrase, seulement s'il y en a. Catalogue illisible : texte général, sans nombre.
- **Aucun mot « acheter », aucun prix, aucun lien de boutique** dans « À propos » (D20).
- **`apropos.donnees.texte`** n'est vrai que si BUG-001 est corrigé, sur Android et sur iPhone. Sinon la phrase est retirée de toute version diffusée.
- **Licences** des bibliothèques et de la police : l'architecte dit ce qui doit être affiché ; s'il faut un écran, il passe par une maquette et un ticket à part, avant la publication.

## Textes
`apropos.*`, §7.3 de la maquette, mot pour mot. `glossaire.batterie_gonflee` : besoins §6.6.

## Critères d'acceptation

### Vérifiés par des tests
- [ ] Version affichée : celle de l'appli, sans valeur recopiée.
- [ ] La somme des pièces par source est égale au total, avec le catalogue réel et avec un catalogue d'essai contenant une pièce mesurée.
- [ ] Aucune pièce mesurée : pas de phrase « 0 pièce ».
- [ ] Catalogue illisible : la section reste, sans nombre, et l'écran s'ouvre.
- [ ] Les trois avertissements sont affichés sans appui.
- [ ] Toute clé utilisée existe dans `fr.json` ; aucun texte en dur.
- [ ] Zones tactiles ≥ 48 × 48 ; `npm run verifier` et l'export Android + iOS passent.

### Relecture des textes, notée dans cette fiche
- [ ] Tutoiement, français simple, aucun terme technique inutile, aucun mot « acheter » (D20).
- [ ] Aucune promesse : ni « garanti », ni « sans risque », ni « compatible » affirmé sans contrôle.
- [ ] Textes de sécurité batterie identiques à `docs/besoins.md` §6.6 et à la maquette.
- [ ] Une donnée absente s'affiche partout « Donnée manquante » ou « Non vérifié ».

### Vérifiés sur le Galaxy S25 Ultra
- [ ] Parcours complet, en mode avion : créer un build, le comparer, le valider en quad, ajouter une batterie, imprimer et scanner son QR, « +1 cycle », sauvegarder, importer.
- [ ] Chaque écran en plein soleil, mode terrain : textes et états lisibles. Fait par le porteur ; sinon « Non vérifié ».
- [ ] Chaque écran avec la police au maximum et avec TalkBack : rien de coupé, rien d'inaccessible.
- [ ] Captures de « À propos », nuit et terrain, jointes pour le porteur.
- [ ] iPhone : essayé, ou « Non vérifié sur iPhone » écrit ici.

## Hors périmètre
Version installable et publication, fiche du Play Store, politique de confidentialité, relecture par un pilote expérimenté (avant la publication publique), nouvelle fonction.
