# Construire et vérifier Leonida Atlas 1.1.6

## Organisation

- `plugins/Leonida/Atlas.html` contient l’application web, les styles, les données cartographiques embarquées et la gestion de l’affichage. La section `atlas-display` contient les règles de présentation. Le module `atlasDisplay` enregistre les préférences locales.
- `Documentation/source/web.c` pilote le contrôleur WebView2 et les événements de VISE. Les fichiers d’en-tête locaux couvrent la souris, la manette et le suivi. `assets.c` charge les polices et miniatures du suivi natif.
- `Documentation/source/bridge.js` contient l’adaptateur complet, y compris les commandes de manette. `map.json` est intégré au script par la compilation.
- `scripts/leonida_atlas.luau` pilote l’icône du téléphone, les demandes de protection, le GPS et les raccourcis. Les cinq tables `scripts/lib/atlas_radar*.luau` sont lues par ce script.
- `tests/` contient les scénarios automatisés. Exécuter les commandes depuis la racine des sources.

La distribution des sources exclut le binaire compilé, les photos, le chargeur WebView2 et les ressources d’exécution du suivi. Pour un essai en jeu, partir du paquet Windows de même version. Conserver les chemins des ressources.

## Compilation

Python 3 et Zig 0.13.0. L’en-tête VISE 0.9.5 est inclus. Le chemin du compilateur peut être précisé dans la variable d’environnement `ZIG`.

```sh
python3 Documentation/source/build.py
```

Le script fabrique `Documentation/source/obj/boot.h` puis compile la DLL Windows x64 et la copie vers `plugins/LeonidaWeb.asi`. Compiler dans une copie de travail. Ne pas mélanger le plugin avec une ancienne page HTML. Les ressources et la bibliothèque WebView2Loader.dll ne sont pas téléchargées par cette commande.

## Contrôles automatisés

Ces outils servent au développement. Le joueur n’a besoin ni de Node ni de Python.

### Navigateur

Node.js, Playwright et Chromium. Définir `CHROMIUM` si le navigateur n’est pas à l’emplacement Linux par défaut. Les tests chargent la page locale. Les tests du module simulent les messages WebView2.

```sh
node tests/display.cjs
node tests/profile.cjs
node tests/reg112.cjs
node tests/hud112.cjs
node tests/pulse.cjs
node tests/sweep112.cjs
node tests/testlang.cjs
node tests/memory.cjs
node tests/entries.cjs
```

`RESULTS` accepte un chemin JSON pour la matrice d’affichage. `SHOTS` accepte un dossier existant pour les captures du scénario de profil. Pour tester les photos réelles, remettre le dossier images de l’archive complète à côté de la page.

La matrice contrôle la mise en page de 10 résolutions, 4 densités, 2 modes de fenêtre et 3 réglages. Le navigateur mesure les boîtes et alloue les canevas sans peindre la carte pendant cette boucle. Les scénarios distincts de profil et de déplacement gardent le rendu réel de Chromium.

### Composants C

Après compilation, utiliser Linux x86-64 et GCC pour les doubles de test des API Windows.

```sh
sh tests/native/run.sh
```

### Hôte Luau de VISE

Utiliser le programme de test et la bibliothèque Luau construits à partir de VISE 0.9.1. Renseigner les trois chemins dans l’environnement, respectivement le dépôt VISE, son exécutable de test et son plugin Luau de test.

```sh
sh tests/luau.sh
```

Les fonctions natives du jeu sont simulées. Voir le bilan de version et la liste des vérifications en jeu.

Pour reproduire les entrées, le test du suivi rafraîchit la position avant de vérifier la projection. Le test manette pulse.cjs utilise une horloge contrôlée pour les paquets de commande. Les tests de mouvement et les clics du scénario de profil utilisent l’horloge du navigateur. Les signaux de protection de VISE sont factices dans Chromium.

## Contrôles supplémentaires

Après compilation, exécuter `sh tests/native/sdk.sh chemin/vers/vise.h` avec un ou plusieurs en-têtes officiels de VISE. Le test vérifie la disposition des événements et simule le contrôle de version. Exécuter aussi `node tests/controls.cjs` et `python3 tests/backend.py` (liblua5.4 Linux, filtre seul). Générer une nouvelle matrice avec RESULTS=tests/affichage.json.
