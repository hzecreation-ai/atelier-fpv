# 025 — Planche A4 de QR codes (PDF)

> **Validé par le porteur le 2026-12-25** : maquette (`docs/design/maquettes-024-028.md`).

- Taille : M — Écran : oui (écran et mise en page du PDF) — US : BAT-2 (parent P3)
- Dépend de : 024. Livre la **liste à cocher** réutilisée par le 027c : ne pas lancer les deux en même temps.
- Statut : à faire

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
- [ ] Chaque code du PDF, relu par `lireContenuQr`, redonne le code de sa batterie, et son numéro est dessous.
- [ ] Tous les codes ont 21 modules de côté, quel que soit le code tiré.
- [ ] 90 batteries : une page ; 91 : deux pages. L'écran annonce les mêmes nombres.
- [ ] Série de 10 enregistrée : l'écran après une série s'affiche ; « Plus tard » ramène à la liste, avec les 10 batteries.
- [ ] Après une série de 10 : ces 10 sont cochées, les autres non. Depuis le menu : rien n'est coché.
- [ ] Une bonne, une à surveiller, une gonflée, une retirée, une illisible : deux lignes proposées, et les deux notes.
- [ ] Sélection B-03 et B-08 : le titre du PDF est « Atelier FPV · 2 QR codes ».
- [ ] Rien de coché : bouton désactivé et `bat.planche.aucune`. Aucune batterie : `bat.planche.vide`.
- [ ] Échec du PDF : `bat.planche.erreur`, « Réessayer », la sélection reste. Partage annulé : retour à l'aperçu, sans message.
- [ ] Deux batteries au même numéro : deux étiquettes, deux codes différents.
- [ ] Un numéro contenant `<`, `&` ou des guillemets s'imprime tel quel. Numéro très long : réduit, puis « … », code intact.
- [ ] Consignes d'échelle et de découpe présentes dans l'écran et dans le PDF.
- [ ] Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés en vrai par le porteur, avant la PR
- [ ] Imprimée à 100 % : le trait mesure 50 mm (± 0,5) et un code 15 mm (± 0,3).
- [ ] 10 étiquettes découpées sur le trait : chaque code est lu par le S25 Ultra. Tant que le 026 n'est pas fait, l'appareil photo doit lire `AFPV:B:` et le bon code.
- [ ] Une étiquette collée sur une batterie arrondie est lue du premier coup.
- [ ] Essai sur une petite batterie 1S, si le porteur en a : noter si 21 mm est trop large.
- [ ] Mode avion : le PDF est créé et partagé.
- [ ] Captures nuit et terrain jointes pour le porteur.

## Hors périmètre
Imprimante d'étiquettes, choix de la taille du code (à ouvrir si l'essai 1S échoue), logo ou caractéristiques sur l'étiquette, scan (026).
