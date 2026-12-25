# 045 — Plusieurs entraxes pour une carte ou un moteur

- Taille : S à M, à confirmer par l'architecte — Écran : non — US : CAL-5
- Dépend de : 004, 043, 041-1 à 041-4 fusionnés (mêmes fichiers). **À passer avant 017.**
- Statut : à faire, forme à confirmer par l'architecte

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

## À voir avec l'architecte
- Forme du champ, effet sur la saisie à la main (014), les corrections (ADR 0012, champs liés) et la sauvegarde, sans nouvelle version de format si possible.
- Que devient la réserve `autre_entraxe` quand le champ est rempli.
- Dans le même avis, sans le faire ici : coût d'un maximum à 12S pour ESC et FC (demande du PO, fiche 041-1), à décider avant le 041-15.
