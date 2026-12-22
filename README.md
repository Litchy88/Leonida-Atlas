# Leonida Atlas

**An interactive in-game map for GTA VI single-player on Windows x64.** Open Atlas from the in-game phone or press **F8**. Browse places, plan tours and choose which stops to send to the game's GPS. The interface is available in English and French.

## Version 1.1.0 · Windows x64

[Installation en français](INSTALLATION.txt) · [English instructions](INSTALL-EN.txt) · [Test status and limitations](PROJECT_STATE.md) · [Changes](CHANGELOG.md)

Use **Leonida-Atlas-1.1.0-Windows-x64.zip** for installation. The source archive contains the map interface, plugin source, scripts and tests. The photos and WebView2 loader are separate runtime assets supplied in the full package. There is no separate Atlas executable.

Checked in game on VODKA 0.9.0 with VISE 0.9.1, keyboard, mouse and a DualSense over USB. Tours, GPS and Xbox controllers have not been rechecked in game for this version. Upgrading from 1.0.0: see [NOTICE-Atlas.txt](NOTICE-Atlas.txt).

## What you can do

- Search places, filter the map, save favorites and add private markers.
- Mark a point in Atlas or send it to the game's GPS.
- Prepare and resume tours. Confirm stops yourself, skip one or pause the tour.
- Adjust the floating window, opacity, HDR/SDR brightness and tour tracker.
- Keep a personal checklist and follow the story with spoiler protection.

Progress is local and manual. **Import** restores an Atlas export. A GTA save does not populate the checklist. Community counts and translated mission titles may differ from the game.

## Requirements

- Windows x64 with a working single-player setup. Tested with **VODKA 0.9.0** and **VISE 0.9.1**, designed for VODKA 0.8.0 and later, with `vise-luau.asi`.
- [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/) for Windows x64. Atlas uses WebView2 inside the game. No separate Atlas program needs to run.

The game, launcher, VISE and WebView2 Runtime are separate downloads.

## Installation

1. If upgrading, export your Atlas progress. Close the game and VODKA. Back up your Atlas files, `scripts\.data` and `%LOCALAPPDATA%\LeonidaAtlasInGame` outside the launcher folder.
2. Extract the ZIP to a temporary folder. Merge **plugins** and **scripts** into the folder containing **vodka.exe**. Replace only Atlas files. Keep **Documentation** and its **source** folder outside the game.
3. Check the paths below. The plugin and Luau script in bold must come from the same release.

   - **`plugins\LeonidaWeb.asi`**
   - `plugins\Leonida\Atlas.html`, `WebView2Loader.dll` and `images\` in the same folder
   - **`scripts\leonida_atlas.luau`**
   - `scripts\atlas\` and `scripts\lib\atlas_radar0.luau` through `atlas_radar4.luau`

4. Refresh **Mods** in VODKA. Enable VISE, **vise-luau.asi**, **LeonidaWeb.asi** and **leonida_atlas.luau**. Keep one copy of each Atlas entry.
5. Start a game and press **F8** or open **Leonida Atlas** on the phone. Click the **HDR / SDR / Auto** percentage to choose **English** or **Français**. Automatic mode follows English WebView2 locales and defaults to French otherwise.

## Controls

| Action | Default |
| --- | --- |
| Open or close Atlas | F8 or the phone icon to open |
| Confirm / skip a tour stop | F1 / F2 (F11 with vise-mnk loaded) |
| Pause or resume a tour | F3 |
| Emergency close | F12 |
| Move pointer / pan map or scroll menus | Left stick / right stick |
| Confirm / back | Cross / Circle or A / B |
| Close Atlas | Hold Circle or B for 0.7 seconds |
| Zoom / scroll panels | Triggers / shoulder buttons |

Keyboard and mouse have priority. Release the sticks, triggers and buttons before switching back to the controller. Check custom shortcuts after upgrading. Explicit keyboard bindings are retained. The default switches to F11 when the loaded module is named `vise-mnk.asi`. An explicit F2 binding may still toggle camera lock. Text entry requires a keyboard.

## Display

Open **HDR / SDR / Auto → Window, HDR and opacity** to find **Display**. Automatic scaling follows the available space. Turn it off to choose 75–200%. Reset restores automatic mode and the 100% manual value. Use the window presets or double-click the handle to switch between full and floating layouts. The map zoom and the tour tracker's own size setting remain separate.

In the standalone interface, open `plugins/Leonida/Atlas.html` next to its images folder in a recent Chromium browser. Use the settings gear for display preferences. Game integration requires the plugin. Browser storage and the in-game WebView profile are separate.

## Uninstall

Close the game and launcher. Remove only `plugins/LeonidaWeb.asi`, `plugins/Leonida/`, `scripts/leonida_atlas.luau`, `scripts/atlas/` and the five `scripts/lib/atlas_radar0.luau` through `atlas_radar4.luau` files. Keep `scripts/.data` and the WebView2 profile for reinstalls. Restore your backup for a rollback. Leave other mods and shared runtimes in place.

## Troubleshooting

- **File conflict** — Check `plugins\.disabled` and `scripts\.disabled`. Move duplicate Atlas files to your external backup and refresh Mods. Leave other mods intact.
- **No map** — Check both enabled Atlas entries, the WebView2 Runtime and the file paths. The matching HTML file and loader must be in `plugins\Leonida`. An older desktop copy is no longer loaded.
- **Input conflicts** — If VODKA handles mouse and keyboard, try disabling `vise-mnk.asi` while keeping `vise-luau.asi` enabled. If the character reacts, release all controls and close Atlas with F8. Test in a safe area. Controller isolation depends on the input backend.
- **Tracker missing** — Enable the in-game tracker during an active tour. To move it, enable its Atlas preview and unlock it. When VISE drawing is unavailable, the fallback overlay may look slightly different or be absent from game-only capture. Try borderless mode.
- **Reporting a bug** — Include the mod, VISE and VODKA versions, input device, action and approximate time. Share relevant `[Atlas Web]` lines from `vise.log` after removing personal paths.

## Source and credits

The source package includes the plugin sources in `Documentation/source`. Build with Python 3 and Zig 0.13 using `python build.py` from that folder. The output goes to `plugins/LeonidaWeb.asi`. See [the build and test instructions](BUILD.md). The shipped Luau script is in `scripts`.

Thanks to [ShikoMT](https://github.com/ShikoMT/leonida-map-gtavi), [VISE](https://github.com/letilav0/VISE) and their contributors. Map data adapted from [Open GTA 6 Map](https://github.com/fbritoferreira/gta6) and [GTADB](https://github.com/rolux/gtadb.org) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), with additional guide material from [Jean Ropke](https://jeanropke.github.io/GTAVIMap/). Changes include translation, merging, filtering and coordinate conversion.

Independent fan project. Rockstar Games and Take-Two are not affiliated with this project. Game images and trademarks belong to their respective owners. See `Documentation/CREDITS.txt` and the bundled license files for attribution and third-party terms.
