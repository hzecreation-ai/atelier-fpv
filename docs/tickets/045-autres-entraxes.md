# 045 — Plusieurs entraxes pour une carte ou un moteur

- Taille : S — Écran : non — US : CAL-5
- Dépend de : 004, 043, 041-1 à 041-4 fusionnés (mêmes fichiers). **À passer avant 017.**
- Statut : à faire

## But
Une carte qui accepte deux entraxes (30,5 et 20 mm avec ses supports) n'en retient qu'un dans notre modèle. Sur un châssis qui n'a que l'autre, le contrôle dit **rouge** à tort. Trouvé en revue du 041-1 avec la pile TBS Lucid. Aucun faux « ok » : l'erreur reste du côté prudent. En attendant, la fiche affiche la réserve `autre_entraxe`.

## Règle du PO (2026-12-25) [P]
1. Champ facultatif « autres entraxes » pour FC, ESC, VTX et moteur, comme il existe déjà pour les moteurs d'un châssis. Rempli seulement avec des valeurs publiées.
2. Carte et châssis : « ok » si **un** des entraxes de la carte convient au châssis.
3. FC et ESC : pas d'alerte s'ils ont un entraxe **en commun**, accepté par le châssis. Sinon, orange comme aujourd'hui.
4. Moteur et châssis (contrôle 2) : même principe.
5. Une pièce sans ce champ garde exactement le même avis.

## Exemples à tester
ESC Lucid 6S (30,5 et 20 mm) avec FC Lucid (20 mm) :

| Châssis | Aujourd'hui | Attendu |
|---|---|---|
| 20 et 30,5 mm | orange | ok |
| 20 mm seul | rouge | ok |
| 30,5 mm seul | rouge, à cause du FC | rouge, inchangé |

## Technique (architecte, 2026-12-25)
À faire de préférence avant le 014, et en tout cas avant la première diffusion de l'appli.

1. **Champ** : `autres_entraxes_mm`, liste facultative d'au moins un entraxe, sur `moteur`, `esc`, `fc` et `vtx`. `entraxe_mm` reste le premier annoncé. À ajouter dans `schema.ts` et `modele/piece.ts`.
2. **Validation**
   - Schéma : la forme seulement, comme pour le châssis.
   - `verification.ts` (catalogue seul) : bornes [5 ; 40] dans `CHAMPS` ; `autres_entraxes_mm` demande `entraxe_mm` ; aucun doublon, ni dans la liste ni avec le principal (16 × 19 = 19 × 16).
3. **Correction** : ajouter `['entraxe_mm', 'autres_entraxes_mm']` à `CHAMPS_LIES` et compléter l'ADR 0012. Corriger l'un remplace tout le groupe.
4. **Contrôle 2 (moteur)** : garder le meilleur avis parmi les entraxes du moteur : identique, puis proche, puis différent. Le message « ok » cite l'entraxe qui convient, les autres messages les citent tous.
5. **Contrôle 3 (FC et ESC)**
   - Carte et châssis : ok si un entraxe de la carte convient, avec la tolérance actuelle. Rouge si aucun ne convient et que tout est lisible.
   - FC et ESC : si la liste du châssis est entièrement lisible, comparer seulement les entraxes qu'il accepte ; sinon, tous les entraxes lisibles. Pas d'alerte si une paire FC/ESC est proche (`sontProches`), sinon orange. Le message cite les entraxes comparés.
   - VTX : remarque seulement si aucun de ses entraxes ne convient.
6. **Valeur illisible dans la liste** : elle n'empêche pas un « ok » donné par une autre valeur, mais interdit de conclure rouge ou orange. Résultat « non vérifié », donnée `entraxe_mm`. Pour le VTX : ni remarque ni donnée manquante, comme aujourd'hui.
7. **Base et sauvegarde** : ni migration ni nouvelle version. Les anciens fichiers restent acceptés, `reference-v1.json` ne change pas. Une appli **plus ancienne** qui importe un fichier avec ce champ garde la pièce (nom, poids, prix), mais vide ses caractéristiques et le signale. Sans effet aujourd'hui, aucune appli n'étant diffusée.
8. **Formulaire du 014** : composant « liste d'entraxes », déjà nécessaire pour le châssis : une ligne, un seul « Rétablir ». La première valeur va dans `entraxe_mm`, les suivantes dans le second champ. Si le 014 passe avant, ces quatre catégories n'affichent qu'une valeur et le 045 active la liste. Le formulaire transmet toujours le groupe entier : envoyer `entraxe_mm` seul créerait une fausse correction et effacerait les autres entraxes.
9. **Réserve `autre_entraxe`** : retirée quand le champ est rempli ; `verification.ts` refuse les deux ensemble. Gardée si l'autre fixation n'a pas de valeur publiée ou ne se décrit pas par un entraxe. Avant les lots du 041, 11 pièces la portent : 1 FC et 7 VTX à compléter après relecture de la source, 3 moteurs RCinPower 1003 la gardent (« 2 trous M2 à 9 mm »). Pièces du 041-1 : listées dans sa fiche. Mettre à jour `docs/catalogue.md`.

**Tests en plus des exemples du PO**
- FC 20 + 25,5 et ESC 30,5 + 25,5 sur un châssis 20 + 30,5 : orange, l'entraxe commun n'est pas accepté. Même paire, châssis sans donnée : « non vérifié », sans orange.
- Valeur illisible dans la liste d'une carte, avec et sans autre valeur qui convient.
- Moteur dont seul le second entraxe convient : ok.
- Correction de `entraxe_mm` seul sur une pièce qui a les deux champs.
- Aller-retour de sauvegarde avec le champ.
- Tests actuels des contrôles 2 et 3 inchangés (règle 5).

**Pour le PO** : mettre à jour le tableau CAL-5 et la liste des caractéristiques de `docs/besoins.md`.

## 12S pour ESC et FC (hors de ce ticket)
Très petit coût, à faire juste avant le 041-15. Seul blocage : les bornes `s_min` et `s_max` [1 ; 8] de `verification.ts`. Prévoir [1 ; 12] pour ESC et FC, [1 ; 8] ailleurs, quelques tests et la relecture de la FC H743 Pro (« 4-8S LiPo /12S », fiche 006). Rien à changer dans le schéma, la base, la sauvegarde ni le contrôle 5.
