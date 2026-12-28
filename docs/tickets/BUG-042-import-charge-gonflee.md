# BUG-042 — Un import peut arrêter le rappel d'une gonflée encore chargée

- Taille : S — Écran : à voir (texte du bilan d'import) — US : SAV-2, BAT-5
- Dépend de : 031, BUG-040, BUG-041. Trouvé en revue du 069.
- Gravité : importante, sécurité des batteries.
- Statut : **à trancher par le porteur** (R2 de la fiche 069)

## Constat
Une batterie est gonflée et marquée chargée sur le téléphone. Le fichier importé la dit « Bonne » et non chargée. Après l'import, elle reste « Gonflée », mais la marque « chargée » vient du fichier : son rappel quotidien de 18 h s'arrête.

L'appli annonce l'état gardé et dit seulement, en général, que l'état ou la charge des batteries ont pu changer (`sauvegarde.apres.charge`). Rien ne dit que le rappel s'arrête.

Le porteur, pilote, a accepté le 2026-12-28 : **rappel jusqu'à « Retirée »** (point 13 du 068).

## Reproduire
1. Batterie « Gonflée », `chargee_depuis` rempli.
2. Importer une sauvegarde où la même batterie est « Bonne », `chargee_depuis` vide.
3. Résultat : « Gonflée », non chargée, `planifierRappels` ne rend aucun rappel.

Confirmé le 2026-12-28 en exécutant le code (test temporaire, supprimé). Le BUG-041 garde l'état « Gonflée », pas la charge.

## Proposition
Une batterie qui reste « Gonflée » parce que ce téléphone le savait garde aussi sa marque « chargée ». `chargee_depuis` est recalculé d'après l'historique à chaque cycle ou marquage : l'historique importé doit donc la dire aussi.

## Critères d'acceptation
- [ ] Gonflée et chargée ici, non chargée dans le fichier (« Bonne », « À surveiller », « Retirée » ou « Gonflée ») : gonflée, chargée, rappel de 18 h planifié.
- [ ] « +1 cycle » puis « -1 » après l'import : la marque et le rappel suivent, comme avant.
- [ ] Batterie non gonflée : rien ne change, la charge du fichier est prise.
