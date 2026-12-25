# ADR 0008 — Rappels par notifications locales replanifiées

Date : 2026-12-18 — État : proposé

## Contexte
Rappel de stockage après X jours (D12, BAT-5) et rappel de sauvegarde (SAV-3), sans réseau ni serveur.

## Décision
- `expo-notifications` en mode local uniquement (inclus dans Expo Go, vérifié le 2026-12-18 sur la documentation Expo).
- Calcul des échéances par une fonction pure ; à chaque changement et à chaque ouverture, annulation puis replanification de nos rappels : une notification groupée par jour d'échéance, relance quotidienne, au plus 7 jours de rappels.
- Ces 7 jours se comptent **à partir du premier rappel**, et non d'aujourd'hui (précisé le 2026-12-25, tickets 010 et 035) : sinon un délai réglé à 7 jours ne laisserait presque aucune relance sans rouvrir l'appli. Le dernier rappel planifié peut donc tomber environ deux semaines après la charge.
- Horloge du téléphone déréglée (précisé le 2026-12-25, ticket 037, BUG-002) : une date de charge illisible ou à plus de 24 h dans le futur n'est pas fiable. La batterie est traitée comme échue : rappel au prochain créneau de 18 h, puis chaque jour, avec un texte sans durée. La date n'est jamais ramenée à « maintenant », ce qui repousserait le rappel à chaque ouverture. À l'écriture, une action faite maintenant est datée au moins 1 ms après la dernière action de la batterie ; aucune date passée n'est réécrite.
- Permission demandée au premier marquage « chargée ».
- Pas d'alarme exacte sur Android.

## Conséquences
- Fonctionne hors ligne et appli fermée.
- Le texte de la notification reste juste car il est recalculé à chaque changement.
- Certains Android peuvent retarder les notifications : parade = replanification à l'ouverture, essai sur le téléphone du porteur.
