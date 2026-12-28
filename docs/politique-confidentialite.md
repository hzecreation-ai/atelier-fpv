# Politique de confidentialité (brouillon)

**Brouillon du 2026-12-28. Ne pas publier en l'état** : à compléter entre crochets, puis à faire relire par un juriste. Ce n'est pas un avis juridique. Vaut pour Android seulement (ticket 059b).

Le texte ci-dessous décrit la version **actuelle**, avec l'autorisation Internet. La variante sans Internet est plus bas.

---

## Texte à publier

> # Politique de confidentialité d'Atelier FPV
>
> Application Android `fr.atelierfpv.app`
> Dernière mise à jour : [date]
>
> ## En bref
> - Pas de compte, pas de publicité, pas de serveur à nous.
> - Ce que tu notes reste sur ton téléphone, sauf si tu décides de le partager.
> - Pour lire les QR codes, l'appli utilise ML Kit, un outil de Google, qui envoie à Google des informations techniques. Ni l'image ni le contenu du QR code ne sont envoyés.
>
> ## Qui nous sommes
> Atelier FPV est édité par [nom de l'éditeur, le même que sur le Play Store], [adresse si le juriste la demande].
> Pour toute question sur tes données : [adresse de contact].
>
> ## Ce que tu notes dans l'appli
> L'appli enregistre sur ton téléphone :
> - tes builds, tes quads, tes pièces, leurs prix, leurs poids et tes notes ;
> - tes batteries : numéro, état, achat, cycles, vols et mesures ;
> - la copie des photos de quad que tu choisis, sans la position où elles ont été prises ;
> - tes réglages.
>
> Nous ne recevons rien de tout cela et nous ne pouvons pas le lire.
>
> Ces données sortent de l'appli seulement si tu le décides :
> - quand tu partages une sauvegarde. Le fichier n'a pas de mot de passe : toute personne qui l'a peut le lire. Choisis bien où tu l'envoies ;
> - quand tu partages ou imprimes une planche de QR codes ;
> - quand tu transfères le contenu de ton téléphone vers un nouveau. Selon la marque, les données de l'appli peuvent être copiées avec le reste.
>
> L'appli demande à Android de ne pas les mettre dans sa sauvegarde automatique en ligne.
>
> ## Ce que ML Kit envoie à Google
> ML Kit lit les QR codes directement sur ton téléphone. Il envoie ensuite à Google :
> - le fabricant, le modèle et la version du système de ton téléphone, et ses composants utiles à ce type de calcul ;
> - le nom technique et la version de l'appli ;
> - des mesures de fonctionnement, comme la durée des lectures ;
> - les réglages utilisés, comme le format et la définition de l'image, la taille des données lues et des résultats, et la version de l'outil ;
> - le type d'événement, comme le démarrage de l'outil ou une lecture, et les codes d'erreur ;
> - un identifiant propre à cette installation. Selon Google, il n'est pas destiné à identifier une personne ou un téléphone.
>
> **À quoi ça sert.** Selon Google : mesurer le fonctionnement de ses outils, les corriger, les maintenir, les améliorer et détecter les abus.
>
> **Qui les reçoit.** Google. Selon Google, ML Kit ne les transmet pas à d'autres entreprises. Nous ne les recevons pas.
>
> **Protection.** Selon Google, elles sont chiffrées pendant l'envoi.
>
> **Où et combien de temps.** Google indique que ses serveurs sont répartis dans le monde : ces informations peuvent donc être traitées hors de ton pays. Google n'indique pas de durée précise pour les informations de ML Kit ; ses règles générales s'appliquent.
>
> **Pourquoi nous avons le droit de le faire.** [base légale, à fixer par le juriste]
>
> **Ton choix.** L'appli n'a pas de réglage pour couper cet envoi. Si tu n'ouvres pas le scanner, tu peux quand même choisir tes batteries dans la liste.
>
> En savoir plus : [les données de ML Kit](https://developers.google.com/ml-kit/android-data-disclosure) (en anglais) et [les règles de confidentialité de Google](https://policies.google.com/privacy?hl=fr).
>
> ## Ce que Google Play nous montre
> Si tu installes l'appli depuis le Play Store, Google nous donne des statistiques sur l'appli. Si tu as accepté dans ton téléphone de partager tes données d'utilisation et de diagnostic, Google nous montre aussi les plantages de l'appli, avec des informations techniques sur l'appareil. Nous nous en servons seulement pour corriger et améliorer l'appli.
>
> ## Les autorisations
> - **Appareil photo** : lire un QR code et prendre la photo d'un quad.
> - **Photos** : choisir la photo d'un quad.
> - **Notifications** : t'envoyer les rappels. Ils sont préparés sur ton téléphone, sans passer par un serveur.
>
> L'appli les demande au moment où elle en a besoin. Tu peux refuser, ou changer d'avis dans les réglages du téléphone : le reste de l'appli continue de marcher.
>
> ## Les liens
> « Voir la source » ouvre un site dans ton navigateur. Ce site suit ses propres règles.
>
> ## Effacer tes données
> Dans l'appli, tu peux supprimer un build ou la fiche d'un quad. Une batterie qui a déjà des cycles ou des mesures ne se supprime pas une par une.
> Pour **tout effacer** : désinstalle l'appli, ou efface ses données dans les réglages du téléphone. C'est définitif. Les fichiers que tu as partagés ou enregistrés ailleurs restent où ils sont : efface-les toi-même.
>
> ## Tes droits
> Tu peux demander l'accès à tes données personnelles, leur correction, leur effacement ou la limitation de leur usage. [Autres droits selon la base légale : opposition, retrait de l'accord.] Écris-nous à [adresse de contact].
> Nous n'avons pas ce que tu notes dans l'appli : tu en gardes seul le contrôle, sur ton téléphone. Pour les informations reçues par Google, nous t'aiderons à trouver la bonne démarche.
> Tu peux aussi déposer une réclamation auprès de la CNIL : [www.cnil.fr](https://www.cnil.fr).
>
> ## Si cette politique change
> Nous changeons la date en haut de cette page. Si le changement est important, nous le disons aussi dans l'appli.

---

## Variante : si l'autorisation Internet est retirée
À utiliser seulement si les essais du 059b passent **et** qu'aucun envoi n'est mesuré le lendemain. L'absence d'autorisation ne suffit pas à écrire « rien n'est envoyé » : le résultat mesuré décide du texte.

- Troisième point d'« En bref » : « L'appli n'a pas l'autorisation d'aller sur Internet. »
- Section « Ce que ML Kit envoie à Google », remplacée par :

> ## La lecture des QR codes
> Pour lire les QR codes, l'appli utilise ML Kit, un outil de Google. La lecture se fait sur ton téléphone. ML Kit est prévu pour envoyer à Google des informations techniques sur son fonctionnement, mais l'appli n'a pas l'autorisation d'aller sur Internet : lors de nos essais, l'envoi a été bloqué par Android.

- Section « Tes droits » : retirer la phrase sur les informations reçues par Google.
- La phrase d'« À propos » et le formulaire du Play Store changent en même temps.

---

## Notes internes, à ne pas publier

### À compléter par le porteur
| Champ | Remarque |
|---|---|
| Nom de l'éditeur | le Play Store demande que ce nom, ou celui de l'appli, figure dans la politique [3] |
| Contact | obligatoire [3]. Une adresse dédiée est préférable à une adresse personnelle, car la page est publique |
| Adresse de la page | page web publique, sans restriction de pays, **pas un PDF**, non modifiable par les visiteurs [3] |
| Date | celle de la mise en ligne |

### Questions pour le juriste
1. **Faut-il l'accord du pilote avant que ML Kit envoie son identifiant d'installation ?** Pour la CNIL, lire ou écrire un identifiant sur le téléphone à travers un réseau demande un accord préalable, sauf si c'est strictement nécessaire au service demandé [5] [6]. Ici, l'envoi sert à Google pour améliorer ses outils, pas à lire le QR code. L'exception ne paraît donc pas acquise. Si l'accord est nécessaire, la phrase d'« À propos » et cette politique ne suffisent pas.
2. Qui est responsable de cet envoi : Google seul, ou l'éditeur avec lui ? La recommandation de la CNIL traite des outils intégrés qui servent aussi leur fournisseur [6]. Quelle base légale écrire ?
3. Le Play Store demande un avertissement visible, avec accord, quand un envoi de données sensibles peut surprendre l'utilisateur [3]. Ces mesures techniques en font-elles partie ?
4. Transfert hors de l'Union européenne : quelles garanties citer ?
5. L'adresse postale de l'éditeur et d'autres mentions légales sont-elles obligatoires ?
6. La section « Tes droits » suffit-elle, alors que nous ne recevons pas ces données ?

**Piste recommandée** : retirer l'autorisation Internet si les essais passent. Les questions 1 à 4 et 6 perdraient l'essentiel de leur objet, à confirmer par le juriste.

### À vérifier avant publication
- [ ] Sauvegarde **visible** dans la version diffusée : le texte en parle (ticket 060).
- [ ] Autorisations de l'APK final, comparées à la section « Les autorisations ».
- [ ] Android 12L et avant : autorisations de stockage encore demandées pour les photos ; la ligne « Photos » les couvre-t-elle ?
- [ ] Transfert vers un nouveau téléphone, essayé avec Smart Switch (BUG-001). Non vérifié sur appareil.
- [ ] Mesure du lendemain, avec et sans Internet (059b, point 1), et aucun envoi de Firebase (point 2).
- [ ] « À propos » dit la même chose. Lien `apropos.donnees.politique` posé, ouvert dans le navigateur.
- [ ] Formulaire « Sécurité des données » : mêmes réponses que ce texte.
- [ ] Statistiques d'installation de la Play Console : contenu exact à lire dans le compte du porteur.
- [ ] iPhone : politique à reprendre, ML Kit n'y est pas utilisé.

### D'où vient chaque affirmation
| Affirmation | Preuve |
|---|---|
| Aucun appel réseau dans notre code | recherche dans `app/` et `src/`, 2026-12-28 : seuls des liens ouverts hors de l'appli |
| Lecteur embarqué dans l'appli | `Viseur.tsx` utilise `CameraView`, donc `com.google.mlkit:barcode-scanning` 17.3.0. Pour ce type, Google cite un identifiant d'installation. L'autre lecteur, `play-services-code-scanner`, est embarqué mais jamais appelé ; pour les outils « thin », Google cite **aussi un identifiant de l'appareil** [1] : ne pas s'en servir sans revoir ce texte |
| Données envoyées, chiffrement, pas de tiers | [1] |
| Image et contenu non envoyés, usages par Google | [2] |
| L'envoi existe | mesuré le 2026-12-26 (059b) après un QR lu ; contenu chiffré, non lu |
| Position retirée des photos | ticket 021 |
| Pas de sauvegarde automatique en ligne | `allowBackup: false` (BUG-001) |
| Plantages vus par l'éditeur | [4] : appareils dont l'utilisateur a accepté le partage |
| Batterie avec cycles non supprimable | `bat.supprimer.refusee` |
| Serveurs dans le monde, durées générales | [7] |

**Corrigé par rapport au brouillon du 2026-12-26** : « Tu peux supprimer tes données dans l'appli » était faux pour une batterie qui a des cycles ; les plantages montrés par Google Play manquaient ; droits, CNIL, transfert et durée ajoutés.

### Sources, lues le 2026-12-28
1. ML Kit, données envoyées sur Android (modifiée le 14 mai 2025) : https://developers.google.com/ml-kit/android-data-disclosure
2. ML Kit, conditions (modifiées le 14 mai 2025) : https://developers.google.com/ml-kit/terms
3. Play Store, données de l'utilisateur : https://support.google.com/googleplay/android-developer/answer/10144311?hl=en
4. Play Console, plantages : https://support.google.com/googleplay/android-developer/answer/9859174?hl=en
5. CNIL, cookies et traceurs, que dit la loi : https://www.cnil.fr/fr/cookies-et-autres-traceurs/que-dit-la-loi
6. CNIL, recommandation sur les applications mobiles, version d'avril 2025, parties 3.1, 4 et 5 : https://www.cnil.fr/sites/cnil/files/2025-04/recommandation-applications-mobiles-modifiee.pdf
7. Google, règles de confidentialité : https://policies.google.com/privacy?hl=fr
8. CNIL, informer les personnes (liste des mentions, page de 2019) : https://www.cnil.fr/fr/conformite-rgpd-information-des-personnes-et-transparence
