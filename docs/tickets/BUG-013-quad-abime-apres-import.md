# BUG-013 — Quad à la copie abîmée : poids présenté comme complet après une sauvegarde

- Trouvé le 2026-12-25 pendant la revue du 020a. Défaut du format de sauvegarde (011), pas du 020a.
- Gravité : important, rare. Il faut une copie déjà abîmée en base ; l'appli n'en écrit pas.
- Statut : à faire, au plus tard avant l'écran d'un quad (020)

## Constat
Une ligne de `quad_piece` dont la copie est illisible est écartée à l'export. Avant l'export, le poids du quad manque, comme prévu. Après l'import, la ligne n'existe plus : si une carte tout-en-un intègre le même rôle, le poids est donné « exact », sans la pièce perdue.

La perte est dite à l'export et à l'import (`ligne_ecartee`, avec le nom du quad), mais plus rien ne la rappelle dans le quad.

## Reproduire
Quad avec un ESC de 12 g à part et une carte qui intègre un ESC. Abîmer la copie de l'ESC, exporter, importer : 279 g « exact », au lieu de 291 g ou d'un poids manquant.

Tests : `tests/quads/quads-revue.test.ts`, `it.failing` « BUG-013 ». Cas touchés : JSON coupé, liste, poids négatif, poids en texte, nom en nombre.

## Attendu
- [ ] Après l'import, le quad ne donne pas de poids complet tant que la pièce perdue n'est pas remplacée ou retirée par le pilote.
- [ ] La perte reste dite à l'export et à l'import.
- [ ] Les `it.failing` deviennent des `it`.

## Piste (à décider par l'architecte)
Garder la ligne avec son rôle et une copie vide `{}` au lieu de l'écarter : `quadResolu` la compte déjà comme manquante, et le format l'accepte.
