# 059 — Dire ce que ML Kit envoie

- Taille : 059a S, 059b M — Écran : oui (« À propos ») — Priorité : **à finir avant toute distribution**, même à quelques pilotes
- Dépend de : 033a et maquette (059a) ; premier build Android (059b).
- Statut : **059a terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil** ; **059b à faire** au premier build Android. Suivi de l'avis de l'architecte du 2026-12-26.

| Partie | Contenu | Dépend de |
|---|---|---|
| 059a | textes d'« À propos », Android seulement | maquette |
| 059b | essai sans Internet, contrôle de Firebase, Play Store, politique de confidentialité | premier build Android |

## Textes exacts (PO, 2026-12-26)

Section « Tes données », Android seulement, dans cet ordre, sans dépliage :

| Clé | Texte |
|---|---|
| `apropos.donnees.titre` (inchangé) | Tes données |
| `apropos.donnees.texte` (remplacé) | Tes batteries, tes quads, tes builds et tes pièces restent sur ce téléphone, sans compte. Ils n'en sortent que si tu le décides, par exemple avec une sauvegarde. |
| `apropos.donnees.mlkit` (nouveau) | Pour lire les QR codes, l'appli utilise ML Kit, un outil de Google. Il envoie à Google des informations techniques, comme le modèle du téléphone, la version de l'appli, la durée des lectures et un identifiant de cette installation. Selon Google, ni l'image ni le contenu du QR code ne sont envoyés. |
| `apropos.donnees.politique` (nouveau, posé au 059b) | Politique de confidentialité |

Pourquoi ces mots :
- « Rien n'en part » disparaît : la phrase laissait croire que l'appli n'envoie rien.
- « comme » : la liste de Google est plus longue ; elle est complète dans la politique de confidentialité.
- « Selon Google » : nous l'avons lu, pas mesuré.
- Aucun moment d'envoi annoncé (« quand tu scannes ») : il n'est pas connu.
- Les photos ne sont pas citées : l'appli garde sa copie sur le téléphone, mais l'original dans la galerie peut être copié en ligne par une autre appli.

## Ce qui est établi [F]
- ML Kit envoie à Google : modèle, fabricant et version du téléphone, nom et version de l'appli, durée des lectures, réglages, tailles d'entrée et de sortie, événements, codes d'erreur, identifiant propre à l'installation, non destiné à identifier la personne ou l'appareil [1] [2].
- Envoi chiffré, sans transfert à des tiers selon Google [1]. Ni l'image ni le contenu du code ne partent [2].
- Google nous charge d'informer les utilisateurs [2].
- Aucun réglage officiel trouvé pour couper ces envois, dans une recherche limitée.
- iPhone : `expo-camera` n'y utilise pas ML Kit.

**Non vérifié** : le moment de l'envoi, et s'il part sans ouvrir le scanner.

## 059a — Critères
- [x] Android : les deux paragraphes sont visibles sans appui, non tronqués, police au maximum comprise.
- [x] La phrase sur ML Kit s'affiche même si les batteries sont cachées par l'interrupteur : ML Kit est quand même embarqué.
- [x] iPhone : section absente, comme aujourd'hui (BUG-001). À son retour, elle n'aura pas la phrase sur ML Kit.
- [x] « Rien n'en part » n'existe plus dans `fr.json` ; un test le vérifie.
- [x] Textes identiques au tableau ci-dessus. `apropos.donnees.politique` n'est pas ajouté tant que l'adresse n'existe pas.
- [ ] Captures nuit et terrain. Essai sur l'appareil, ou « Non vérifié sur appareil ».

Autres textes de `fr.json` relus : aucun autre à changer. « Même sans réseau » (rappels) et « sur ton téléphone » (photo) sont exacts.

### Réalisation du 059a (2026-12-26)
Branche `feature/054-licences`, après le 054a. Fichiers : `app/(onglets)/plus/a-propos.tsx`, `src/i18n/fr.json`, tests.
- Deux paragraphes dans « Tes données », Android seulement, sans interrupteur. Textes comparés mot pour mot à cette fiche par un test.
- Rendu web en nuit et en terrain, 412 et 320 avec police × 2 : rien de tronqué. La section y a été forcée, le web n'étant pas Android.
- **Non vérifié sur appareil.**

**À savoir, pour le PO** : `apropos.donnees.texte` cite « une sauvegarde », alors que la sauvegarde est encore cachée en version diffusée. Deux tests l'ont signalé ; le texte exact est gardé et l'exception y est écrite. `src/fonctions.ts` prévoit de la rendre visible avant toute diffusion réelle : si ce n'était pas le cas, ce texte serait à revoir.

## Revue + QA du 059a (2026-12-26)
**Verdict : vert.** Aucune remarque.

- Textes mot pour mot, Android seulement, visibles sans appui, y compris batteries cachées. Section absente sur iPhone (BUG-001).
- « Rien n'en part » n'existe plus dans `fr.json`. Pas de lien vers une politique qui n'existe pas.
- Captures regardées, dont 412 en terrain et 320 police × 2 en nuit : rien de tronqué. La section y est forcée, le web n'étant pas Android.
- **Contre-épreuves** : phrase montrée sur iPhone, phrase cachée avec les batteries : deux défauts, deux détectés.
- Suite complète et contrôles : voir la fiche 054.

**Rappel, déjà noté** : le texte cite « une sauvegarde », encore cachée en version diffusée. À rendre visible avant toute diffusion.

**Non vérifié** : appareil, TalkBack.

## 059b — Au premier build Android

### 1. Essai sans autorisation Internet
- [ ] Mesurer d'abord le réseau de la version normale : au lancement, sans ouvrir le scanner, puis pendant et après des lectures, et le lendemain. Noter les adresses contactées, y compris par les services Google.
- [ ] Construire une version sans `android.permission.INTERNET` (`android.blockedPermissions`) et contrôler le manifeste final.
- [ ] Vérifier que rien ne casse : scanner, photo, rappels, PDF, sauvegarde, import, « Voir la source ».
- [ ] Refaire la même mesure.

**Mesuré le 2026-12-26 sur le Galaxy S25 Ultra**, version normale, compteurs réseau d'Android et journal du système :
- lancement et tour de l'appli, scanner jamais ouvert, environ 10 minutes : aucun octet relevé ;
- scanner ouvert et un QR lu : ML Kit démarre à 20:25:38, puis une requête part à 20:26:22 vers `firebaselogging.googleapis.com`, réponse 200. Environ 2,4 Ko envoyés et 6,8 Ko reçus en tout ;
- la requête vient du composant d'envoi des mesures de Google (`com.google.android.datatransport`). Contenu non lu : il est chiffré ;
- reste à faire : le lendemain, et les services Google Play, comptés à part.

**Version sans Internet, même jour, même téléphone** (APK sans `android.permission.INTERNET`, manifeste contrôlé) :
- QR code créé par l'appli, partagé en PDF et scanné : le porteur confirme que ça fonctionne ;
- ML Kit démarre à 22:25:13. À 22:26:29, il tente la même requête : Android la refuse (« missing INTERNET permission »). L'erreur est attrapée par le composant de Google, l'appli continue, aucun plantage ;
- compteurs réseau de l'appli inchangés : rien n'est parti par elle ;
- Android garde une tâche d'envoi en attente, relancée quand le téléphone est au repos. **À revoir le lendemain** : pas de plantage, pas d'envoi ;
- reste à essayer sans Internet : photo, « Voir la source », sauvegarde et import. Reportés par le porteur.

| Résultat | Suite |
|---|---|
| Rien ne casse et aucun envoi mesuré | Garder l'autorisation retirée. Le PO revoit la phrase, la politique et la déclaration |
| Rien ne casse, mais un envoi part encore ou la mesure n'est pas concluante | Garder la phrase et la déclaration |
| Une fonction casse | Remettre l'autorisation, garder la phrase et la déclaration |

**Ne jamais déclarer « aucune collecte » sur la seule absence de l'autorisation.**

### 2. Firebase
`expo-notifications` embarque Firebase Messaging, même pour des rappels locaux. Sans configuration, il ne devrait rien envoyer : supposé, pas vérifié.
- [ ] Aucun fichier de configuration Firebase dans le build, aucun jeton demandé.
- [ ] Aucun envoi vers Firebase dans la mesure du point 1. Sinon, l'ajouter à la phrase, à la politique et à la déclaration.

### 3. Formulaire « Sécurité des données » du Play Store
Pour Google, « collecter » veut dire transmettre hors du téléphone, y compris par une bibliothèque [3]. « Aucune donnée collectée » serait faux. Réponses proposées, à relire dans le formulaire ; le porteur le remplit depuis son compte.

| Champ | Réponse proposée |
|---|---|
| Données collectées | oui |
| Types | « Diagnostics », « Identifiants de l'appareil ou autres ». « Interactions avec l'appli » : à trancher en lisant sa définition |
| But | analyse |
| Chiffrées en transit | oui |
| Collecte facultative | non : aucun réglage pour refuser |
| Partagées | non, à confirmer avec la définition du formulaire |
| Suppression sur demande | à trancher : nous n'avons pas accès à ces données |

- [ ] Réponses identiques à la politique et à la phrase d'« À propos ».

### 4. Politique de confidentialité
Obligatoire pour toute appli du Play Store : un lien dans la Play Console, et un lien ou le texte dans l'appli [4].
- [ ] Brouillon ci-dessous corrigé d'après les points 1 et 2, puis relu par une personne compétente.
- [ ] À lui demander : faut-il l'**accord** du pilote avant l'envoi de l'identifiant d'installation, et pas seulement l'informer ? Point non vérifié. Si oui, la phrase ne suffit pas et il faut un autre ticket.
- [ ] Contact et adresse de la page donnés par le porteur, jamais écrits dans cette fiche.
- [ ] Lien `apropos.donnees.politique` dans « À propos », ouvert dans le navigateur.

## Brouillon de politique de confidentialité
À compléter aux endroits entre crochets. Ne pas publier en l'état.

> **Politique de confidentialité d'Atelier FPV (Android)**
>
> Dernière mise à jour : [date]
> Éditeur : [nom à compléter]
> Contact : [contact à compléter]
> Adresse de cette page : [adresse à compléter]
>
> **En bref**
> L'appli n'a ni compte ni publicité. Ce que tu y notes reste sur ton téléphone, sauf si tu décides de le partager. Pour lire les QR codes, elle utilise un outil de Google, ML Kit, qui envoie des informations techniques à Google.
>
> **Ce que tu notes dans l'appli**
> Tes batteries, tes quads, tes builds, tes pièces, leur historique et la copie des photos que tu choisis sont enregistrés sur ton téléphone. Nous ne les recevons pas et nous ne pouvons pas les lire.
>
> Ils sortent de l'appli quand tu partages une sauvegarde, quand tu partages ou imprimes une planche de QR codes, ou quand tu transfères tes données vers un nouveau téléphone. Le fichier de sauvegarde n'a pas de mot de passe : choisis bien où tu l'envoies.
>
> **Ce que ML Kit envoie à Google**
> - le modèle, le fabricant et la version du système du téléphone ;
> - le nom et la version de l'appli ;
> - la durée des lectures, les réglages utilisés, la taille des données lues et des résultats ;
> - des événements d'utilisation de l'outil et des codes d'erreur ;
> - un identifiant propre à cette installation. Selon Google, il ne sert pas à identifier une personne ou un appareil.
>
> Selon Google, ces informations sont chiffrées pendant l'envoi et ne sont pas transmises à d'autres entreprises. Ni l'image ni le contenu du QR code ne sont envoyés. Google s'en sert pour mesurer le fonctionnement de son outil et l'améliorer. Nous ne recevons pas ces informations. L'appli n'a pas de réglage pour couper cet envoi.
>
> Détails donnés par Google : https://developers.google.com/ml-kit/android-data-disclosure
>
> **Autorisations**
> - Caméra : lire les QR codes et prendre la photo d'un quad.
> - Photos : choisir la photo d'un quad.
> - Notifications : les rappels, préparés sur ton téléphone.
>
> Tu peux les refuser ou les retirer dans les réglages du téléphone. Le reste de l'appli continue de marcher.
>
> **Liens**
> « Voir la source » ouvre un site dans ton navigateur. Ce site applique ses propres règles.
>
> **Effacer tes données**
> Tu peux supprimer tes données dans l'appli. Désinstaller l'appli efface ce qu'elle garde sur ton téléphone, mais pas les fichiers que tu as partagés. Pour les informations reçues par Google, voir ses règles : https://policies.google.com/privacy
>
> **Changements**
> Si cette politique change, la date en haut de la page change aussi.

À vérifier avant publication : l'usage que Google fait de ces mesures (mot à mot dans [1] et [2]), l'adresse des règles de Google (non ouverte), les autorisations du manifeste final, l'effacement à la désinstallation, Firebase.

## Hors périmètre
Licences (054) ; iPhone, à reprendre avec BUG-001 au premier build iOS ; remplacer ML Kit par un autre lecteur, en dernier recours.

## Sources, lues par l'architecte le 2026-12-26
1. ML Kit, données envoyées sur Android : https://developers.google.com/ml-kit/android-data-disclosure
2. ML Kit, conditions : https://developers.google.com/ml-kit/terms
3. Play Store, sécurité des données : https://support.google.com/googleplay/android-developer/answer/10787469?hl=en
4. Play Store, données de l'utilisateur : https://support.google.com/googleplay/android-developer/answer/10144311?hl=en
5. Firebase, données envoyées : https://firebase.google.com/docs/android/play-data-disclosure
6. Expo, autorisations : https://docs.expo.dev/guides/permissions/
