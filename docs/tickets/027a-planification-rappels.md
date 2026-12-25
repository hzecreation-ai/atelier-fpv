# 027a — Planifier les rappels sur le téléphone

- Taille : S — Écran : non — US : BAT-5
- Dépend de : 010, 035, 037. **À passer avant 027 (écran) et 032.**
- Branche : `feature/027a-planification-rappels`
- Statut : **en revue** — **Non vérifié sur appareil**

## But
Que le téléphone prévienne le pilote quand une batterie reste chargée, même hors ligne et appli fermée. Partie sans écran du 027 : demande d'autorisation, boutons et réglage restent dans le 027.

## Règles
1. Quoi planifier, quand et avec quel texte : `planifierRappels` (domaine) et `fr.json`, rien n'est réécrit ici.
2. À chaque ouverture et après chaque changement : lire les batteries et le réglage, annuler nos rappels, les replanifier. Les autres notifications de l'appli ne sont jamais touchées.
3. L'autorisation est lue, **jamais demandée**. Sans elle : aucun rappel, aucune erreur, et l'appelant le sait.
4. Deux replanifications en même temps ne doublent ni ne perdent aucun rappel.
5. Une batterie à l'état illisible n'a pas de rappel : elle est rendue à l'appelant.
6. Au démarrage, rien n'est affiché, même en cas d'échec.
7. Notifications locales seulement, compatibles Expo Go (ADR 0002 et 0008).

## Critères d'acceptation
- [x] Batterie chargée : 7 rappels à partir de l'échéance, textes de `fr.json` ; gonflée à part.
- [x] Mise en stockage : ses rappels disparaissent, les autres notifications restent.
- [x] Réglage absent ou invalide : 2 jours.
- [x] Ouvertures répétées : ni doublon, ni rappel repoussé.
- [x] Heure du téléphone corrigée : rappels redatés à l'ouverture suivante.
- [x] Sans autorisation : rien de planifié, pas d'erreur, `autorise: false`.
- [x] Appels simultanés, et changement pendant une replanification : état final juste.
- [x] État illisible rendu dans `illisibles`.
- [x] Base illisible : les rappels en place sont gardés.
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
- **Échec d'une opération** : les autres continuent, puis la première erreur est rendue à l'appelant.
- **Sans autorisation**, les rappels déjà en place sont annulés : ils pourraient être périmés le jour où elle est rendue.
- `app.json` inchangé : le module de configuration ne sert qu'à un build hors Expo Go.

### Comment tester
`npx jest tests/rappels`, puis `npm run verifier`.

### Pour le 027 et les autres écrans
- Appeler `replanifierRappels()` après « chargée », « stockage », « +1 », « -1 », changement d'état, suppression, réglage, import, et juste après l'autorisation accordée. **Après** `enTransaction`, jamais dedans.
- Afficher `illisibles`, et prévenir le pilote si `autorise` vaut `false`.
- **Canal Android** : sans canal à nous, Android range les rappels dans un canal de secours au nom fourni par la bibliothèque. Le nom est visible dans les réglages du téléphone : texte à fixer par le PO. Sur Android 13 et plus, un canal doit exister **avant** la demande d'autorisation, sinon elle ne s'affiche pas.

### Limite connue (037)
Heure du téléphone corrigée sans rouvrir l'appli : les rappels gardent leur mauvaise date jusqu'à la prochaine ouverture.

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
8. Refuser les notifications dans Android : pas d'erreur. Les autoriser et revenir dans l'appli : les rappels reprennent.
9. Remettre l'heure automatique et rouvrir l'appli : les rappels suivent la bonne date.
10. Laisser le téléphone en veille une nuit et un jour, économie d'énergie active : le rappel de 18 h arrive.
