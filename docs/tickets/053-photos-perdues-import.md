# 053 — Nommer les photos perdues avant un import

- Taille : S — Écran : oui (une ligne de plus dans une liste existante) — US : sauvegarde.
- Dépend de : 021, 031d.
- Statut : à faire. **Priorité basse.** Demandé par le PO le 2026-12-26 (021, « Suite »).

## But
Avant un import, dire de quels quads la photo sera perdue. Aujourd'hui, une photo ajoutée ou remplacée depuis la sauvegarde est annoncée par « D'autres changements faits sur ce téléphone » : vrai, mais vague. « Sauvegarder d'abord ce téléphone » protège déjà.

## Règle
- Une photo présente sur le téléphone et absente du fichier, ou remplacée depuis, est nommée : « La photo de {noms} ».
- Le quad entier est perdu : seule la ligne du quad s'affiche, elle parle déjà de sa photo.
- « D'autres changements… » ne s'affiche plus pour ces photos seules.

## À fixer par le PO avant de commencer
Clé et texte exacts, pluriel compris, et place de la ligne dans la liste.

## Critères d'acceptation
- [ ] Photo ajoutée depuis la sauvegarde : son quad est nommé, sans « D'autres changements… ».
- [ ] Photo remplacée depuis la sauvegarde : même résultat.
- [ ] Quad absent du fichier, avec photo : une seule ligne, celle du quad.
- [ ] Plusieurs quads : noms regroupés comme pour les autres pertes.
- [ ] Même photo des deux côtés : rien.

## Hors périmètre
Import sur un téléphone plein : les anciennes photos partent et celles du fichier peuvent manquer. Accepté tel quel le 2026-12-26 (revue du 021, remarque 3) : c'est dit à l'écran, et le fichier permet de recommencer.

## Où regarder
`src/sauvegarde/comparaison.ts`, écran d'import (031d).
