# Leonida Atlas v1.1.1

A smoothness update. Your progress is kept.

## What's new

- **Mouse wheel:** each notch now zooms smoothly instead of jumping 38% in one frame.
- **Lighter map:** zooming and moving need less work per frame, with mouse or controller.
- **First F8:** Atlas no longer gives up preloading when you switch to another window while the game loads. In our test, the first opening took 0.13 s instead of 1.2 s.

New to Atlas or coming from 1.0.0? See also the [1.1.0 notes](https://github.com/Litchy88/Leonida-Atlas/releases/tag/v1.1.0).

## Requirements

- Windows x64 and Microsoft Edge WebView2 Runtime
- VODKA: tested in game with 0.9.0, designed for 0.8.0 and later
- VISE: tested in game with 0.9.1

## Installation

1. Upgrading? Export your Atlas progress first and back up your current Atlas files.
2. Close the game and VODKA, then extract `Leonida-Atlas-1.1.1.zip`.
3. Copy `plugins` and `scripts` into the folder that contains `vodka.exe`.
4. Launch the game and press **F8**.

## Known limits

- Tours, GPS and Xbox controllers were not rechecked in game for this version.
- Opening and closing Atlas many times in a row can cause short stutters.

Please report problems in [Issues](https://github.com/Litchy88/Leonida-Atlas/issues) with your Atlas, VODKA and VISE versions, your input device, and the `[Atlas Web]` lines from `vise.log`. Remove personal paths first.

Original code is MIT. Third-party resources keep their own licenses, see `Documentation/CREDITS.txt`.

---

**En français :** mise à jour de fluidité. Le zoom à la molette est progressif, la carte demande moins de calcul à la souris comme à la manette, et le premier F8 reste rapide même si tu changes de fenêtre pendant le chargement. Exporte ta progression, ferme le jeu, puis copie `plugins` et `scripts` dans le dossier de `vodka.exe`. Testé en jeu avec VODKA 0.9.0 et VISE 0.9.1. Les tournées, le GPS et la manette Xbox n'ont pas été revérifiés en jeu.
