# Leonida Atlas v1.1.5

Lighter in memory from the moment the game starts. Your progress is kept.

## What's new

- **Less memory before you open the map.** Atlas loads in the background so it opens quickly, but it no longer draws the map in advance. Until your first opening it now reserves about 270 MB instead of 555 to 919 MB.
- The first opening takes about 0.1 s longer, once per game session. Later openings are unchanged.

Measured outside the game, at 2560×1440. This is system memory; video memory use is about the same.

Coming from an older version? See also the [1.1.4](https://github.com/Litchy88/Leonida-Atlas/releases/tag/v1.1.4) and [1.1.3](https://github.com/Litchy88/Leonida-Atlas/releases/tag/v1.1.3) notes.

## Requirements

- Windows x64 and Microsoft Edge WebView2 Runtime
- VODKA 0.8.0 or later
- VISE 0.9.1 or later

## Installation

1. Upgrading? Export your Atlas progress first and back up your current Atlas files.
2. Close the game and VODKA, then extract `Leonida-Atlas-1.1.5.zip`.
3. Copy `plugins` and `scripts` into the folder that contains `vodka.exe`.
4. Launch the game and press **F8**.

## Known limits

- After opening the map for less than a second or so, part of the video memory may not be given back right away.

Please report problems in [Issues](https://github.com/Litchy88/Leonida-Atlas/issues) with your Atlas, VODKA and VISE versions, your input device, and the `[Atlas Web]` lines from `vise.log`. Remove personal paths first.

Original code is MIT. Third-party resources keep their own licenses, see `Documentation/CREDITS.txt`.

---

**En français :** la carte réserve moins de mémoire vive tant que tu ne l'as pas ouverte : environ 270 Mo au lieu de 555 à 919 (mesuré hors du jeu). La toute première ouverture prend environ 0,1 s de plus. Exporte ta progression, ferme le jeu, puis copie `plugins` et `scripts` dans le dossier de `vodka.exe`.
