# ADR 0006 — Fichier de sauvegarde JSON versionné, import par remplacement

Date : 2026-12-18 — État : proposé

## Contexte
Sans compte (D4), le fichier d'export est la seule protection contre la perte de données (SAV-1, SAV-2). Il doit rester lisible par les versions futures.

## Décision
- Un seul fichier JSON `*.atelierfpv.json` avec `format: "atelier-fpv-sauvegarde"`, `versionFormat` (1 au départ, 2 depuis le ticket 047), versions de l'appli et du catalogue, date, toutes les tables du pilote, les photos réduites en base64, et `manques` : la liste de ce qui n'a pas pu y entrer (vide si tout y est).
- Nom : `atelier-fpv-AAAA-MM-JJ-HHMM.atelierfpv.json`, à l'heure du téléphone.
- Import : lecture et tri complets avant écriture, migration des anciennes versions de format par fonctions pures, refus des versions plus récentes, confirmation, remplacement en une seule transaction.
- Import partiel (PO, 2026-12-25) : un fichier illisible dans son ensemble est refusé ; si seules quelques données sont abîmées, le reste est importable. L'appli montre ce qui manquera avant la confirmation et ne devine rien. Une batterie dont l'état est inconnu est écartée.
- Pas de fusion dans le MVP.
- **Pas d'empreinte du contenu** (2026-12-25, remarque M2 de la revue du 011). Elle signalerait une valeur changée mais plausible, ou une ligne effacée. Mais un fichier coupé est déjà refusé, une valeur abîmée ou un lien cassé déjà notés ; il reste surtout la retouche volontaire. L'appli pourrait seulement dire « ce fichier a changé », sans dire où, à un pilote qui n'a souvent que lui. L'ajouter plus tard coûte une version 2 du format et une conversion simple : à revoir si un vrai fichier abîmé passe inaperçu, ou lors d'une version 2 faite pour une autre raison.
- Une correction (ADR 0012) est contrôlée sans les règles entre champs : simple assouplissement, toujours en version 1.
- **Version 2** (2026-12-25, ticket 047) : `poussee_saisie_pour` sur les builds, `poids_pese_le` sur les quads, `chimie` sur les batteries. Un fichier de version 1 est converti avec ces trois champs à `null`, sans manque. Une valeur inconnue est vidée et notée, la ligne est gardée. L'empreinte du contenu n'a pas été ajoutée à cette occasion : les raisons ci-dessus restent valables.

## Conséquences
- Les identifiants (donc les QR codes collés) survivent à un changement de téléphone.
- Toute modification du schéma de base doit s'accompagner d'une réflexion sur le format (nouvelle version + migration si nécessaire).
- Fichier non chiffré : à signaler à l'écran.
