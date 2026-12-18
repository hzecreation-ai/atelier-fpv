# ADR 0007 — QR code = identifiant court ; planche A4 en PDF

Date : 2026-12-18 — État : proposé

## Contexte
QR par batterie (BAT-2), lisible à environ 15 mm (D14), sans réseau, scan en moins de 5 secondes (BAT-3).

## Décision
- Contenu : `AFPV:B:<code>`, `<code>` = 8 caractères sans ambiguïté (pas de 0/O, 1/I), stable à vie, distinct du numéro affiché.
- Génération SVG par la bibliothèque JS `qrcode`.
- Planche : HTML A4 (595 × 842 points) avec SVG intégrés et numéros lisibles, convertie en PDF par `expo-print`, partagée par `expo-sharing`.
- Scan : `expo-camera` (`CameraView`), lampe, ouverture directe de la fiche.

## Conséquences
- Codes petits et robustes ; le préfixe distingue nos codes des autres.
- Renuméroter une batterie ne rend pas son étiquette fausse.
- À vérifier sur impression réelle (taille, imprimante du porteur) et rendu SVG dans le PDF sur les deux systèmes.
