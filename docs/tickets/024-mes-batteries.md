# 024 — Mes batteries : enregistrer, série, états, tri

> **Validé par le porteur le 2026-12-25** : maquette (`docs/design/maquettes-024-028.md`).

- Taille : **plus de M**, à faire en deux sous-tickets — Écran : oui — US : BAT-1, BAT-4, BAT-7 (parent P3)
- Dépend de : 009, 010, 012, 035, 037, **047** (colonne `batterie.chimie`). À passer avant 025 à 028.
- Statut : à faire

| Sous-ticket | Contenu | Taille |
|---|---|---|
| 024a | Liste, tri, ajout d'une batterie ou d'une série, type de batterie | M |
| 024b | Fiche, choix de l'état, modifier, supprimer. Dépend de 024a | M |

## But
Enregistrer dix batteries sans dix saisies, et repérer tout de suite celle qu'il ne faut plus utiliser.

Références : maquette §2, §3 et §8 ; planche, partie « Mes batteries » ; `docs/besoins.md` §6.4 et §6.6 ; `identite.md` §4 et §5.3 ; fiches 010, 035 et 037.

## Règles
- **Textes de sécurité** : ceux de `docs/besoins.md` §6.6, mot pour mot, en entier, jamais repliés.
- **Liste** : une ligne par batterie, `bat.avertissement.general` à la fin. Tri par état au départ ; le dernier tri est gardé.
- **État illisible** : la batterie est en tête de liste dans tous les tris, avec `bat.illisible.texte`. Elle n'est jamais présentée comme bonne. Sa fiche n'offre que le choix de l'état.
- **Charge** : `bat.liste.chargee_*` selon le tableau du §2 de la maquette. Une gonflée ou une retirée chargée garde la mention.
- **Ajout** : obligatoires, nombre d'éléments, capacité et numéro. De 1 à 20 batteries [P]. Une série est enregistrée en entier ou pas du tout.
- **Numéro proposé** : la suite du plus grand numéro de même début, retirées comprises. Début : celui de la dernière batterie ajoutée, « B- » s'il n'y en a pas [P]. Un doublon est signalé, jamais refusé.
- **Type de batterie** : facultatif, « Je ne sais pas » au départ (`NULL`), jamais deviné d'après le nom, la capacité ou le C. Une série a un seul type. Batteries déjà enregistrées : « Je ne sais pas », sans question ni alerte. Aucun rappel ni délai n'en dépend.
- **État** : l'appui enregistre aussitôt. « Gonflée » affiche `bat.etat.gonflee.alerte` en entier, « Retirée » affiche `bat.scan.retiree.resume`.
- **Redevenir « Bonne » ou « À surveiller »** demande confirmation depuis « Gonflée » [P], et aussi depuis « Retirée » ou un état illisible si l'historique contient « Gonflée » [P]. Le bouton principal garde l'état actuel.
- **Rien de perdu en silence** : saisie retrouvée après une fermeture ; nom déjà tapé signalé quand on passe à une série, et rendu si on revient à 1 ; en cas d'échec, l'ancien état reste affiché avec `commun.erreur_enregistrement`.
- **Supprimer** : refusé s'il y a des cycles, même annulés, ou des mesures.
- Après un changement d'état ou une suppression, appeler `replanifierRappels` (027a) s'il est fusionné ; sinon, le 027b le fait.

## Textes
§8.1 à §8.3 de la maquette, partie 024, mot pour mot ; `glossaire.batterie_gonflee` (besoins §6.6). Les sous-clés à plat de `bat.etat` ne sont pas réécrites. Textes de sécurité : aussi dans le tableau du §6.6 (voir la liste sous ce tableau), les autres dans la liste `TEXTES_D_ECRAN` de `textes-batteries.test.ts`.

## Critères d'acceptation

### 024a, vérifiés par des tests
- [ ] B-01 à B-06, et B-07 retirée : une série de 10 annonce « B-08 à B-17 » avant l'enregistrement et crée exactement ces numéros, avec 10 codes différents.
- [ ] Le compteur s'arrête à 1 et à 20.
- [ ] Panne au milieu d'une série : aucune batterie créée, la saisie reste, `commun.erreur_enregistrement`.
- [ ] Numéro déjà pris : `bat.numero.deja_pris` ou `bat.numero.deja_pris_retiree`, et l'enregistrement marche.
- [ ] S ou capacité vide, 0, « abc » ou 5,5 : `bat.ajout.entier_invalide`, rien d'enregistré. Numéro vide : `bat.ajout.numero_manquant`.
- [ ] Date d'achat : aujourd'hui acceptée, demain refusée avec `bat.ajout.achat_futur`.
- [ ] Prix 0 accepté ; prix et poids enregistrés pour une seule batterie.
- [ ] Sans toucher au type : `NULL` en base, « Je ne sais pas » à l'écran. Li-ion choisi pour une série de 6 : `li_ion` pour les 6. Un type choisi peut revenir à « Je ne sais pas ».
- [ ] Une batterie nommée « Li-ion 6S » sans type choisi reste à `NULL`.
- [ ] Nom tapé, puis nombre à 3 : `bat.ajout.nom_serie` ; retour à 1 : le nom est là.
- [ ] Appli fermée pendant la saisie : elle est retrouvée, avec `perso.brouillon`.
- [ ] Tri par état : illisible, gonflée, à surveiller, bonne, retirée ; à état égal, le plus de cycles. Par date d'achat : la plus ancienne d'abord, sans date à la fin. Le tri survit à un redémarrage.
- [ ] Batterie illisible visible dans les trois tris, comptée ni bonne ni gonflée.
- [ ] Charge du jour, d'hier, de 60 jours, de 61 jours, de demain, illisible : « Chargée aujourd'hui », « depuis 1 jour », « depuis 60 jours », puis trois fois « Chargée, date à vérifier ».
- [ ] Gonflée et chargée : le badge et la mention.
- [ ] Liste vide, erreur de lecture : écrans de la maquette.

### 024b, vérifiés par des tests
- [ ] Choisir « Gonflée » : le texte exact du §6.6 est affiché en entier, sans autre appui.
- [ ] Choisir « Retirée » : `bat.scan.retiree.resume` en entier.
- [ ] Gonflée vers « Bonne » : confirmation ; « Garder « Gonflée » » ne change rien en base.
- [ ] Gonflée, puis « Retirée », puis « Bonne » : `bat.etat.a_ete_gonflee`. Retirée jamais gonflée, puis « Bonne » : aucune question.
- [ ] État illisible, historique avec « Gonflée », puis « Bonne » : `bat.etat.a_ete_gonflee`.
- [ ] Choisir un état répare une batterie illisible ; avant, ni Modifier ni Supprimer ni autre action.
- [ ] Échec de l'enregistrement d'un état : l'ancien reste affiché, avec un message.
- [ ] Renuméroter : `bat.modifier.numero_aide`, et le code du QR ne change pas.
- [ ] Type modifiable depuis « Caractéristiques » ; connu, il est aussi en tête de fiche.
- [ ] Supprimer une gonflée sans historique : `bat.supprimer.question_gonflee`. Avec des cycles : refus et « Passer en « Retirée » ». Déjà retirée : refus seul.
- [ ] Ligne « Résistance interne » et bouton de charge absents tant que 028 et 027 ne sont pas faits.

### Les deux
- [ ] Lecteur d'écran : l'état est annoncé avec chaque batterie ; dans la fiche d'une gonflée, avant son numéro.
- [ ] Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Série de 10 au clavier numérique, bouton visible clavier ouvert.
- [ ] 320 de large et police au maximum : « Gonflée : ne plus utiliser » se lit en entier (en navigateur si le téléphone ne permet pas cette largeur).
- [ ] Appli fermée de force pendant la saisie : rien de perdu.
- [ ] Captures nuit et terrain jointes pour le porteur : liste, série, état gonflé, état illisible, type de batterie.

## Hors périmètre
« Scanner » et « +1 cycle » (026), planche (025), charge, stockage et rappels (027), résistance interne (028), batteries d'un quad (029), création depuis une pièce du catalogue, modification de plusieurs batteries à la fois.
