# 041-3 — Catalogue élargi : châssis 5 et 3,5 pouces

- Taille : M — Écran : non
- US : CAT-1 (partie données) ; D10, D16. Dépend de : 043. Ticket parent : 041.
- Branche : `feature/041-3-chassis`
- Statut : **en revue** (2026-12-25)
- Réalisé en local ; CI non exécutée.

## But
Ajouter environ 50 châssis 5 et 3,5 pouces au catalogue embarqué. La source passe avant la quantité.

## Critères d'acceptation
1. Environ 50 châssis des classes `5po` et `3.5po`, sans doublon (marque + nom, identifiant).
2. Chaque pièce a l'adresse de la page lue et la date ; une valeur non publiée ou contradictoire est absente. Sans poids publié, la pièce n'entre pas.
3. Réserves du 043 posées quand leur texte est vrai pour la pièce.
4. Seul `chassis.json` change ; `versionCatalogue` est changé à la fusion.
5. `npm run verifier` passe.

## Réalisation (2026-12-25)

### Contenu : 58 châssis ajoutés
Le fichier passe de 52 à 110 châssis : 67 en 5 pouces, 25 en 3,5 pouces, 18 whoops.

| Marque | 5 pouces | 3,5 pouces |
|---|---|---|
| Axisflying | 10 : Bando 5, Manta 5 SE, SE DC, SE V2 (Squashed X, DC), Pro (DC, Squashed X), Rex 5 SE, Vertex 5 (DC, Squashed X) | CineON C35 O3 |
| iFlight | 8 : AOS 5R V5.1, AOS 5 V5, Mach R5 Sport (Canopy, Lite), Ultra, Ultra Trainer, Nazgul Evoque F5 V2 (Squashed X, DeadCat) | AOS 3.5 V5 |
| GEPRC | 4 : MK5D Pro O3, MK5X Pro O3, Mark5 HD Pro, Mark4 5" | – |
| TBS | 4 : Source One V5.1, Source Two V0.1, Source V, Source PodRacer | – |
| SpeedyBee | 3 : Mario 5 DC, Mario 5 XH, FS225 | – |
| OddityRC | 3 : Toothpick 5", Echo5 DC, Echo5 X | – |
| Foxeer | 2 : Aura Lite 5, Mega 5 | 2 : Mega 3.5, Foxwhoop 35 |
| HGLRC | 2 : Nblade MAX DC, True X | Rekon35 V2 |
| FlyFish RC | Hunter 5 | Volador VX3.5 O4 |
| Ummagawd | Remix V2 | Grinderino 3.5" |
| SniperX | Light 5" | MX HDZero 3.5" |
| Une pièce chacune | Five33 Flip Switch, DeepSpace Raven5, KD Drones KD5, ImpulseRC Echo, Vanover Vannystyle, Armattan Beaver | Diatone Roma F35, BETAFPV Pavo35, DLQFPV Asbo XL, Happymodel Crux35, RVS SmolYeet35 V2 |
| **Total** | **45** | **13** |

**29 pièces sur 58 sont complètes** (hélice, entraxe moteur, pile, caméra). Les autres ont un poids sûr et des champs absents.

### Sources
19 pièces viennent d'une page du fabricant, 39 d'une boutique :
- fabricants : shop.iflight.com, axisflying.com, team-blacksheep.com (châssis TBS) ;
- boutiques : myfpvstore.com, hobbyrc.co.uk, fpv24.com, rotorama.com, rotorvillage.ca, team-blacksheep.com (autres marques).

Le `robots.txt` de chaque site a été lu avant ses pages. L'hébergeur des images Axisflying n'en a pas (404). Un délai de 11 s a été respecté sur rotorvillage.ca, qui en demande 10.

### Données absentes
| Champ | Châssis |
|---|---|
| Hélice (18) | les 4 Mach R5, les 2 Evoque F5 V2, Source Two, Source V, SniperX Light, les 4 Foxeer, Echo, Beaver, Rekon35 V2, Pavo35, Grinderino |
| Entraxe moteur (11) | Source One V5.1, Source Two, Source V, les 2 SniperX, Mark4, FS225, Echo, Remix V2, Vannystyle, Crux35 |
| Entraxe de pile (4) | Mark4, Echo, CineON C35, Pavo35 (seuls les entraxes VTX sont publiés) |
| Caméra (19) | AOS 5R, les 4 Mach R5, les 2 Evoque F5 V2, Source One V5.1, Source V, PodRacer, les 2 SniperX, Mark4, KD5, Echo, Remix V2, Vannystyle, CineON C35, Grinderino |

### Points d'attention pour la revue
- **Valeurs lues sur des images** (Axisflying) : Bando 5, Manta 5 SE, SE DC, Pro DC, Pro Squashed X et Rex 5 SE. Relues deux fois ; l'image est dans `urls_complementaires`.
- **Contrôle par script** : pour les 52 autres, poids, hélice et entraxes sont présents dans le texte de la page citée. Ce contrôle ne prouve pas que le chiffre décrit le bon champ : les entraxes figurent aussi dans certains menus de boutique. Le rattachement a été fait à la lecture.
- **« 5.1 inch » sans « max »** (Bando 5, Rex 5 SE, Vertex 5, Hunter 5) : saisi en hélice conseillée.
- **Evoque F5 V2** : une boutique annonce une pile de 30,5 mm ; iFlight confirme 20 mm sur sa page. 20 mm retenu.
- **Manta 5 Pro DC** : 212 g ± 5 g annoncés, 217,7 g sur la photo de balance, environ 219 g dans une boutique.
- **Mach R5 Sport** : la Lite est annoncée plus lourde (128 g) que la Canopy (107 g). Conforme à la page.
- **MK5D Pro O3** : 197 g, comme le MK5 O4 Pro DC déjà présent. Gardé : autre version, autre fiche.
- **Pile des Foxeer Mega** : seule la fixation centrale est saisie.
- **Poids myfpvstore** : le « Weight » en livres est celui du colis ; jamais utilisé.
- **Entraxes non saisis** : 19 et 26 mm (PodRacer), 26,5 mm (Toothpick), en remarque.

### Pièces laissées de côté
| Pièces | Raison |
|---|---|
| Axisflying Manta 5 DC | 133 g chez TBS, 180 ± 5 g sur l'image du fabricant |
| HGLRC MY5 | 140 g et 225 mm dans une boutique, 126 g et 244 mm dans une autre |
| RVS Iso | un seul poids, « depending on version » |
| BQE Stormer AFX, BQE Pickpocket, HGLRC Wind 5 | deux épaisseurs ou deux jeux de bras pour un seul poids |
| Five33 Lightswitch V2, Switchback Pro, Little Flipper ; Fractal X Bow ; ImpulseRC Apex et ApexDC ; Diatone Roma F5 V2 ; DeepSpace Seeker 5 et Seeker35 ; ItsFPV ERA 5 et 3.5 ; iFlight Chimera5 et AOS Cine35 EVO ; DarwinFPV Darwin240 ; Holybro Kopis2 ; Pirat Punch ; Lumenier QAV-R 2 ; Toko TK1 | poids non publié sur la page lue |
| Five33 Lightswitch V2 Ultra | « < 50 g » seulement |
| iFlight Nazgul XL5 V1.1 | sans doute le XL5 ECO déjà présent (même poids, 233 g) |
| FlyFish RC Volador II VX5 O3, VD5 O3, Tony 5 O4 Pro | mêmes chiffres que les versions déjà présentes |
| iFlight AOS HS5 | châssis de vitesse, écarté au 006 |
| GEPRC Racer | entraxe moteur contradictoire (16 ou 19 mm) ; poids clair, 78 ± 2 g |
| Five33 Footy, FlightOne Skinny Kid, Foxeer Caesar, Hades, TransTEC Freedom HD, BQE Bandolero, SmoothStyle, Sky Yacht, Pirat Shorty | poids publié, non saisis : objectif de 50 déjà dépassé. À reprendre au besoin |

**Sites non lus** : refus ou erreur (aos-rc.com, geprc.com, Unmanned Tech, Flyingtech, HGLRC, Diatone, Holybro, Lumenier, flyfive33, GetFPV, StudioSport et d'autres) ; `robots.txt` contraire (drone-fpv-racer.com, hyperlite.fr, flyfishrc.com). Aucun contournement.

### Réserves : à voir par le PO
Aucun texte inventé. Deux besoins sans code pour un châssis :
1. **Caméra non claire** (Remix V2) : `format_ambigu` n'est permis que pour une caméra ou un VTX.
2. **Poids sans support de caméra d'action** (KD5) : seulement en remarque.

### Repéré dans les pièces existantes (non corrigé)
- **`chassis-axisflying-manta-5`** : 133 g, sans réserve. L'image du fabricant pour le Manta 5 Squashed X annonce 175 ± 5 g, 173,5 g sur la balance avec ses impressions. Les 133 g sont peut-être sans TPU, mais aucune page lue ne le dit. **Plus de 40 g d'écart : à trancher.**
- **`chassis-speedybee-master-5-v2`** : saisi hors impressions ; myfpvstore.com annonce environ 140 g « including hardware & TPU ».
- **`chassis-iflight-nazgul-xl5-eco`** : rotorama.com annonce 233 g « without TPU » pour le XL5 V1.1.

### À lire par le porteur dans un navigateur (20 au plus)
Chercher surtout le poids.
1. Axisflying Manta 5 (pièce existante, 133 ou 175 g) et Manta 5 DC
2. Five33 Switchback Pro
3. Five33 Lightswitch V2
4. Five33 Little Flipper (3,5 pouces)
5. ImpulseRC Apex
6. ImpulseRC ApexDC
7. ImpulseRC Echo : hélice et entraxes
8. Diatone Roma F5 V2
9. DeepSpace Seeker 5
10. DeepSpace Seeker35
11. ItsFPV ERA 5
12. ItsFPV ERA 3.5
13. HGLRC MY5
14. iFlight AOS 5 EVO
15. iFlight AOS UL5
16. Lumenier QAV-R 2
17. GEPRC Mark4 5" : entraxes
18. SpeedyBee Master 5 V2 : poids avec ou sans TPU
19. FlyFish RC Volador II VX5 et VD5 (O3 et O4)
20. FlyFish RC FIFTY5 et Tony 5

### Fichiers
`src/catalogue/donnees/chassis.json` (ajouts seuls) et cette fiche. Aucun code modifié, aucun test ajouté : les tests du catalogue couvrent déjà les nouvelles pièces.

### Comment tester
`npm ci`, `npx jest src/catalogue`, puis `npm run verifier`.

### Résultats
Types et lint sans erreur ; **70 suites, 3312 tests verts** ; `expo-doctor` 20/20 ; export Android et iOS réussi, dossier supprimé.

Non vérifié sur appareil : aucun écran dans ce ticket. Thème, police, petit écran : sans objet.
