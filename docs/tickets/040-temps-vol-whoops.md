# 040 — Temps de vol par le tableau : whoops et essais défavorables

- Taille : S — Écran : non — US : CAL-4
- Dépend de : 003, 038, et **008 fusionné**. **À passer avant 016**, qui affiche ces temps.
- Statut : à faire

## Problème
Quand un moteur a un tableau de poussée, le temps de vol part de mesures **au banc, hélice sans conduit**. Pour un whoop, le résultat peut être nettement trop court, avec une fourchette étroite (− 25 / + 15 %), donc un chiffre faux qui paraît précis. Le repli sans tableau, lui, encadre les vols publiés (038, règle 5).

Trop court est le côté sans danger pour la batterie, mais le pilote pourrait écarter un bon build, ou ne plus croire l'appli.

### Ordres de grandeur
Calcul à la main, freestyle, 80 % de la capacité, 3,7 V ; rendement au banc pris dans la fiche 008. **Ce n'est pas le résultat du moteur de calcul**, et les moteurs ne sont pas forcément ceux de ces quads.

| Quad | Rendement supposé | Temps estimé | Vol publié |
|---|---|---|---|
| Air65, 25,0 g, 1S 300 mAh | 1,42 g/W (BETAFPV 0702 36000KV) | 1,5 min (1,1 à 1,7) | 4 à 4,5 min |
| Air75, 33,5 g, 1S 450 mAh | 2,63 g/W (BETAFPV 0802 22000KV) | 3,1 min (2,4 à 3,6) | 5,5 à 6 min |

### Même doute en 5 pouces
Revue du 006 : AF2207.5 1960KV, J40, 6S 1600 mAh, 718 g : **2,2 min** en freestyle. Les deux autres builds de cette revue reviennent à environ 230 W/kg en vol stationnaire, celui-ci à environ 540 (calcul à partir de leurs résultats ; repli : 250). À comparer au GEPRC Vapor D5 : 698 g, 6S 1100 mAh, environ 3 min en vol agressif et 4 en vol plus doux.

## Travail
1. Relever, sur les pages d'essai, le moteur, l'hélice et le poids exacts de chaque quad. Moteur non précisé : l'écrire, ne pas deviner.
2. Calculer chaque vol **avec le moteur de calcul**, par le tableau puis par le repli, dans les trois styles.
3. Mobula6 et Mobula6 HDZero : les tableaux Happymodel n'ont pas les gaz et ne sont pas au catalogue. Utiliser les rendements cités au 008, à la main, et le signaler.
4. Pour tous les moteurs du catalogue qui ont un tableau : puissance en vol stationnaire par kilo, avec un build type par classe. Repérer ceux qui s'écartent du repli, whoops et 5 pouces, sans se limiter à Axisflying.
5. Remettre les résultats au PO, qui tranche. Puis coder la règle retenue.

Vols de comparaison (Oscar Liang ; détail dans `docs/sources.md` et la fiche 038) : [Mobula6](https://oscarliang.com/mobula6), [Mobula6 HDZero](https://oscarliang.com/mobula6-hdzero), [Air65](https://oscarliang.com/betafpv-air65/), [Air75](https://oscarliang.com/betafpv-air75/) ; en 5 pouces, [Vapor D5](https://oscarliang.com/geprc-vapor-d5-o4/) et [CineFlow 5](https://oscarliang.com/iflight-cineflow-5/).

## Options
| Option | Pour | Contre |
|---|---|---|
| A. Garder | Rien à faire | Chiffre faux et trop précis si l'écart se confirme |
| B. Élargir la fourchette vers le haut | Garde les mesures du moteur | La valeur centrale reste trop basse |
| C. Repli pour les hélices de whoop | Encadre les 4 vols publiés | Deux moteurs différents donnent le même temps |
| D. Repli dès que le tableau demande beaucoup plus de puissance que le repli | Une seule règle pour whoops et 5 pouces, sans viser une marque | Seuil à choisir [P] ; saut de résultat autour du seuil |

**Avis provisoire du PO** [P] : C pour les whoops si l'écart se confirme ; pour le 5 pouces, D ou B selon le point 4. Pas de coefficient de correction calé sur quatre vols : trop peu de données. Aucune règle par marque.

**Repère de décision** [P] : l'option retenue place chaque vol publié dans la fourchette, et sa valeur centrale ne dépasse pas le vol publié de plus de 10 %. Si aucune n'y arrive, le PO choisit la plus prudente et l'écrit.

## Critères d'acceptation
- [ ] Tableau de comparaison dans cette fiche : quad, moteur, hélice, poids, vol publié, temps par le tableau, temps par le repli, source.
- [ ] Liste des moteurs du catalogue qui s'écartent, toutes marques.
- [ ] Décision du PO datée ici, reportée dans `docs/besoins.md` §7 et `docs/sources.md`.
- [ ] La règle est codée, ses seuils dans `parametres.ts` ; les vols publiés deviennent des tests.
- [ ] Le résultat dit la bonne qualité : un temps issu du repli est « très approximatif », jamais « estimation » seule.
- [ ] Si le repli s'applique alors qu'un tableau existe, le texte affiché reste vrai : `cal.temps_vol.repli` à relire par le PO.
- [ ] Poussée maximale, rapport poussée/poids et contrôles 4 et 8 ne changent pas.
- [ ] Les builds 5 pouces témoins hors moteurs concernés gardent leur temps (BlackBird V4 : 6,1 min ; XING-E Pro 2207 2450KV : 4,1 min).
- [ ] `npm run verifier` passe.

## Limites
Quatre vols de whoops et deux de 5 pouces, d'un seul testeur, style rarement précisé, batterie souvent vidée plus bas que nos 80 %. À revoir avec de vrais vols (VOL-3, V2).

## Hors périmètre
`gaz_pct` facultatif : à décider **après** ce ticket (038). Valeur du repli : fixée au 038. Correction propre à chaque quad : V2.
