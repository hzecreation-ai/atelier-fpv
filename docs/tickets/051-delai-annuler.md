# 051 — Un double appui n'annule plus ce qui vient d'être fait

- Taille : S — Écran : non (aucun écran nouveau) — US : socle, QUAD-3.
- Dépend de : 026. **À faire avant le 022.** Si le 022 part avant, il demande le délai lui-même.
- Statut : à faire. Demandé par le PO le 2026-12-26 (026, point B).

## But
Un double appui rapide ne doit pas défaire sans le dire ce que le pilote vient de faire, quand « Annuler » s'ouvre sous son doigt.

## Règle
Dans toute l'appli, « Annuler » du bandeau est ignoré pendant la première seconde [P]. C'est le comportement **par défaut**, pour qu'un nouvel écran ne puisse pas l'oublier. Le réglage propre au 026 (`delaiAnnuler`) disparaît.

| Geste | « Annuler » sous le doigt ? | Si le double appui annule |
|---|---|---|
| « +1 cycle » | Oui, vu à 320 en police × 2 | Compteur faux : traité dans le 026 |
| « -1 » | Non, pas d'« Annuler » | Sans objet |
| Changement d'état d'une batterie | Non : pas de bandeau, une question quand il faut confirmer | Sans objet |
| Pièce retirée d'un build, divers compris | Possible, selon la hauteur du bouton | La pièce revient, sans message |
| Pièce remplacée dans un build | Possible, si la ligne touchée est en bas à droite | L'ancienne pièce revient, sans message |
| Pièce du pilote retirée du catalogue | Possible, bouton sur toute la largeur | La pièce revient, sans message |
| Remplacer ou retirer sur un quad (022) | Possible | La pièce **et la ligne d'historique** sont défaites, sans message |
| Photo du quad retirée (maquette 020-022-029) | Possible | La photo revient, sans message |

« Possible » vient de la lecture du code et des maquettes, pas d'un essai.

## Critères d'acceptation
- [ ] Pour chaque geste du tableau qui a un « Annuler » : appui avant 1 s ignoré, bandeau toujours là, rien n'est défait ; appui après 1 s : tout revient comme avant.
- [ ] La durée du bandeau reste de 6 s et son aspect ne change pas.
- [ ] Les tests existants avancent l'horloge d'une seconde avant « Annuler », par un outil commun. Aucun n'est supprimé, et le délai n'est pas désactivé pour les tests.
- [ ] Sur le Galaxy S25 Ultra : double appui rapide sur « Retirer » dans un build, la pièce reste retirée.

## Pour le développeur
Essayé pendant le 026 : le délai par défaut fait échouer une vingtaine de tests d'autres écrans, d'où l'outil commun. `renderRouter` fige l'heure : l'avancer avec `jest.setSystemTime`.
