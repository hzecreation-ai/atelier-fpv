# 027a — Planifier les rappels sur le téléphone

- Taille : S — Écran : non — US : BAT-5
- Dépend de : 010, 035, 037. **À passer avant 027 (écran) et 032.**
- Branche : `feature/027a-planification-rappels`
- Statut : **terminé** (2026-12-25), revue + QA verte — **Non vérifié sur appareil**

## But
Que le téléphone prévienne le pilote quand une batterie reste chargée, même hors ligne et appli fermée. Partie sans écran du 027 : demande d'autorisation, boutons et réglage restent dans le 027.

## Règles
1. Quoi planifier, quand et avec quel texte : `planifierRappels` (domaine) et `fr.json`, rien n'est réécrit ici.
2. À chaque ouverture et après chaque changement : lire les batteries et le réglage, annuler nos rappels devenus inutiles, replanifier les autres par-dessus. Un rappel encore juste n'est jamais annulé. Les autres notifications de l'appli ne sont jamais touchées.
3. L'autorisation est lue, **jamais demandée**. Sans elle, les rappels restent planifiés et tenus à jour ; le téléphone ne les affiche pas. L'appelant reçoit `autorise: false`. (PO, 2026-12-25)
4. Deux replanifications en même temps ne doublent ni ne perdent aucun rappel.
5. Une batterie à l'état illisible n'a pas de rappel : elle est rendue à l'appelant.
6. Au démarrage, rien n'est affiché, même en cas d'échec.
7. Canal Android « Rappels batteries » (`bat.rappel.canal`, PO, 2026-12-25), un seul pour le stockage et les gonflées, créé avant toute planification. Coupé seul par le pilote, il compte comme « non autorisé » (règle du 027).
8. Notifications locales seulement, compatibles Expo Go (ADR 0002 et 0008).

## Critères d'acceptation
- [x] Batterie chargée : 7 rappels à partir de l'échéance, textes de `fr.json` ; gonflée à part.
- [x] Mise en stockage : ses rappels disparaissent, les autres notifications restent.
- [x] Réglage absent ou invalide : 2 jours.
- [x] Ouvertures répétées : ni doublon, ni rappel repoussé.
- [x] Heure du téléphone corrigée : rappels redatés à l'ouverture suivante.
- [x] Autorisation ou canal coupé : `autorise: false`, aucune erreur, rappels en place gardés s'ils sont justes.
- [x] Batterie mise en stockage pendant la coupure : ses rappels disparaissent.
- [x] Planification refusée faute d'autorisation : aucune erreur rendue.
- [x] Canal nommé par le PO, créé même sans autorisation.
- [x] Appels simultanés, et changement pendant une replanification : état final juste.
- [x] État illisible rendu dans `illisibles`.
- [x] Base illisible, ou création du canal refusée : les rappels en place sont gardés.
- [x] Appli fermée en plein travail : aucun rappel encore juste n'est perdu.
- [x] Base ou téléphone sans réponse : abandon après 30 s, la replanification suivante fonctionne.
- [ ] Essai sur le Galaxy S25 (liste plus bas).

## Réalisation (2026-12-25)

### Fichiers
- `src/rappels/planificateur.ts` : interface du téléphone. `planificateurExpo.ts` : adaptateur expo-notifications.
- `src/rappels/replanification.ts` : la logique, testée avec un faux planificateur.
- `src/rappels/index.ts` : `replanifierRappels()` pour les écrans, `suivreOuvertures()` pour le démarrage.
- `app/_layout.tsx` : un import et un `useEffect`.
- `package.json` et son verrou : `expo-notifications` ~58.1.12.
- Tests : `tests/rappels/`.

### Compatibilité avec Expo Go
- Documentation du SDK 58 : « Local notifications (in-app notifications) remain available in Expo Go » ; seul le « push » manque sur Android.
- Code de la version 58.1.12 : sur Android dans Expo Go, l'import écrit **deux avertissements** (`console.warn`) et ne lève rien. Seules les fonctions « push » lèvent une erreur ; l'appli n'en appelle aucune.
- `tests/rappels/expo-go.test.ts` charge la vraie bibliothèque en simulant Expo Go sur Android.
- Conséquence : un bandeau jaune de développement peut s'afficher au lancement dans Expo Go. Il se ferme, et n'existe pas dans une version diffusée.
- Pas d'alarme exacte demandée : Android peut retarder un rappel de quelques minutes (ADR 0008).

### Choix
- **« Ouverture »** comprend le retour au premier plan : Android garde l'appli en mémoire des jours entiers.
- **Appels simultanés** : une replanification à la fois. Un appel fait pendant qu'une autre tourne en attend une nouvelle, qui relit la base ; les suivants la partagent.
- **Identifiant** : type et moment du rappel. Android et iPhone remplacent la notification de même identifiant.
- **Ordre** : les rappels inutiles partent d'abord. Une batterie devenue gonflée ne garde donc pas de rappel de stockage si l'appli est fermée entre-temps.
- **Sans réponse après 30 s** : tout s'arrête et l'appelant reçoit `ErreurSansReponse`. Une lecture tardive est ignorée. Une écriture tardive, qui pourrait défaire la replanification suivante, en relance une.
- **Création du canal refusée** : erreur rendue et rappels en place gardés. Rien de nouveau n'est planifié : sans le canal, on ne sait pas dire au pilote s'il est coupé.
- **Échec d'une opération** : les autres continuent, puis la première erreur est rendue à l'appelant.
- **Sans autorisation**, un refus de planifier n'est pas une erreur ; un refus d'annuler en reste une, car un rappel périmé est encore là.
- **Importance du canal : haute**, celle du canal de secours utilisé jusque-là (bandeau et son). Une fois le canal créé, seul le pilote peut la changer.
- `app.json` inchangé : le module de configuration ne sert qu'à un build hors Expo Go.

### Comment tester
`npx jest tests/rappels`, puis `npm run verifier`.

### Pour le 027 et les autres écrans
- Appeler `replanifierRappels()` après « chargée », « stockage », « +1 », « -1 », changement d'état, suppression, réglage, import, et juste après l'autorisation accordée. **Après** `enTransaction`, jamais dedans.
- Aucun bouton ne doit attendre la fin de `replanifierRappels()` : elle peut durer 30 s ou plus si le téléphone ne répond pas.
- Afficher `illisibles`, et prévenir le pilote si `autorise` vaut `false`.
- **Demande d'autorisation (Android 13 et plus)** : elle ne s'affiche que si un canal existe. Il est créé dès l'ouverture de l'appli ; appeler quand même `replanifierRappels()` avant de la demander, au cas où l'ouverture aurait échoué.
- `autorise: false` ne dit pas si c'est l'appli ou le canal qui est coupé : dans le second cas, redemander l'autorisation ne sert à rien, il faut « Ouvrir les réglages ».

### Limite connue
- Heure du téléphone corrigée sans rouvrir l'appli : les rappels gardent leur mauvaise date jusqu'à la prochaine ouverture (037).
- Rappel en retard : si Android tarde à l'afficher et que l'appli est ouverte entre-temps, il est annulé et le suivant arrive le lendemain (M1, accepté par le PO). À revoir si l'essai montre un retard habituel de plus de 15 minutes [P].
- Appli tuée pendant un vrai changement (fuseau, délai, état) : les rappels périmés partent avant l'arrivée des nouveaux, il peut donc en manquer jusqu'à la prochaine ouverture. Ceux communs aux deux plannings restent. Accepté : voir « Contrôle des corrections ».

### Pour la livraison
Build hors Expo Go : régler le module de configuration (icône Android ; `enableRemoteNotifications: false` pour ne pas demander le « push » sur iPhone).

## Non vérifié sur appareil
Tant que le 027 n'existe pas, l'appli n'a ni bouton « chargée » ni demande d'autorisation.

**Dès maintenant, sur le Galaxy S25 (Expo Go)**
1. Lancer l'appli : elle s'ouvre sans écran rouge et sans demande d'autorisation. Noter si un bandeau jaune apparaît, et s'il se ferme.
2. Passer sur une autre appli, revenir, cinq fois de suite : aucun message, aucune lenteur.
3. Mode avion, fermer et relancer : même résultat.

**Avec le 027**
4. Marquer une batterie chargée, avancer la date du téléphone de 2 jours, à 17 h 55, **sans rouvrir l'appli** : un seul rappel vers 18 h, texte exact. Noter le retard.
5. Même essai appli fermée (retirée des applis récentes), en mode avion, puis après un redémarrage du téléphone.
6. Même essai avec l'appli ouverte à l'écran à 18 h : le rappel s'affiche.
7. Mettre la batterie en stockage : plus aucun rappel le lendemain.
8. Refuser les notifications dans Android : pas d'erreur. Les autoriser **sans rouvrir l'appli** avant 18 h : le rappel arrive. Pendant la coupure, rien ne s'affiche.
9. Remettre l'heure automatique et rouvrir l'appli : les rappels suivent la bonne date.
10. Réglages du téléphone, notifications de l'appli : le canal s'appelle « Rappels batteries ». Le couper seul, revenir dans l'appli : « Rappels coupés » apparaît, aucun rappel n'arrive. Le rétablir **sans rouvrir l'appli** avant 18 h : le rappel arrive. Si le téléphone perd quand même ces rappels, l'écrire dans « Limite connue ». À essayer sur une version installable si Expo Go ne le permet pas.
11. Laisser le téléphone en veille une nuit et un jour, économie d'énergie active : le rappel de 18 h arrive.
12. Ouvrir l'appli et la fermer aussitôt, dix fois : le rappel de 18 h arrive (B1).
13. Changer de fuseau, appli en arrière-plan, puis revenir : rappel à 18 h du nouveau fuseau.

## Revue + QA (2026-12-25)

**Verdict : rouge, pour un seul point (B1).** Le reste est bon : canal, file d'attente, fuseau, transactions, démarrage. Relu : 9be0d93 et 02541d3, réunis avec `develop` (4e48243) sur `qa/027a-rappels`. Conflit d'imports dans `app/_layout.tsx` : les deux côtés gardés. Code de production non modifié.

_Suite donnée le 2026-12-25 : B1, I1 et I2 corrigés, M1 accepté par le PO, M2 couvert par un test. À relire par la QA._

### Bloquant
**B1 — Tout est annulé avant d'être replanifié : un arrêt entre les deux perd des rappels justes.** `replanification.ts` annule tous nos rappels un par un, puis les recrée, à **chaque** ouverture, même si rien n'a changé. Mesuré avec une batterie déjà rappelée 7 fois :
- appli tuée en plein travail : il reste de 6 à **0** rappel selon l'instant (0 après la 7e annulation) ;
- téléphone qui refuse les nouvelles planifications : **0** rappel, alors que les anciens étaient justes.

Le pilote qui ouvre l'appli et la ferme aussitôt peut donc perdre tous ses rappels, sans message, jusqu'à la prochaine ouverture. La fenêtre est courte, sa durée réelle n'est pas mesurée.

**Correction proposée** : n'annuler que les rappels dont l'identifiant n'est plus voulu, d'abord, puis planifier les autres par-dessus. Android et iPhone remplacent une notification de même identifiant. Essayée puis retirée : les 16 cas reproducteurs passent. Deux tests existants sont à adapter : le compteur `doublons` (un remplacement n'est pas un doublon) et « une annulation refusée » (plus rien à annuler dans ce cas). ADR 0008 et architecture §9 disent « on annule et on replanifie » : à préciser. Tests désactivés à réactiver : `tests/rappels/robustesse.test.ts`, mention « 027a, B1 ».

### Important, non bloquant
- **I1 — Une réponse qui ne vient jamais bloque tout.** Si la base ou le téléphone ne répond pas, toutes les replanifications suivantes attendent, jusqu'au redémarrage de l'appli. La bibliothèque a un tel cas sur Android (récepteur introuvable : une ligne de journal, aucune réponse). Prévoir un délai maximal. Dans le 027, aucun bouton ne doit attendre la fin de `replanifierRappels()`.
- **I2 — Autorisation ou canal rétabli sans rouvrir l'appli** : aucun rappel jusqu'à la prochaine ouverture, car ils ont été annulés. Au retour direct dans l'appli, ils reviennent. C'est la règle 3 appliquée : au PO de dire s'il préfère les laisser planifiés, le téléphone ne les affichant pas tant que c'est coupé.

### Mineur
- **M1** — Android peut retarder un rappel de quelques minutes. Appli ouverte à 18 h 05 avant qu'il s'affiche : il est annulé et le suivant est le lendemain. Effet faible, l'appli étant alors sous les yeux du pilote.
- **M2** — Si la création du canal échoue, rien n'est planifié ; les rappels en place restent. Planifier quand même serait plus sûr : la bibliothèque a un canal de secours.

### Points de sécurité vérifiés
| Point | Résultat |
|---|---|
| Appels simultanés | 40 suites au hasard de 12 actions, avec ouvertures croisées et refus : l'état final est toujours exact |
| Échec au milieu | **B1** |
| Base illisible | rappels en place gardés |
| Canal | créé avant toute planification, même sans autorisation ; coupé : `autorise: false` et rappels annulés ; rétabli, même baissé : les 7 reviennent ; iPhone : aucun canal. La bibliothèque relit bien le réglage du pilote après création (code Android lu) |
| Fuseau, heure d'été | 18 h du nouveau fuseau à l'ouverture suivante, rien de l'ancien |
| Limite du système | 14 rappels au plus, contre 64 sur iPhone |
| Autres notifications | jamais annulées |
| Transaction | lancée pendant une transaction sans être attendue : lit la base après, ne bloque rien. Aucun appel dans une transaction aujourd'hui |
| Démarrage | l'appli s'affiche avec une base illisible ou muette |
| Version diffusée | seul l'onglet « Plus » apparaît ; onglets et interrupteurs non touchés par le ticket |

### Expo Go sur Android
Preuve relue dans le code de la 58.1.12 : à l'import, deux avertissements et aucune erreur ; les fonctions « push » lèvent une erreur, l'appli n'en appelle aucune. Appli ouverte, une notification s'affiche par défaut dans cette version. Le test simule les modules du téléphone : il ne prouve ni l'ouverture réelle ni l'affichage.

**À essayer sur le Galaxy S25** : la liste « Non vérifié sur appareil », essais 1 à 3 dès maintenant, 4 à 11 avec le 027. À ajouter :
- ouvrir l'appli et la fermer aussitôt, dix fois, puis vérifier que le rappel de 18 h arrive (B1) ;
- changer de fuseau **appli ouverte en arrière-plan**, puis revenir : le moteur JavaScript peut garder l'ancien fuseau en mémoire ;
- canal coupé puis rétabli, dans Expo Go puis dans une version installable.

### Tests et contre-épreuves
- Types et lint : 0 erreur. **96 suites, 4 372 tests verts, 16 désactivés (B1).** `expo-doctor` 20/20, export Android et iOS réussi, dossier supprimé. Aucun délai dépassé.
- Ajoutés : `robustesse.test.ts`, `demarrage.test.tsx`, canal rétabli dans `telephone.test.ts`.
- **Contre-épreuves : 22 modifications du code, 22 détectées**, code restauré. L'une d'elles, le suivi retiré du démarrage, passait inaperçue avant `demarrage.test.tsx`.

### Non vérifié
Appareil (Android et iPhone), CI (pas de dépôt distant). Thème, police, petit écran : sans objet.

## Contrôle des corrections (QA, 2026-12-25)

**Verdict : vert.** Relu : 67e53b7..8914797, puis tests lancés sur le tout réuni avec `develop` (2a9ed5c). Ce verdict remplace le rouge ci-dessus. Code de production non modifié.

| Point | Résultat |
|---|---|
| B1 | corrigé : les 16 cas sont actifs et verts ; une ouverture sans changement n'annule plus rien |
| I1 | corrigé : abandon après 30 s, appels suivants servis. Lecture tardive sans effet ; écriture tardive suivie d'une nouvelle replanification |
| I2, règle du PO | conforme : autorisation ou canal coupé, les rappels restent planifiés et suivent la base, avec `autorise: false` |
| M2 | création du canal refusée : erreur rendue, rappels en place gardés |

### Limite restante : garder l'ordre actuel
Planifier d'abord puis annuler, sauf pour une gonflée, est faisable mais **je le déconseille** :
- **Gain faible.** Les rappels communs aux deux plannings restent toujours : 4 sur 7 en passant le délai de 2 à 5 jours. Tout perdre demande un planning sans moment commun (changement de fuseau, par exemple) **et** une appli tuée à cet instant. La prochaine ouverture répare.
- **Risque ajouté.** Un rappel de stockage périmé resterait plus longtemps, et jusqu'à la prochaine ouverture si le téléphone ne répond plus. L'exception devrait couvrir la gonflée, mais aussi la retirée : deux ordres à maintenir pour un cas rare.

Reste possible dans les deux ordres : une batterie devient gonflée alors qu'une autre attend au même moment, et l'appli est tuée aussitôt. Le rappel de stockage garde alors l'ancien nombre de batteries jusqu'à la prochaine ouverture.

### Tests
- Types et lint : 0 erreur. **99 suites, 4 551 tests verts, aucun désactivé.** Export Android et iOS réussi, dossier supprimé ; `expo-doctor` 20/20. Aucun délai dépassé.
- Deux tests ajoutés dans `robustesse.test.ts` : appli tuée à chaque étape quand une batterie devient gonflée (jamais les deux sortes de rappel ensemble) et quand le délai change.
- **Contre-épreuves : 10 sur 10 détectées**, hors de la suite, code restauré.

### Non vérifié
Appareil : essais 1 à 3 dès maintenant, 4 à 13 avec le 027. iPhone. CI (pas de dépôt distant).
