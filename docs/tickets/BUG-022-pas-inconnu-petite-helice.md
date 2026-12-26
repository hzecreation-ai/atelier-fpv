# BUG-022 — Hélice de moins de 2 pouces au pas inconnu : plus sévère avec des essais que sans

- Trouvé le 2026-12-26 pendant le BUG-021. Règle à préciser : BUG-007.
- Gravité : mineure. **Priorité basse.** Un « non vérifié » de trop, jamais un faux « ok ».
- Dépend de : BUG-023, à faire avant : les deux touchent le courant prudent.
- Statut : à faire

## Constat
Hélice dont le pas manque, courant du moteur pris sur la fiche :
- moteur **avec** essais : hélice impossible à comparer, donc « non vérifié » ;
- moteur **sans** essai : seules les pales comptent, donc « ok » possible.

Avoir plus de données donne un moins bon résultat. Sous 2 pouces, l'effet du pas est pourtant plafonné à × 1,25 : le pire cas se calcule.

Au catalogue, une seule hélice est concernée : Gemfan 1609-4 (1,57 pouce, 4 pales).

## Règle proposée par le PO [P]
Hélice de moins de 2 pouces, diamètre et pales connus, seul le pas manque : courant prudent avec le plafond × 1,25, au lieu de « non vérifié ». Aucun essai ne « couvre » cette hélice. Sinon, rien ne change.

## Critères
- [ ] Hélice de 1,57 pouce, 4 pales, pas inconnu, moteur avec essais : « ok » seulement si l'ESC ou la batterie supporte le courant prudent au plafond ; sinon « non vérifié » avec `non_verifie_helice`.
- [ ] Même hélice, pas connu : jamais plus sévère qu'avec le pas inconnu.
- [ ] Diamètre ou pales inconnus, hélice de 2 pouces et plus, vol 3D : inchangés.
- [ ] Nouveaux « ok » comptés avant et après, sur toutes les hélices, et montrés au PO.
- [ ] `docs/sources.md` et `docs/besoins.md` à jour.

## Où regarder
`src/domaine/calcul/courant-prudent.ts` (`dimensionsManquantes`, `facteurHelice`), `COURANT_PRUDENT` dans `parametres.ts`.
