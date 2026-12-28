# ADR 0008 — Rappels par notifications locales replanifiées

Date : 2026-12-18 — État : proposé

## Contexte
Rappel de stockage après X jours (D12, BAT-5) et rappel de sauvegarde (SAV-3), sans réseau ni serveur.

## Décision
- `expo-notifications` en mode local uniquement (inclus dans Expo Go, vérifié le 2026-12-18 sur la documentation Expo).
- Calcul des échéances par une fonction pure ; à chaque changement et à chaque ouverture, replanification de nos rappels : une notification groupée par jour d'échéance, relance quotidienne, au plus 7 jours de rappels.
- **Gonflée encore chargée** (précisé le 2026-12-28, BUG-040 ; le porteur, pilote, a validé le rappel jusqu'à « Retirée », l'heure et le début sont un choix du projet) : à part du stockage, une seule notification **répétée chaque jour à 18 h**, sans fin et sans attendre le délai, pour toutes les gonflées. Déclencheur quotidien d'`expo-notifications`, identifiant fixe `rappel-batterie:gonflee:quotidien`. Il remplace les 7 rappels datés, qui s'arrêtaient si l'appli n'était pas rouverte. Lu dans la version 58.1.12, sans essai sur appareil : Android le replanifie à l'heure locale après chaque envoi et le remet après un redémarrage ; l'iPhone le répète lui-même. Écarté : une longue liste datée, qui finit toujours par s'arrêter. Les anciens rappels datés sont annulés une fois le quotidien accepté.
- Un rappel encore juste n'est **jamais annulé avant d'être recréé** (précisé le 2026-12-25, ticket 027a) : l'identifiant contient le type et le moment (sauf celui des gonflées, fixe), seuls les rappels devenus inutiles sont annulés, puis les autres sont replanifiés par-dessus, le téléphone remplaçant celui de même identifiant. Fermer l'appli en plein travail ne fait donc perdre aucun rappel déjà juste.
- Autorisation ou canal Android coupé (PO, 2026-12-25, ticket 027a) : les rappels restent planifiés et tenus à jour de la même façon, le téléphone ne les affiche pas. Rétablis sans rouvrir l'appli, ils arrivent.
- Un rappel de stockage qui compte une batterie devenue gonflée ou retirée est corrigé avant la lecture de la base, ou annulé si la mise à jour échoue (précisé le 2026-12-26, ticket 052) : perdre un rappel est moins grave que conseiller de remettre une gonflée sur le chargeur.
- Une base ou un téléphone qui ne répond pas est abandonné après 30 s, pour ne pas bloquer les replanifications suivantes (ticket 027a).
- Les 7 jours du rappel de stockage se comptent **à partir du premier rappel**, et non d'aujourd'hui (précisé le 2026-12-25, tickets 010 et 035) : sinon un délai réglé à 7 jours ne laisserait presque aucune relance sans rouvrir l'appli. Le dernier rappel planifié peut donc tomber environ deux semaines après la charge.
- Horloge du téléphone déréglée (précisé le 2026-12-25, ticket 037, BUG-002) : une date de charge illisible ou à plus de 24 h dans le futur n'est pas fiable. La batterie est traitée comme échue : rappel au prochain créneau de 18 h, puis chaque jour, avec un texte sans durée. La date n'est jamais ramenée à « maintenant », ce qui repousserait le rappel à chaque ouverture. À l'écriture, une action faite maintenant est datée au moins 1 ms après la dernière action de la batterie ; aucune date passée n'est réécrite.
- Permission demandée au premier marquage « chargée ».
- Rappel de sauvegarde (précisé le 2026-12-26, ticket 032) : planifié à part, avec son préfixe et son canal Android, sans toucher à ceux des batteries ; 12 d'avance, soit 20 notifications en attente au plus avec les batteries (7 de stockage, 1 pour les gonflées ; 26 avant le BUG-040).
- Pas d'alarme exacte sur Android.

## Conséquences
- Fonctionne hors ligne et appli fermée.
- Le texte de la notification reste juste car il est recalculé à chaque changement.
- Changement de fuseau sans rouvrir l'appli : sur Android, le rappel quotidien sonne encore une fois à l'ancienne heure, puis suit la nouvelle ; les rappels datés gardent leur instant jusqu'à l'ouverture.
- Certains Android peuvent retarder les notifications : parade = replanification à l'ouverture, essai sur le téléphone du porteur.
