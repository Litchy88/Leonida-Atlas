# Historique

## 1.1.6 • 29 décembre 2026

- Carte : 962 lieux ajoutés, dont 888 avec photo, et 28 retirés, d’après Open GTA 6 Map au 29 décembre 2026. Elle en compte 11 108. Le radar suit la même liste.
- Decks cibles de Bret : type corrigé, 13 ajoutés, dans la catégorie des animaux spéciaux.
- Les numéros des anciens lieux ne changent pas : progression, notes et tournées sont gardées.

## 1.1.5 • 29 décembre 2026

- Carte préchargée mais jamais ouverte : elle n'est plus dessinée d'avance. Mesuré hors du jeu en 2560x1440 : environ 270 Mo de mémoire réservée au lieu de 555 à 919. La première ouverture prend environ 0,1 s de plus, une fois par partie.

## 1.1.4 • 24 décembre 2026

- Avec Atlas Menu installé, l'icône Leonida Atlas n'apparaît plus dans le téléphone : la carte s'ouvre depuis le menu ou avec F8. Sans Atlas Menu, l'icône reste.

## 1.1.3 • 24 décembre 2026

- Carte fermée : les images sont libérées et WebView2 passe en mode économe. Mesuré hors du jeu en 2560x1440 : environ 145 Mo de RAM et 50 à 260 Mo de mémoire graphique en moins, selon la durée d'ouverture. Les tournées continuent.
- Première ouverture : plus d'écran gris passager. WebView2 le peint à son tout premier affichage : la carte se met en place juste après. Cette ouverture prend environ 0,1 s de plus, une fois par partie.
- Atlas Menu peut ouvrir la carte et savoir si elle est ouverte.

## 1.1.2 • 23 décembre 2026

- Manette : L1 et R1 (LB et RB) passent d'un onglet à l'autre, Carte, Mes lieux, Progression et Tournées. Ils ne font plus défiler le panneau principal ni la liste des tournées : le stick droit le fait. Dans les autres fenêtres, et pendant le tracé d'un itinéraire, ils défilent comme avant.

## 1.1.1 • 22 décembre 2026

- Premier F8 : si le jeu n'était pas au premier plan pendant son chargement, Atlas abandonnait son préchargement après environ 6 secondes et la première ouverture prenait 1 à 2 secondes. Il attend maintenant le retour au jeu.
- Molette : chaque cran zoome sur plusieurs images au lieu d'un saut de 38 % en une seule. Le total par cran ne change pas. Avec l'option Windows qui réduit les animations, le zoom reste immédiat.
- Zoom et déplacement, souris ou manette : la barre d'échelle et le nom de région ne sont plus réécrits quand ils ne changent pas. Mesuré dans Chrome, processeur ralenti 4 fois : 12,5 à 7,1 ms par image en moyenne pendant un zoom.

## 1.1.0 • 22 décembre 2026

- Progression : un lieu ou une catégorie inconnus de cette version sont ignorés, le reste est conservé. Avant, toute la sauvegarde était rejetée puis écrasée. Une sauvegarde illisible ou incomplète est copiée sous un nom terminé par `.secours` dans le stockage local.
- Export et import : les tournées, le journal et les touches voyagent avec la progression. Les anciens exports restent acceptés et ne touchent pas aux tournées présentes.
- Manette : bouger la souris ne coupe plus le zoom ni le stick, et ne les empêche plus de démarrer. Un clic, la molette ou une touche gardent la priorité.
- Fermetures rapides : la souris est rendue au traitement rapide de VODKA, qui l'abandonnait jusqu'au redémarrage après trois fermetures rapprochées.
- Clavier : quand la carte est au premier plan, les touches sont cachées au jeu par le pont ViceHook de VISE. Sans ce pont, rien ne change.
- Page WebView2 interrompue : Atlas se ferme avec un message, F8 le relance.
- Suivi de tournée en anglais : « Free » et point décimal, comme dans la carte de secours.
- Réglage des touches : F5 et F6 signalées comme utilisées par VODKA.
- Diagnostic souris dans vise.log : perte, reprise, dernier mouvement et fermeture.
- Souris : Atlas la reprend quand VODKA la lui retire carte ouverte, au plus quatre fois par seconde, puis rend l'enregistrement d'origine au jeu à la fermeture.
- Manette : une image figée, un paquet ou un bilan en retard mettent la navigation en pause au lieu d'exiger de relâcher la gâchette ou le stick. La perte de protection, le débranchement et l'usage de la souris l'exigent toujours.
- Lecture du backend gameinput de VISE 0.9.5 en plus de sdl3. Non essayée en jeu.
- Taille des icônes réglable jusqu'à 200 %.
- F8 ne change plus le recentrage de la caméra en véhicule de VODKA quand Atlas est chargé. Le réglage reste dans VODKA, F10 puis Controls.
- Tests natifs utilisables sous Windows et reproduction isolée du conflit Raw Input.

## 1.1.0-rc.1 • Test privé

- Lecture du backend gameinput de VISE 0.9.5 en plus de sdl3. Priorité inchangée de la lecture Sony directe, restrictions du mode strict conservées.
- Suppression du second échantillonnage DirectInput qui pouvait absorber un mouvement.
- Aide manette proportionnelle à la taille de l’interface. Réglage existant des marqueurs étendu à 200 %, sans changement des préférences antérieures.
- Molette en butée dans Atlas intégré : évite une demande de rendu inutile. Gains non mesurés.
- SDK C 0.9.5 et tests de compatibilité supplémentaires. Voir PROJECT_STATE dans les sources.

## 1.0.0 · 21 décembre 2026

Première numérotation publique, après les essais privés 1.1.0 à 1.1.4.

### Affichage

- Ajout des modes automatique et manuel de 75 à 200 %, avec sauvegarde locale et réinitialisation indépendante des profils de progression.
- Adaptation des barres, panneaux, fiches, menus et infobulles à la surface disponible dans Atlas. Les boutons compacts utilisent les pictogrammes existants.
- La fiche d’un lieu utilise les coordonnées de la carte, même lorsque la fenêtre est décalée. La géométrie suit les changements de DPI et les redimensionnements. Le canevas conserve la caméra et évite les réallocations à dimensions et densité identiques.
- Suivi de tournée ajusté pour les grandes résolutions. Les réglages de taille et de position du suivi restent indépendants.

### Application en jeu

- Première recherche du joueur après 0,5 s de temps script. Un seul préchargement quand il devient disponible. Réutilisation du contrôleur WebView2 entre ouvertures.
- Chargement de la page et du chargeur livrés avec le plugin. Les anciennes installations de bureau pouvaient masquer la page mise à jour.
- Notification du déplacement de la fenêtre parente et détection de changement d’échelle par WebView2 lorsque Controller3 est disponible. Vérification du rectangle de confinement avant restitution.
- F1 valide, F2 reporte, F3 suspend ou reprend. Avec vise-mnk.asi chargé, la valeur par défaut de report passe à F11. Les choix explicites sont conservés.
- Conservation de la navigation manette facultative, des protections VISE, du repli souris, du zoom immédiat et du dessin par trames déjà présents dans la base.

La progression reste manuelle. Voir PROJECT_STATE.md pour les essais réalisés et les limites.
