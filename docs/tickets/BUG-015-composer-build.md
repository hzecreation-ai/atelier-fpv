# BUG-015 — Composer un build : cinq défauts mineurs

- Trouvés le 2026-12-25 pendant la revue + QA du 015 ; le n° 5 pendant la correction.
- Gravité : mineur. Aucune pièce perdue, sauf le n° 2 : une pièce que « Annuler » proposait encore de remettre.
- Statut : en revue

## Constat et attendu
| N° | Défaut | Attendu |
|---|---|---|
| 1 | Retour du téléphone pendant l'enregistrement d'un choix : le build se ferme aussi | on reste sur le build, la pièce y est |
| 2 | Build neuf dont on retire la seule pièce, quitté dans la seconde : il est effacé, « Annuler » reste et finit en erreur | « Annuler » remet le build et sa pièce |
| 3 | « Annuler » touché depuis la liste : la ligne du build garde l'ancien état | elle se met à jour aussitôt |
| 4 | Divers : fermer efface le nom et le poids tapés sans demander | question « Abandonner tes saisies ? », comme pour une pièce (PO, 2026-12-25) |
| 5 | Retour, ou autre écran ouvert, pendant « Supprimer » ou « Dupliquer » : la navigation prévue part quand même et quitte la liste ou l'écran ouvert | après une suppression, jamais de retour au build supprimé ; après une copie, on reste où le pilote est allé et la copie est dans la liste |

## Règles du n° 4 (PO, 2026-12-25)
Textes existants : `perso.abandon`, `perso.abandon.non`, `perso.abandon.oui`.
- Question seulement si le nom ou le poids diffère de ce que montrait le formulaire à l'ouverture.
- Même question avec la croix et avec le retour d'Android.
- « Continuer la saisie » garde les deux champs tels quels. « Abandonner » n'écrit rien.
- Pas de question après « Ajouter au build », « Enregistrer » ou « Retirer ce divers ». Pas de brouillon gardé.

## Critères d'acceptation (tests)
- [x] 1 : retour pendant l'enregistrement, depuis le choix, la fiche, un divers et l'ajout d'une pièce.
- [x] 2 : le build effacé revient avec sa pièce et s'ouvre. Un build **supprimé par le pilote** ne revient pas.
- [x] 3 : la ligne est à jour ; un build créé au même moment n'est pas effacé.
- [x] 4 : rien tapé, ou valeur remise comme au départ, fermé sans question ; nom ou poids changé, question ; « Abandonner » garde l'ancien divers.
- [x] 5 : retour vers la liste, autre build ouvert, choix ouvert pendant l'écriture ; build ouvert par un lien.
- [x] Les deux `it.failing` de la revue du 015 sont des `it`.
- [x] Types, lint, tests et export Android + iOS.

## Réalisation (2026-12-25)
**Non vérifié sur appareil.**

- **1** : `src/ui/builds/useFermer.ts`, utilisé par le choix, les divers et l'ajout, ne ferme que si son écran est encore ouvert.
- **2** : le build vide est toujours effacé en quittant, mais gardé en mémoire (`effacerSiVide`, `src/ui/builds/liste.ts`). « Annuler » le remet tel quel, avec sa pièce, dans une seule transaction. Autre choix écarté : retirer « Annuler », qui aurait perdu la pièce.
- **3** : « Annuler » prévient la liste si elle est à l'écran. Cette relecture n'efface pas les builds vides : il peut y en avoir un tout neuf, en train de s'ouvrir.
- **4** : `app/build/[id]/divers.tsx`. Pendant un enregistrement, la croix et le retour attendent, comme dans le formulaire d'une pièce. Le glissement de retour de l'iPhone est coupé sur cet écran, comme pour ce formulaire.
- **5** : reproduit d'abord par cinq tests en échec. « Supprimer » va à la liste seulement si le build est encore ouvert, même depuis un choix ouvert entre-temps. « Dupliquer » n'ouvre la copie que si le build est l'écran affiché. La liste, déjà à l'écran, se met à jour à la fin de l'écriture.
- Tests : `tests/ui/builds-limites.test.tsx`. Contre-épreuves sur les n° 1 à 4 : 9 modifications du code, 9 détectées.

### À essayer sur le Galaxy
Retirer la seule pièce d'un build neuf, revenir aussitôt à la liste, toucher « Annuler ». Taper un nom de divers, puis faire retour.
