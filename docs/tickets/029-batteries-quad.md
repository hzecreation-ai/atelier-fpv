# 029 — Batteries d'un quad

> **Validé par le porteur le 2026-12-25** : maquette. Cases à cocher de la même couleur que dans « Mes batteries » (bleues), la planche les montre blanches.

- Taille : S — Écran : oui — US : QUAD-4 (parent P3)
- Dépend de : 020, 024, 004. De préférence après 022 (l'alerte suit un moteur remplacé).
- Statut : à faire

## But
Savoir quelles batteries vont avec ce quad, sans cacher un danger ni promettre qu'elles conviennent.

Références : `docs/design/maquettes-020-022-029.md` §2, §6, §7 et §9 ; `docs/besoins.md` §6.6.

## Dans ce ticket
1. Section « Mes batteries pour ce quad » dans la fiche, et page complète au-delà de 6.
2. « Choisir les batteries » : cases à cocher.
3. Contrôle du nombre d'éléments pour chaque batterie associée.

## Règles
- **Associer n'est jamais bloqué**, sauf une batterie gonflée, retirée ou à l'état illisible : elle n'est pas proposée (BAT-4).
- **Déjà associée, puis gonflée ou retirée** : elle reste visible, avec son badge. Les gonflées sont en tête.
- **Contrôle 5 seulement** : ESC, FC, VTX et moteurs montés, avec cette batterie, seule. Niveaux et textes `cal.elements.*` du moteur de calcul, visibles sans dépliage. `quad.batteries.controle` dit que rien d'autre n'est contrôlé.
- **Jamais de vert ni de « compatible »** pour ce contrôle, même sans alerte. Le vert ne dit que l'état de la batterie. Donnée absente : « Non vérifié », en gris.
- **Autre S que la batterie prévue, mais accepté** : `quad.batteries.autre_s`, sans couleur.
- **Remarque LiHV** : comme dans un build (041-14b), si le type est LiHV ou inconnu. Son texte commence par « Si ta batterie est une LiHV » : rien n'est affirmé. Jamais pour une lipo ou une Li-ion.
- **Les alertes suivent la fiche** : elles sont recalculées à chaque affichage, jamais enregistrées.
- Une batterie peut aller avec plusieurs quads. La dissocier ne touche ni la batterie ni ses cycles.

## Textes
Ceux du §7 de la maquette, mot pour mot. États et badges : composant du 024, sans variante.

## Critères d'acceptation

### Vérifiés par des tests
- [ ] Batterie 6S et moteurs limités à 4S : « Bloquant probable » et la raison, sans appui. L'association est enregistrée.
- [ ] Batterie sous le minimum de l'ESC : même niveau et même texte que dans un build.
- [ ] Tout convient : aucune alerte, aucun vert ni mot « compatible » ou « OK » pour le contrôle ; `quad.batteries.controle` présent.
- [ ] Plage de l'ESC inconnue, ou aucun ESC sur la fiche : « Non vérifié ».
- [ ] Batterie 4S acceptée, batterie prévue 6S : `quad.batteries.autre_s`.
- [ ] Batterie associée devenue gonflée : visible, en tête, absente du choix, `bat.liste.masquees.info` affiché.
- [ ] État illisible : `quad.batteries.etat_inconnu`, non proposée.
- [ ] 40 batteries : 5 affichées et « Toutes les batteries (40) » ; une gonflée ou un mauvais S n'est jamais caché derrière ce lien.
- [ ] Moteurs remplacés (022) : l'alerte change sans rouvrir l'appli.
- [ ] Aucune batterie enregistrée : « Aller aux batteries ». Sans batterie prévue : une seule liste.
- [ ] Même batterie sur deux quads : la retirer de l'un ne change pas l'autre.
- [ ] Cases lues « cochée » ou « non cochée ». Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Associer trois batteries, en marquer une gonflée, revenir à la fiche.
- [ ] Alerte lisible en plein soleil, en mode terrain, et police au maximum.
- [ ] Captures nuit et terrain pour le porteur : liste avec une alerte, liste sans alerte, choix.

## Hors périmètre
Contrôles du KV et de la décharge pour une vraie batterie, temps de vol par batterie, batteries en série ou en parallèle, choix du quad depuis la fiche batterie.
