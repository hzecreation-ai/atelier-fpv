# 051 — Un double appui n'annule plus ce qui vient d'être fait

- Taille : S — Écran : non (aucun écran nouveau) — US : socle, QUAD-3.
- Dépend de : 026. **À faire avant le 022.** Si le 022 part avant, il demande le délai lui-même.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusion acceptée par le porteur — **Résultat de l'essai sur Galaxy S25 non précisé** : critères d'appareil encore ouverts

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
- [x] Pour chaque geste du tableau qui a un « Annuler » : appui avant 1 s ignoré, bandeau toujours là, rien n'est défait ; appui après 1 s : tout revient comme avant.
- [x] La durée du bandeau reste de 6 s et son aspect ne change pas.
- [x] Les tests existants avancent l'horloge d'une seconde avant « Annuler », par un outil commun. Aucun n'est supprimé, et le délai n'est pas désactivé pour les tests.
- [ ] Sur le Galaxy S25 Ultra : double appui rapide sur « Retirer » dans un build, la pièce reste retirée.

## Pour le développeur
Essayé pendant le 026 : le délai par défaut fait échouer une vingtaine de tests d'autres écrans, d'où l'outil commun. `renderRouter` fige l'heure : l'avancer avec `jest.setSystemTime`.

## Réalisation (2026-12-26)
**Non vérifié sur appareil.**

- `src/ui/Confirmation.tsx` : le délai vaut pour toute confirmation. L'option `delaiAnnuler` est supprimée, `useCycles.ts` ne la passe plus. Un appui trop tôt n'a aucun effet : la confirmation reste, l'appui suivant répond.
- Tests : l'outil commun `passerDelaiAnnuler` (`tests/ui/lancer-appli.tsx`) avance l'heure d'une seconde ; 23 appuis adaptés dans 6 fichiers, aucun test supprimé. Le test de la QA qui vérifiait un retrait annulé « immédiatement » dans la validation vérifie maintenant le délai.
- Ajouté : `tests/ui/delai-annuler.test.tsx`, un cas par geste existant du tableau. « Cycle noté » est déjà dans `quads-cycles-revue.test.tsx`.
- Critère du double appui reporté dans le 022. La photo du quad (021) aura le délai sans rien demander.
- Contre-épreuve : délai retiré, confirmation fermée par l'appui trop tôt, délai trop long, heure reculée : un test échoue à chaque fois.

## Revue + QA (2026-12-26, avec BUG-025, sur 9657054)
**Verdict : vert.** Rien de bloquant ni d'important. **Non vérifié sur appareil** : le double appui sur « Retirer » reste à essayer sur le Galaxy.

- **Test de la validation renommé** : accord avec la fiche, pas un affaiblissement. L'ancien vérifiait « immédiat », ce que ce ticket change. Le nouveau vérifie 999 ms, puis 1 000 ms, et échoue si le délai est retiré.
- **Les 23 `passerDelaiAnnuler`** : relus un par un, ils ne cachent rien. Chacun précède seulement un « Annuler », une fois la confirmation affichée ; aucune vérification n'est retirée. Les minuteries n'avancent pas.
- **Essayé** : appui à 999 ms puis 1 000 ms ; trop tôt, puis juste après ; deux messages qui se suivent (le second repart pour une seconde et n'annule que le sien), y compris dans la même milliseconde ; lecteur d'écran.
- **Heure changée pendant la première seconde** : si elle avance, « Annuler » peut répondre plus tôt. Si elle recule de moins d'une seconde, l'attente atteint 2 s au plus. Sans gravité.

### Mineur
- Deux appuis reçus avant que l'écran se redessine lancent deux fois l'annulation. Vu seulement en forçant le cas dans un test ; déjà vrai avant ce ticket, et sans effet dans un build, où remettre deux fois donne le même résultat. À prévoir dans le 022, qui touche aussi l'historique.

### Vérifications
- Suite complète en trois parts : 188 suites, 7 715 tests verts. Types, lint, expo-doctor 20/20, export Android + iOS verts.
- Contre-épreuves, toutes annulées : sans délai, heure reculée non gérée, délai non relancé au second message, hauteur du bouton non rendue au retour, hauteur gardée derrière. Un test échoue à chaque fois.
- Critère en double retiré du 022.

Test ajouté : `tests/ui/confirmation-revue.test.tsx` (15, avec BUG-025).
