# 037 — Marque « chargée » et horloge du téléphone déréglée

- Taille : S — Écran : non — US : BAT-3, BAT-5
- Dépend de : 010 et 035. **À passer avant 026 et 027.**
- Statut : à faire

## But
Qu'une batterie chargée ne reste jamais sans rappel parce que l'horloge du téléphone a été fausse.

## Règle (PO, 2026-12-25) [P]
La dernière action du pilote l'emporte toujours.
- **Écriture** : « Marquer chargée », « Mise en stockage » et « +1 » faits maintenant prennent la plus tardive de ces deux dates : l'heure du téléphone, ou la dernière action de cette batterie + 1 ms. La dernière action est un marquage ou un cycle non annulé. Aucune date passée n'est réécrite.
- **Rappel** : si `chargee_depuis` est illisible ou à plus de 24 h dans le futur, la batterie est traitée comme échue : rappel au prochain créneau de 18 h, puis chaque jour. Jusqu'à 24 h dans le futur, calcul normal. Ne pas ramener la date à « maintenant » à chaque ouverture : le rappel serait repoussé sans fin.
- **Correction du 010** : une date illisible ne donne plus « pas de rappel ».
- **Batterie gonflée** : même règle, avec ses textes actuels. **Retirée** : toujours aucun rappel.

## Textes à ajouter (`docs/besoins.md` §6.6 et `fr.json`)
Utilisés dès qu'une batterie du rappel n'a pas de date fiable.
- `bat.stockage.notif.une_sans_date` : « 1 batterie est notée chargée : pense à la mettre en stockage (environ 3,8 V par élément pour une lipo, sinon la valeur indiquée par le fabricant). »
- `bat.stockage.notif.plusieurs_sans_date` : « {n} batteries sont notées chargées : pense à les mettre en stockage (environ 3,8 V par élément pour une lipo, sinon la valeur indiquée par le fabricant). »

## Critères d'acceptation
- [ ] Charge en 2027, puis horloge corrigée : rappel au prochain créneau de 18 h.
- [ ] Puis mise en stockage : marque vide.
- [ ] Ou « +1 » : marque vide ; puis « -1 » : marque remise.
- [ ] Stockage daté de 2027, puis charge aujourd'hui : chargée et rappelée.
- [ ] Horloge en retard, puis charge : chargée.
- [ ] Appli ouverte chaque jour : le rappel n'est pas repoussé.
- [ ] Aucun changement de la migration 001.
