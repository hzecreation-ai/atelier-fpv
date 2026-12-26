# BUG-015 — Composer un build : cinq défauts mineurs

- Trouvés le 2026-12-25 pendant la revue + QA du 015 ; le n° 5 pendant la correction.
- Gravité : mineur. Aucune pièce perdue, sauf le n° 2 : une pièce que « Annuler » proposait encore de remettre.
- Statut : **terminé** (2026-12-26), revue + QA verte, captures validées par le porteur — **Non vérifié sur appareil**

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

## Revue + QA (2026-12-26)

**Verdict : vert**, pour 588b8f7 réuni avec develop (9e1580b). Les cinq défauts sont corrigés, aucun défaut bloquant ni important. **Non vérifié sur appareil.**

Types, lint sans cache et export Android + iOS verts. Suite complète en trois parts : 113 suites, 4 990 tests réussis, dont 12 ajoutés (`tests/ui/builds-annuler-revue.test.tsx`). Un 13e a été ajouté ensuite, réussi avec son fichier.

**Vérifié**
- « Annuler » après l'effacement d'un build neuf : il revient avec sa pièce ou son divers, même identifiant ; deux appuis n'en font qu'un.
- Build supprimé par le pilote : jamais de retour, même déjà revenu une fois, vidé juste avant, ou supprimé avec un retour aussitôt.
- La mise à jour de la liste après « Annuler » laisse un build neuf créé au même moment.
- Retour ou double retour pendant un choix, un retrait, un divers, un ajout, une suppression ou une copie : jamais un écran de trop fermé, l'écran ouvert entre-temps reste. Divers : la croix et le retour attendent la fin de l'écriture.
- Échec d'une écriture : l'écran répond de nouveau. Divers enregistré mais build illisible juste après : le formulaire se ferme quand même, pas de risque de l'ajouter deux fois.
- Divers : question seulement si le nom ou le poids diffère du départ. « 6 » retapé « 6,0 » la pose aussi : le texte compte, comme le dit la règle.

| N° | Classe | Remarque |
|---|---|---|
| 1 | mineur | Retour pendant un choix dont l'écriture échoue : l'ancienne pièce reste, mais aucun message ne le dit, son écran étant fermé. Déjà le cas avant ce ticket. Rare. |
| 2 | mineur | « Annuler » touché dans la seconde qui suit la suppression du build par le pilote : message « Enregistrement impossible ». Le build ne revient pas, c'est voulu ; seul le message est maladroit. |

**Contre-épreuves** (12, code restauré) : 10 détectées d'emblée. Une onzième a montré un manque : garder en mémoire un build qui n'a pas été effacé le ferait revenir après une suppression par le pilote. Le code est juste, le 13e test le prouve maintenant. La dernière (ne pas vérifier que le build existe avant de le remettre) ne change rien : c'est une sécurité de plus.

**Non vérifié** : les gestes réels sur le Galaxy (voir « À essayer sur le Galaxy ») et le glissement de retour de l'iPhone, coupé sur les divers. Les tests simulent le retour, pas le geste.
