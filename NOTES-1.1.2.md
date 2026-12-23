# Leonida Atlas v1.1.2

A small controller update. Your progress is kept.

## What's new

- **L1 / R1 (LB / RB)** now switch between Map, My places, Progress and Tours.
- **Right stick:** scrolls the main panel and the tour list, with the cursor over them. L1 / R1 no longer scroll there. They still scroll in other windows and while you draw a path.

New to Atlas or coming from an older version? See also the [1.1.1](https://github.com/Litchy88/Leonida-Atlas/releases/tag/v1.1.1) and [1.1.0](https://github.com/Litchy88/Leonida-Atlas/releases/tag/v1.1.0) notes.

## Requirements

- Windows x64 and Microsoft Edge WebView2 Runtime
- VODKA: tested in game with 0.9.0, designed for 0.8.0 and later
- VISE: tested in game with 0.9.1 and 0.9.7

## Installation

1. Upgrading? Export your Atlas progress first and back up your current Atlas files.
2. Close the game and VODKA, then extract `Leonida-Atlas-1.1.2.zip`.
3. Copy `plugins` and `scripts` into the folder that contains `vodka.exe`.
4. Launch the game and press **F8**.

## Known limits

- Tours, GPS and Xbox controllers were not rechecked in game for this version.
- Opening and closing Atlas many times in a row can cause short stutters.

Please report problems in [Issues](https://github.com/Litchy88/Leonida-Atlas/issues) with your Atlas, VODKA and VISE versions, your input device, and the `[Atlas Web]` lines from `vise.log`. Remove personal paths first.

Original code is MIT. Third-party resources keep their own licenses, see `Documentation/CREDITS.txt`.

---

**En français :** petite mise à jour pour la manette. L1 et R1 (LB et RB) passent d'un onglet à l'autre : Carte, Mes lieux, Progression et Tournées. Le stick droit fait défiler le panneau principal. Exporte ta progression, ferme le jeu, puis copie `plugins` et `scripts` dans le dossier de `vodka.exe`. Testé en jeu avec VODKA 0.9.0, VISE 0.9.1 et 0.9.7. Les tournées, le GPS et la manette Xbox n'ont pas été revérifiés en jeu.
