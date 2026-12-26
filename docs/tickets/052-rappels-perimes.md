# 052 — Un ancien rappel ne parle plus d'une batterie écartée

- Taille : S — Écran : non — US : BAT-5 (parent P3)
- Dépend de : 027b. **À terminer avant toute version diffusée aux pilotes.** Ne bloque ni le 027b ni le 027c.
- Statut : à faire. Demandé par le PO le 2026-12-26.

## But
Quand la mise à jour des rappels échoue, un ancien rappel de stockage ne doit plus compter une batterie devenue « Gonflée » ou « Retirée » : la mettre en stockage passe par le chargeur.

## Constat
Si la base, le délai ou l'autorisation ne se lit pas, tous les rappels en place sont gardés. L'ancien peut sonner une fois par jour, 7 fois au plus, tant que l'appli n'est pas rouverte. Le 027b avertit dans la page et dans la liste, mais le rappel sonne quand même.

## Règles
1. **Contenu** : chaque rappel planifié garde la liste des identifiants des batteries qu'il compte, invisible pour le pilote. Ni numéro ni nom.
2. **Échec avant la fin, batterie écartée** : pour chaque rappel de stockage en place qui la compte :
   - il reste d'autres batteries : le remplacer, au même moment, par `bat.stockage.notif.une_sans_date` ou `.plusieurs_sans_date`, avec le nombre qui reste [P] ;
   - il n'en reste aucune, ou le téléphone refuse le remplacement : l'annuler [P].
3. **Rappel sans liste** (planifié avant ce ticket) : l'annuler dans ce cas.
4. Les rappels qui ne comptent pas la batterie, et ceux des gonflées, ne changent pas.
5. **Autorisation illisible, base lue** : la mise à jour se fait en entier, annulations comprises. L'autorisation reste « non vérifiée » à l'écran.
6. **L'avertissement du 027b ne change pas** : il reste tant que la dernière mise à jour a échoué. Dans le cas de la règle 5, si tout le reste a réussi, il n'y a pas d'échec à dire.
7. La mise à jour réussie suivante remet les textes et les durées exacts.

## Textes
Aucun nouveau. Si le porteur accepte d'ajouter « si elle n'est pas gonflée » aux rappels de stockage, les textes « sans date » en profitent.

## Critères d'acceptation

### Vérifiés par des tests
- [ ] B-03 et B-07 chargées dans le même rappel, B-03 passe « Gonflée », base illisible ensuite : tous les rappels de stockage en place comptent 1 batterie, sans durée, aux mêmes moments. Même chose pour « Retirée ».
- [ ] B-03 seule dans le rappel : plus aucun rappel de stockage.
- [ ] Remplacement refusé : le rappel est annulé. Annulation refusée aussi : l'avertissement du 027b est affiché.
- [ ] Le téléphone ne rend pas la liste des rappels : rien n'est modifié, l'avertissement est affiché.
- [ ] Rappel sans liste d'identifiants : annulé dans ce cas, gardé sinon.
- [ ] Deux batteries écartées de suite, base toujours illisible : aucune des deux n'est comptée.
- [ ] Délai illisible en base au moment de la mise à jour (panne de lecture) : mêmes résultats.
- [ ] Autorisation illisible, base lue : rappels périmés annulés, nouveaux planifiés, aucun avertissement d'échec.
- [ ] Mise à jour réussie ensuite : rappels identiques à ceux d'une planification normale, sans doublon.
- [ ] Échec sans batterie écartée : les rappels en place sont gardés, comme avant.
- [ ] `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra
- [ ] Deux batteries chargées, une passée « Gonflée » : la notification suivante n'en compte qu'une, et la gonflée a son propre rappel.
- [ ] Les pannes ne se provoquent pas sur l'appareil : écrire « Non vérifié sur appareil » pour elles.

## À vérifier par l'architecte
- Que la bibliothèque rende bien les identifiants gardés dans une notification planifiée, sur Android et iPhone, appli relancée.
- Que l'appli connaisse la batterie écartée sans relire la base.

## Hors périmètre
Règles et heures des rappels (010, 037), planifier le rappel d'une gonflée sans avoir lu la base, écran ouvert par la notification (027c).
