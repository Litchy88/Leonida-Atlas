# Historique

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
