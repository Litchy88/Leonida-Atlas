# Leonida Atlas v1.1.0

A reliability update: mouse, controller, keyboard and saved progress.

## What's new

- **Mouse:** Atlas recovers the mouse when VODKA takes it back while the map is open, and returns it properly when you close.
- **Controller:** zooming and moving no longer stop when you touch the mouse or when a frame is late.
- **Keyboard:** typing in Atlas is hidden from the game when VISE's ViceHook bridge is available.
- **F8** no longer changes VODKA's vehicle camera setting.
- **Saved progress:** an unknown place no longer wipes your progress, and unreadable saves are copied before being replaced.
- **Export and import** now include tours, journal and shortcuts. Older exports still work.
- **Crash recovery:** if the map page stops, Atlas closes with a message and F8 reopens it.
- Map icons can be enlarged up to 200%.
- Experimental support for the VISE 0.9.5 GameInput backend.
- English tour tracker fixes.

## Requirements

- Windows x64 and Microsoft Edge WebView2 Runtime
- VODKA: tested in game with 0.9.0, designed for 0.8.0 and later
- VISE: tested in game with 0.9.1

## Installation

1. Upgrading? Export your Atlas progress first and back up your current Atlas files.
2. Close the game and VODKA, then extract `Leonida-Atlas-1.1.0.zip`.
3. Copy `plugins` and `scripts` into the folder that contains `vodka.exe`.
4. Launch the game and press **F8**.

## Known limits

- Tours, GPS and Xbox controllers were not rechecked in game for this version.
- Opening and closing Atlas many times in a row can cause short stutters.

Please report problems in [Issues](https://github.com/Litchy88/Leonida-Atlas/issues) with your Atlas, VODKA and VISE versions, your input device, and the `[Atlas Web]` lines from `vise.log`. Remove personal paths first.

Original code is MIT. Third-party resources keep their own licenses, see `Documentation/CREDITS.txt`.

---

**En français :** mise à jour de fiabilité. La souris, la manette et le clavier sont plus stables, la progression est mieux protégée et l'export contient aussi les tournées. Exporte ta progression, ferme le jeu, puis copie `plugins` et `scripts` dans le dossier de `vodka.exe`. Testé en jeu avec VODKA 0.9.0 et VISE 0.9.1. Les tournées, le GPS et la manette Xbox n'ont pas été revérifiés en jeu.
