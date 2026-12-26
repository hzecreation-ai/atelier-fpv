# BUG-013 — Quad à la copie abîmée : poids présenté comme complet après une sauvegarde

- Trouvé le 2026-12-25 pendant la revue du 020a. Défaut du format de sauvegarde (011), pas du 020a.
- Gravité : important, rare. Il faut une copie déjà abîmée en base ; l'appli n'en écrit pas.
- Statut : **en revue** (2026-12-26). À fusionner avant l'écran d'un quad (020).
- Branche : `fix/BUG-013-quad-abime`

## Constat
Une ligne de `quad_piece` dont la copie est illisible est écartée à l'export. Avant l'export, le poids du quad manque, comme prévu. Après l'import, la ligne n'existe plus : si une carte tout-en-un intègre le même rôle, le poids est donné « exact », sans la pièce perdue.

La perte est dite à l'export et à l'import (`ligne_ecartee`, avec le nom du quad), mais plus rien ne la rappelle dans le quad.

## Reproduire
Quad avec un ESC de 12 g à part et une carte qui intègre un ESC. Abîmer la copie de l'ESC, exporter, importer : 279 g « exact », au lieu de 291 g ou d'un poids manquant.

Tests : `tests/quads/quads-revue.test.ts`, « BUG-013 ». Cas touchés : JSON coupé, liste, poids négatif, poids en texte, nom en nombre.

## Attendu
- [x] Après l'import, le quad ne donne pas de poids complet tant que la pièce perdue n'est pas remplacée ou retirée par le pilote.
- [x] La perte reste dite à l'export et à l'import.
- [x] Les `it.failing` deviennent des `it`.

## Solution (choix de l'architecte, 2026-12-25)
Garder la ligne avec son rôle et une copie vide `{}` au lieu de l'écarter : `quadResolu` la compte déjà comme manquante, et le format l'accepte.

## Réalisation (2026-12-26)
- `src/sauvegarde/tri.ts` : une copie illisible devient `{}`. La ligne garde son rôle, sa référence et sa quantité ; le manque est noté `champ_vide` au lieu de `ligne_ecartee`, à l'export comme à l'import. Format, base et fichiers de référence inchangés.
- Après l'import, le poids manque et le prix est incomplet. Pièce remplacée : le poids redevient complet. Un second export ne note plus de manque, mais la ligne reste vide et le quad incomplet.
- Un divers à la copie illisible rend le poids manquant ; le prix ne comptait alors pas les divers. Depuis le 049 il les compte, et devient incomplet aussi (BUG-014).
- Comparaison du 031b inchangée : copie illisible ici, une perte ; copie vide des deux côtés, aucune.

### Comment tester
`npx jest tests/quads tests/sauvegarde`. Contre-épreuve : sans la ligne ajoutée dans `tri.ts`, 27 tests échouent.

Suite complète avec les tests du BUG-014 : 114 suites, 5 013 tests ; types, lint et export Android + iOS verts.

### Points d'attention
- 031c et 031d : `quadPieces.instantane` en `champ_vide` doit afficher `sauvegarde.manque.pieces_quad`, pas un texte général sur un champ vidé.
- Un fichier exporté avant cette correction a déjà perdu la ligne : rien ne peut la rendre.
- Les autres raisons d'écarter une ligne de quad ont le même effet : voir BUG-014.
- **Non vérifié sur appareil** : aucun écran ne montre encore un quad ni une sauvegarde.
