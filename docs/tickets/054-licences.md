# 054 — Afficher les licences des bibliothèques

- Taille : S — Écran : oui — Priorité : **avant toute publication**
- Dépend de : 033a, premier build (liste des parties natives).
- Statut : à faire. L'architecte confirme ce qui doit être affiché ; une maquette avant l'écran.

## But
Respecter les licences de ce que l'appli embarque : le texte et l'auteur de chacune doivent pouvoir être lus dans l'appli.

## Déjà relevé (033a, fiche 033)
- 68 paquets JavaScript dans l'export : 67 MIT, 1 ISC. Police Figtree : OFL 1.1.
- À chercher à la source : l'auteur de 6 paquets sans fichier de licence, et la licence de la police d'icônes.
- Parties natives (lecture des QR codes, appareil photo) : à relever au premier build.

## Critères
- [ ] La liste est produite depuis les paquets réellement embarqués, pas recopiée à la main ; un paquet sans licence connue fait échouer la vérification.
- [ ] Chaque texte de licence est lisible hors ligne, depuis « À propos ».
- [ ] La liste ne contient aucun outil de développement absent de l'appli.
