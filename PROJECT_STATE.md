# 1.1.6 • 29 décembre 2026, étiquette `v1.1.6`

Demande de Litchy : revérifier les points, mettre la carte à jour, publier. Publiée sans essai en jeu. Pas installée dans son VODKA.
- 962 lieux ajoutés, 28 retirés, 11 108 au total. Fait par `../Leonida-Site/outils/mod.py`, sources et règles dans `../Leonida-Site/outils/points.py`.
- **Numéros des lieux** : partagés par le radar, les photos, les altitudes et la progression de la 2.2. Ils ne bougent jamais : `gone` dans `map.json` marque les places vides, `added` le nombre de lieux ajoutés à la fin. Test : `tests/entries.cjs`.
- Radar : 4 444 repères, réglage de 3 780 caractères ; un réglage de 3 459 est complété au chargement.
- Écartés du mod : 92 points signalés par une seule source (GTA6Help), visibles seulement sur le site personnel. Les lieux ajoutés n'ont pas d'altitude.
- Tests : 12 suites navigateur, natifs et Luau réussis.
- Prochaine action : à la prochaine partie, vérifier dans `vise.log` que la carte 1.1.6 est chargée, ouvrir un lieu ajouté et tester une alerte de proximité.

# 1.1.5 • 29 décembre 2026, étiquette `v1.1.5`

Publiée à la demande de Litchy sans essai en jeu. Pas installée dans son VODKA.

Demande de Litchy : réduire la mémoire des mods, petits lags quand tous sont actifs.
- `bridge.js` : la page préchargée est vidée (`emptyMap`) au lieu d'être dessinée d'avance. Tant que la carte n'a jamais été ouverte, l'ancien module gardait 555 à 919 Mo de mémoire réservée ; le nouveau, 264 à 271 Mo (vrai module, hors du jeu). VRAM au repos : 33 à 63 Mo contre 58 à 63, pas de gain assuré.
- Coût : première ouverture environ 0,1 s plus lente (515 à 532 ms contre 406 à 422, `flash_test`, 3 essais chacun). Réouvertures identiques. Aucun écran gris.
- Tests : `memory.cjs` et `memory_test.c` échouent avec l'ancien code. 11 suites navigateur et 9 natives passent.
- **Toujours ouvert** : après une ouverture courte, la VRAM reste parfois à 200 à 350 Mo, au hasard. Essayé sans effet fiable : cacher plus tard, forcer des images vides, réveiller la page, `display:none`, refaire `put_MemoryUsageTargetLevel`. Ne pas réessayer ces pistes ; la seule sûre serait de fermer WebView2, donc de recharger la carte à chaque ouverture.
- Prochaine action : à la prochaine partie, vérifier dans `vise.log` que la carte 1.1.5 est chargée et s'ouvre.

# 1.1.4 • 24 décembre 2026, étiquette `v1.1.4`

Demande de Litchy : plus d'icône Leonida Atlas dans le téléphone, Atlas Menu ouvre déjà la carte. L'icône est retirée quand Atlas Menu se signale (`atlas_menu.hello`) ; sans lui elle reste, sinon un joueur à la manette n'ouvrirait plus la carte. Posée au plus tôt après 5 s, pour laisser Atlas Menu se signaler avant. Publiée directement à la demande de Litchy, sans essai en jeu. Test avec un faux téléphone : `tests/phone`, lancé par `tests/luau.sh`.
- Prochaine action : à la prochaine partie, vérifier dans `vise.log` l'absence de « Icône prête ».
- Le 24 décembre à 15:06, `leonida_atlas.luau` (rc.2) était dans `scripts/.disabled` de VODKA : la carte ne s'ouvre pas tant qu'il y est.

# 1.1.3 • 24 décembre 2026, étiquette `v1.1.3`

Code de la rc.2 renuméroté (bridge.js, web.c, leonida_atlas.luau) et recompilé : `LeonidaWeb.asi` `d5da913d`, pas essayé en jeu lui-même. Tests repassés sur cette version : 9 natifs, 11 suites navigateur dont la matrice (240 cas, 0 échec), Luau 30/30. Textes, `NOTES-1.1.3.md` et paquet `Leonida-Atlas-1.1.3.zip` (Bureau) prêts.
- Publiée avec l'accord de Litchy. Liste d'Atlas Menu à jour.
- Essai du 24 décembre à 01:00 : rc.2 chargée avec tous les mods, aucune erreur.

# 1.1.3-rc.2 • 24 décembre 2026 (installée avec accord, essayée en jeu)

`LeonidaWeb.asi` `51144F15`. Écran gris uni à la première ouverture d'une partie (1 image en 1.1.2, 4 en rc.1). WebView2 peint sa toute première surface en `#121212` opaque, pendant 60 ms environ, même avec un fond transparent.
- Reproduit hors du jeu avec `tests/native/flash_test.c` (manuel, petite fenêtre en bas à droite de l'écran), en gelant 0,3 s les processus de dessin quand la page se dit prête (`f.exe <dossier> nom 0 1 e`) : 6 fois sur 8, autant avec l'ancienne carte qu'avec rc.1. L'allégement n'en est pas la cause.
- Correction : à la première ouverture seulement, la vue est montrée à côté de la zone du jeu (`asideUntil` dans `web.c`), puis mise en place quand la page envoie `V`, 150 ms après son premier dessin, ou au bout de 1 s. Coût hors du jeu : 171 ms au lieu de 78 ms, une fois par partie.
- Résultat : 0 gris sur 16 passages forcés et 2 normaux. Mémoire identique à rc.1 : 63 Mo de VRAM après le chargement, 58 à 70 Mo carte fermée.
- Écarté : page déclarée claire, fond transparent redonné avant l'affichage (gris toujours là) ; affichage caché pendant le chargement (gris parti, mais 159 à 310 Mo de VRAM gardés dans 9 passages sur 12) ; vue de 16 px (un morceau de page visible).
- Limite : si le premier affichage dépasse 150 ms sur un PC lent, un reste de gris est possible.
- Retour arrière dans VODKA : `../Outils/sauvegardes/2026-12-24_003913_728`.
- Essai du 24 décembre à 00:40 (vidéo `2026-12-24 00-39-41`, journaux `../Outils/parties/2026-12-24_004240`, mesure `memoire-2026-12-24_003922.csv`) : première ouverture à 67,8 s sans gris, première demande -> affichage 141 ms, les suivantes 62 à 125 ms, aucune erreur.
- **Ouvert, pas nouveau** : après des ouvertures de moins d'une seconde environ, la VRAM n'est pas toujours rendue. En jeu, 56 Mo après une fermeture, puis 236 Mo encore 60 s après la dernière. Hors du jeu, rc.1 et rc.2 donnent 57 à 285 Mo selon les passages. Cacher la vue après 1 s ou 3 s au lieu de 120 ms n'aide pas. Cause non trouvée.

# 1.1.3-rc.1 • 23 décembre 2026 (installée avec accord, essayée en jeu)

Allégement de la carte fermée, demandé par Litchy. `emptyMap` et `refillMap` dans `bridge.js` : les deux canvas sont vidés à la fermeture, et rien ne les recrée avant la réouverture. `web.c` cache la vue 120 ms plus tard, car une page cachée ne libère plus sa mémoire graphique ; pendant ce délai la page est transparente (`la-closed`). `saveMemory` règle `put_MemoryUsageTargetLevel` (ICoreWebView2_19, absent des vieux WebView2 : comportement d'avant). `TrySuspend` écarté : gain presque nul et tournées arrêtées.
- Mesures hors du jeu, vrai module, 2560x1440, carte fermée (avant puis après) : RAM 401 à 429 Mo puis environ 280 Mo ; VRAM 322 puis 58 Mo après une ouverture de 1 s, 119 à 141 puis 58 à 73 Mo après 3 s, 133 à 136 puis 95 à 183 Mo mesurée 2,5 s après 8 s d'ouverture. La VRAM peut mettre une dizaine de secondes à redescendre.
- Réouverture 46 ms au lieu de 31 ms, première ouverture 125 ms dans les deux cas. Carte ouverte : même mémoire à peu près, pic passager parfois plus haut (594 Mo contre 417).
- Tests : `memory.cjs` (nouveau), `tests/native/memory_test.c` (nouveau, manuel, demande WebView2 ; l'ancien code y échoue).
- Retour arrière du code : `../Outils/sauvegardes/atlas-carte-avant-allegement` ; dans VODKA : `../Outils/sauvegardes/2026-12-23_235110_113`.
- Essai du 23 décembre à 23:52 (vidéo `2026-12-23 23-53-11`, journaux `../Outils/parties/2026-12-23_235659`, mesure `memoire-2026-12-23_235119.csv`) : carte fermée depuis plus de 10 s, 283 à 312 Mo réservés et 58 à 82 Mo de VRAM, contre 467 à 478 et 213 à 266 à la partie de 23:10. Ouvertures en 78 à 188 ms, aucune erreur de la carte. Tournée suivie carte fermée : 10,59 à 9,67 km.
- Écran gris uni à la première ouverture : corrigé en 1.1.3-rc.2, voir plus haut.

# 1.1.2 • 23 décembre 2026, étiquette `v1.1.2`

Essai en jeu de la rc.1 par Litchy : VODKA 0.9.0, VISE 0.9.7, 2 ouvertures (F8 et téléphone), manette utilisée, aucune erreur ; le journal ne dit pas quels boutons. Différence avec la rc.1 : L1 et R1 ne changent plus d'onglet pendant le tracé d'un itinéraire, car cela effaçait les points. Publiée avec l'accord de Litchy sans essai en jeu du code final. Notes : `NOTES-1.1.2.md`. Non revérifiés : tournées, GPS, manette Xbox.

# 1.1.2-rc.1 • 23 décembre 2026

Demande du testeur externe : L1 et R1 pour changer d'onglet (`turnTab` dans `bridge.js`, test dans `pulse.cjs`).

# 1.1.1 • 22 décembre 2026, étiquette `v1.1.1`

Code de la rc.2 renuméroté. Notes : `NOTES-1.1.1.md`. Essai en jeu de la rc.2 par Litchy (asi 65ddf750) : 6 ouvertures, aucun démarrage à froid, première à 125 ms, aucune erreur. Non revérifiés en jeu : tournées, GPS, manette Xbox, VISE autre que 0.9.1.

# 1.1.1-rc.2 • 22 décembre 2026

Essai en jeu de la rc.1 par Litchy : zoom jugé fluide, 41 ouvertures, aucune erreur, souris toujours rendue. Première ouverture à froid (1219 ms), les suivantes de 47 à 156 ms. Cause dans le code : `retryWarm` comptait les refus « jeu pas au premier plan » parmi ses 3 essais. Que le jeu était en arrière-plan ce jour-là n'est pas prouvé par le journal.

# 1.1.1-rc.1 • 22 décembre 2026 (branche `zoom-molette`, non publiée)

Retour du testeur externe sur la 1.1.0 : souris presque parfaite, zoom et dézoom encore imparfaits. Il est indisponible ; on ignore s'il parle de la molette ou de la manette. Seul défaut prouvé et corrigé : le saut de la molette (`glideZoom` dans `bridge.js`, test dans `padhold.cjs`). Mesuré dans Chrome, 2560x1440 : 9 images dessinées pour 8 crans avant, 76 à 133 après, avec 1 à 3 images de 25 à 40 ms sur les premiers essais. Ensuite, `draw()` dans `Atlas.html` n'écrit plus la barre d'échelle ni la région sans changement (12,5 à 7,1 ms par image, 6 mesures chacun, processeur ralenti 4 fois) ; cela vaut aussi pour la manette. Pas encore essayé en jeu.

# 1.1.0 • 22 décembre 2026

Publiée sur GitHub, étiquette `v1.1.0`. Le README public de la 1.0.0 (Discord, captures) a été écrasé par celui du paquet privé dans cette étiquette, puis rétabli sur `main`. Toujours partir du README de `main`.

Code de la rc.2 (asi 33ba4706) renuméroté 1.1.0. Notes : `NOTES-1.1.0.md`. Non revérifiés en jeu : tournées, GPS, manette Xbox, VISE autre que 0.9.1. Base : sources 1.1.0-rc.1 (commit d'import `deb2084`). Recompilée sans changement, elle donne le binaire livré à l'horodatage près.

- **Fait** : quatre mesures dans vise.log à la fermeture (`Souris perdue`, `reprise`, `dernier mouvement`, `fermeture`), en ms depuis la demande d'ouverture. Fichiers : `mouse.h`, `web.c`, `mouse_test.c`.
- **Établi hors jeu** : `rawinput_repro.c`, 3 essais sur 3. Quand un autre composant reprend le Raw Input, DirectInput ne lit plus rien ; `Acquire` seul ne le récupère pas, `Unacquire` puis `Acquire` oui. À la fermeture, plus personne ne reçoit la souris.
- **Observé dans launcher.log.1** (VODKA 0.8.1) : prise par `DIEmWin` dans 3 sessions sur 7, reprise par la fenêtre du jeu 0,02 à 0,75 s après.
- **Prouvé en jeu** (VODKA 0.9.0, VISE 0.9.1, deux machines) : perte 0,5 à 1,3 s après l'ouverture, reprise rare. Sur 4 ouvertures, le dernier mouvement tombe 0 à 63 ms avant la perte détectée, bien avant la fermeture.
- **Testeur externe** (Atlas 1.0.0, VODKA 0.8.1, VISE 0.9.1, sortie 2560x1440, HDR, XeSS 2x, manette Xbox, télé) : souris perdue par VODKA dans 3 sessions sur 4, reprise par la fenêtre du jeu 0,08 à 0,46 s après. Dans l'une, F8 précède la perte de 0,41 s. Ses journaux ne disent pas si le curseur était bloqué à ce moment. F8 y change aussi le recentrage de la caméra en véhicule (conflit confirmé).
- **Sa vidéo** (464x832, télé filmée) : zoom et déplacement répondent, marqueurs très petits, curseur non discernable. La RC1 agrandit déjà la légende et permet des marqueurs à 200 %, mais leur taille par défaut reste la même. Il ne l'a pas essayée.
- **Tests** : 8 natifs et 9 navigateur réussis sous Windows. Luau non exécuté. Aucun essai en jeu de cette version.
- **F8** : VODKA change et enregistre le mode de recentrage à la réception du message F8 sur la fenêtre du jeu (code 0.8.1 et 0.9.0). `dropF8` dans `web.c` retire ce seul message sur le fil de cette fenêtre, du préchargement à l'arrêt du module. VISE lit la touche par `GetAsyncKeyState`, donc Atlas la voit toujours. Test : `f8_test.c` (Windows). Limite : un F8 avant le préchargement atteint encore VODKA.
- **Paquet de diagnostic** : `Leonida-Atlas-Diagnostic-Souris.zip` (hors dépôt), patch RC1 avec le nouveau `LeonidaWeb.asi`, à poser sur une 1.0.0 publique. Affiche toujours « 1.1.0-rc.1 » dans vise.log, se reconnaît à la ligne `Souris fermeture`. Ctrl+M coupe les mesures. Pas encore essayé en jeu.
- **Correctif souris** : `watchOwner` relâche DirectInput dès la perte (250 ms minimum entre deux essais), `relative` le réacquiert. `stop` rend l'enregistrement au premier propriétaire, ou à son remplaçant si sa fenêtre est détruite. Restitution vérifiée 3 fois sur 3 par `rawinput_repro.c`. **Validé en jeu** par Litchy (VODKA 0.9.0, VISE 0.9.1, 12 ouvertures) : 11 pertes, 11 reprises en 62 à 63 ms, et VODKA n'abandonne plus son fil souris.
- **Correctif zoom manette** : `pause()` dans `bridge.js` remplace `reset()` pour les simples retards (image figée > 250 ms, paquet > 450 ms, bilan > 900 ms, changement de source, attente du script). Cinq coupures reproduites par `tests/padhold.cjs`. Le journal ne dit pas laquelle survient en jeu. Litchy ne signale plus de blocage ; à confirmer par le testeur, manette Xbox.
- **F8** : correctif validé en jeu par Litchy, le réglage caméra ne change plus.
- **Ouvert** : saccades du zoom en jeu (dessin d'Atlas mesuré à 0,6 ms en 2560x1440 dans Chrome, donc pas en cause hors jeu) ; souris bloquée dans le menu F10 de VODKA, signalement à préciser, ce menu lit le curseur Windows et non le Raw Input.
- **Audit et corrections rc.2** : voir CHANGELOG. Code en 1.1.0-rc.2, compilé et installé dans VODKA 0.9.0 (asi 3917e944), pas encore essayé en jeu. Retour arrière : `Sauvegarde-VODKA-2026-12-22/avant-rc2`, profil compris.
- **Clavier** : `tick` dans `web.c` renouvelle la demande à chaque image, après le pont VISE qui l'efface (ordre d'enregistrement, lu dans VISE 0.9.1). Échéance de 250 ms si Atlas se fige. Simulé par `keys_test.c`, à prouver en jeu.
- **Plantage WebView2** : `webfail_test.c` tue un vrai processus WebView2, état -11 obtenu. Manuel, demande `WebView2Loader.dll`.
- **Tests** : 9 natifs, 10 navigateur et 28 Luau réussis sous Windows. L'hôte Luau est compilé depuis VISE 0.9.1 et Luau 3d91c9d avec Zig, dans `.tools/vise-0.9.1` (local, hors Git), avec un petit remplaçant de `std::atomic_ref`. Il se termine par une erreur mémoire quand un test échoue, le verdict affiché reste lisible.
- **Mods voisins** : recherche faite, voir `docs/REFERENCES.md`.
- Le testeur externe n'est plus disponible. Aucune manette Xbox essayée avec la rc.2.
- **Essai en jeu de la rc.2 (asi 3917e944)** : aucun problème signalé au clavier ni à la fermeture. Zoom manette encore coupé par la souris (seuil de 24 pas trop bas, relâchement exigé). Après un spam de F8, VODKA a abandonné son fil souris (`reclaims=3`), à-coups pendant environ 30 s puis images régulières.
- **Corrigé ensuite, installé (asi 33ba4706), pas encore essayé en jeu** (retour arrière : `Sauvegarde-VODKA-2026-12-22/avant-rc2-zoom`) : zoom et souris en même temps (`physical` dans `bridge.js`), restitution surveillée 1,5 s après fermeture (`keepOwner` dans `mouse.h`).
- **Essai en jeu de l'asi 33ba4706** : aucun problème signalé. 90 ouvertures en F8, VODKA n'a jamais abandonné son fil souris (`reclaims` absent, contre 3 avant). À-coups de 66 à 121 ms pendant les ouvertures rapides, images régulières ensuite. Manette utilisée dans une seule ouverture.
- **Ouvert** : deux curseurs aperçus une fois, cause non prouvée. Hypothèse : flèche Windows visible un instant à l'ouverture ou à la fermeture.
- **Relecture finale** : import d'un fichier piégé contrôlé, aucun défaut bloquant.
- **Suite** : retours des utilisateurs sur GitHub, puis RC3.

# Atlas 1.1.0-rc.1 • 21 décembre 2026

Copie de test privée fondée sur le tag public v1.0.0. Le commit e0b0319 de main inclut AGENTS.md. Les 14 fichiers principaux locaux comparés au tag correspondent avant changements. Les sommes de contrôle de l’ancien dossier de travail étaient périmées, elles sont recalculées pour chaque paquet. Aucun changement GitHub.

## Matrice VISE

| SDK | ABI | Vérification |
|---|---|---|
| 0.8.0 | 1.8 | En-tête C |
| 0.9.0 | 1.10 | En-tête C |
| 0.9.1 | 1.10 | En-tête C, référence historique du jeu |
| 0.9.5 | 1.10 | En-tête C et filtre GameInput isolé |

Les quatre tables mesurent 240 octets sur x64. Les trois pointeurs utilisés sont à 104, 112 et 120 octets. Profil natives.1.0.2.1.json identique dans les quatre tags. Les versions ultérieures restent à vérifier. Aucune validation en jeu de cette RC. Un numéro mineur supérieur est accepté si la table est compatible. Nouvelle version majeure refusée.

## Suite

Voir CHANGELOG et NOTICE-Atlas. Les essais navigateur sont bloqués par le binaire Chromium manquant. Hôte VISE Luau absent. Vérifier en priorité la première ouverture et la restitution des entrées en jeu avec et sans Frame Generation, GameInput et SDL3, VODKA 0.8.1 puis 0.8.0. Mesurer les temps de rendu et la mémoire. Glitch du testeur et interactions involontaires non reproduits. Pas de modification de la pause du jeu. Droits des ressources tierces à confirmer.

