# Leonida Atlas v1.1.3

A lighter map. Your progress is kept.

## What's new

- **Less memory once the map is closed:** about 145 MB of RAM and 50 to 260 MB of video memory are given back, depending on how long the map was open (measured outside the game at 2560×1440). Tours keep running.
- **No more grey screen** the first time you open the map. That first opening takes about 0.1 s longer, once per session.
- **[Atlas Menu](https://github.com/Litchy88/Atlas-Menu)**, an optional shared menu, can open the map. [VI Speedometer](https://github.com/Litchy88/VI-Speedometer) hides while the map is open.

Coming from an older version? See also the [1.1.2](https://github.com/Litchy88/Leonida-Atlas/releases/tag/v1.1.2) and [1.1.1](https://github.com/Litchy88/Leonida-Atlas/releases/tag/v1.1.1) notes.

## Requirements

- Windows x64 and Microsoft Edge WebView2 Runtime
- VODKA: tested in game with 0.9.2, designed for 0.8.0 and later
- VISE: tested in game with 0.9.7

## Installation

1. Upgrading? Export your Atlas progress first and back up your current Atlas files.
2. Close the game and VODKA, then extract `Leonida-Atlas-1.1.3.zip`.
3. Copy `plugins` and `scripts` into the folder that contains `vodka.exe`.
4. Launch the game and press **F8**.

## Known limits

- After opening the map for less than a second or so, part of the video memory may not be given back right away.
- GPS and Xbox controllers were not rechecked in game for this version.
- The game was played with the release candidate. Only the version number changed since.

Please report problems in [Issues](https://github.com/Litchy88/Leonida-Atlas/issues) with your Atlas, VODKA and VISE versions, your input device, and the `[Atlas Web]` lines from `vise.log`. Remove personal paths first.

Original code is MIT. Third-party resources keep their own licenses, see `Documentation/CREDITS.txt`.

---

**En français :** la carte libère de la mémoire une fois fermée, environ 145 Mo de RAM et 50 à 260 Mo de mémoire graphique, et l'écran gris de la première ouverture a disparu. Exporte ta progression, ferme le jeu, puis copie `plugins` et `scripts` dans le dossier de `vodka.exe`. Testé en jeu avec VODKA 0.9.2 et VISE 0.9.7. Le GPS et la manette Xbox n'ont pas été revérifiés en jeu.
