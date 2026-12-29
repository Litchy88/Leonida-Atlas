# 🌴 Leonida Atlas — v1.1.6

[![Discord](https://img.shields.io/badge/Discord-Join%20our%20community-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.gg/y5n4WAd8M)

**An interactive in-game map and progression companion for GTA VI, powered by VODKA, VISE and WebView2.**

Leonida Atlas is designed to provide a modern, immersive and customizable way to explore Leonida, discover collectibles, organize routes and track your progress toward 100% completion.

The application runs directly alongside the game, without requiring a separate application to be launched manually.

## ✨ Features

### 🗺️ Interactive Map

- Modern interface inspired by the atmosphere of Leonida.
- Thousands of locations, points of interest and collectibles.
- Images and detailed location information.
- Interactive markers, categories and filters.
- Search functionality.
- Smooth map navigation and zoom.
- Customizable floating window.
- Adjustable opacity, position and size.

### 📊 Progression Tracking

- Manual completion tracking toward 100%.
- Mission journal with spoiler protection.
- Hide or restore completed locations.
- Automatic saving of Atlas progression.
- Import and export your Atlas progression, including routes, journal and shortcuts.
- Confirmation before destructive actions.

### 📍 GPS & Route Planner

- Send destinations directly to the in-game GPS.
- Select locations on Atlas without modifying the in-game GPS.
- Create custom routes with multiple destinations.
- Save, pause and resume routes.
- Validate or skip destinations.
- Customizable route tracking overlay.
- Compact tracking mode.
- Distance and progression indicators.

### 📱 In-Game Integration

- Open Atlas directly from the in-game phone, or from [Atlas Menu](https://github.com/Litchy88/Atlas-Menu) if you have it.
- Open or close Atlas using F8.
- WebView2 integration.
- Background preloading to reduce opening times.
- No separate executable to launch manually.
- Keyboard and mouse input protection while interacting with Atlas.

### 🎮 Controller Support

- Optional PlayStation and Xbox controller support.
- Automatic input detection.
- Keyboard and mouse remain the primary input method.
- Controller navigation, map movement and zoom.
- L1 / R1 (LB / RB) switch between Map, My places, Progress and Tours.
- Designed to prevent unintended gameplay actions while using Atlas.

### 🖥️ Responsive Interface

Leonida Atlas now includes a dynamic display system designed to adapt to different resolutions, aspect ratios and Windows scaling settings.

Supported display configurations include:

- HD — 1280 × 720
- Full HD — 1920 × 1080
- QHD — 2560 × 1440
- 4K — 3840 × 2160
- Ultrawide — 2560 × 1080 / 3440 × 1440
- Super Ultrawide — 5120 × 1440
- Custom window dimensions
- 16:9, 16:10, 21:9, 32:9 and 4:3 aspect ratios

Display settings include automatic interface scaling and manual scaling from 75% to 200%, independently of the geographical map zoom.

### 🌐 Languages

- English
- French

The language can be changed directly from the application settings without restarting the game.

## 📋 Requirements

| Component | Version |
|---|---|
| Operating system | Windows x64 |
| VODKA | 0.8.0 or later (tested in game with 0.9.0) |
| VISE | 0.9.1 or 0.9.7 (tested in game) |
| Microsoft Edge WebView2 Runtime | Required |

Other versions may work but are not officially validated.

## 📥 Installation

1. Download the latest Windows x64 release from the GitHub Releases section.
2. Make sure VODKA, VISE and Microsoft Edge WebView2 Runtime are installed.
3. Close the game and VODKA completely.
4. Extract the Leonida Atlas archive.
5. Copy the `plugins` and `scripts` folders into your main VODKA directory, next to `vodka.exe`.
6. Accept file replacement if updating an existing Atlas installation.
7. Launch the game.
8. Press F8 or open Leonida Atlas from the in-game phone (or Atlas Menu, if installed).

**Do not place the entire Leonida Atlas folder inside the VODKA mods directory.**

Back up your existing Atlas progression before updating.

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| F8 | Open / close Leonida Atlas |
| F1 | Validate the current route destination |
| F2 | Skip the current route destination |
| F3 | Additional route action |
| F11 | Alternative skip shortcut when a VISE keyboard module conflict is detected |

Some shortcuts may depend on your configuration or other installed mods.

## ⚡ Performance & Stability

Version 1.1.6 adds 962 places, 888 of them with a photo, and removes 28 that Open GTA 6 Map withdrew. The map now has 11,108 places. Not tested in game yet.

Version 1.1.5 reserves less memory before the map is first opened: about 270 MB instead of 555 to 919 MB, measured outside the game at 2560×1440. The first opening takes about 0.1 s longer, once per game session.

Version 1.1.4 removes the Leonida Atlas phone app when Atlas Menu is installed, since that menu already opens the map.

Version 1.1.3 is lighter once the map is closed:

- About 145 MB of RAM and 50 to 260 MB of video memory are given back, depending on how long the map was open (measured outside the game at 2560×1440).
- No more grey screen the first time you open the map.
- [Atlas Menu](https://github.com/Litchy88/Atlas-Menu), an optional shared menu, can open the map, and [VI Speedometer](https://github.com/Litchy88/VI-Speedometer) hides while it is open.

Version 1.1.2 adds tab switching with L1 / R1 (LB / RB). The right stick scrolls the main panel.

Version 1.1.1 makes the map smoother:

- The mouse wheel zooms progressively instead of jumping.
- Zooming and moving need less work per frame, with mouse or controller.
- The first F8 stays fast even if you switch windows while the game loads.

Version 1.1.0 focuses on reliability:

- Atlas recovers the mouse when VODKA takes it back, and returns it properly on closing.
- Controller zoom and movement no longer stop when the mouse moves.
- Typing in Atlas is hidden from the game when VISE's ViceHook bridge is available.
- F8 no longer changes VODKA's vehicle camera setting.
- Unknown places no longer wipe saved progression. Unreadable saves are copied first.
- If the map page stops, press F8 to reopen it.

See the [changelog](CHANGELOG.md) and [release notes](NOTES-1.1.6.md).

Version 1.0.0 brings together numerous improvements developed throughout the private testing phase:

- Improved WebView2 initialization and preloading.
- Reduced interface opening latency.
- Optimized map rendering and navigation.
- Improved mouse capture and input restoration.
- Improved keyboard and controller coexistence.
- Better route tracking overlay compatibility.
- Improved GPS destination handling.
- Persistent progression and route settings.
- Responsive layout and DPI handling.
- Reduced unnecessary interface updates.

## 🧪 Testing

The release has undergone several automated and simulated validation procedures:

- 12 browser test suites covering display sizes, controls, saves and languages.
- 33 Luau integration scenarios.
- 9 native component tests.

The 1.1.3 release candidates were played on the developer's PC using VODKA 0.9.2 and VISE 0.9.7, with the map opened from F8, the phone and Atlas Menu, and one tour followed with the map closed. The 1.1.2 release candidate was opened twice in game with a controller, using VODKA 0.9.0 and VISE 0.9.7. Version 1.1.1 release candidates were played on the developer's PC using VODKA 0.9.0 and VISE 0.9.1, with 47 openings over two sessions. GPS and Xbox controllers were not rechecked in game for these versions.

Automated tests do not replace real gameplay testing. Additional community feedback is welcome, particularly from users with different hardware and display configurations.

## ⚠️ Known Limitations

- Compatibility with every third-party mod cannot be guaranteed.
- Controller behavior may vary depending on the device and input configuration.
- Frame generation and external overlay configurations may affect certain behaviors.
- Initial opening times may vary depending on the system.
- Some location information may be incomplete or require corrections.
- Opening and closing Atlas many times in a row can cause short stutters.
- Atlas progression is tracked manually.

Leonida Atlas does not automatically import or modify your GTA VI story progression.

## 💬 Join our Discord Community

Join the Leonida Atlas community on [Discord](https://discord.gg/y5n4WAd8M)

- 📢 Latest updates and announcements
- 🐛 Bug reports and technical support
- 💡 Feature requests and suggestions
- 🚀 Development progress
- 🤝 Community discussions

**Help shape the future of Leonida Atlas!**

## 🐛 Bug Reports

If you encounter an issue, please open a GitHub Issue and include:

- Your VODKA version.
- Your VISE version.
- Your Leonida Atlas version.
- Your CPU and GPU.
- Your screen resolution and Windows scaling.
- Your input device.
- Other installed mods.
- A description of the issue and steps to reproduce it.
- `vise.log` and `launcher.log`.
- Screenshots or a video, if possible.

Please remove personal information from your logs before uploading them.

Detailed reports help identify issues and avoid unnecessary experimental updates.

## 🗑️ Uninstallation

Close VODKA and remove the Leonida Atlas-specific plugin, scripts and resource folders.

Refer to the included installation documentation for the complete list of files.

Do not delete the entire VODKA `plugins` or `scripts` directory, as other mods and VISE components may depend on them.

## 🤝 Credits

- **Litchy** — Leonida Atlas project, design and development.
- **ShikoMT** — Original map integration work and permission to reuse his code.
- **VODKA developers** — Runtime and game compatibility.
- **VISE developers** — Modding framework and native integration.
- **Microsoft** — WebView2 technology.
- **Community testers** — Feedback, bug reports and compatibility testing.

Third-party components remain subject to their respective licenses and ownership.

## 📜 Disclaimer

Leonida Atlas is an unofficial, community-created project.

It is not affiliated with, endorsed by or sponsored by Rockstar Games or Take-Two Interactive.

All respective trademarks, game assets and third-party resources belong to their respective owners.

This project is intended for single-player use.

## ❤️ Support

Leonida Atlas is a passion project created to make exploring Leonida more enjoyable.

If you enjoy the project, consider leaving a ⭐ on the repository and sharing your feedback.

Thank you to everyone who helped test and improve Leonida Atlas.

**Enjoy exploring Leonida! 🌴**
<img width="2557" height="1434" alt="Capture d&#39;écran 2026-12-21 110816" src="https://github.com/user-attachments/assets/8e6e99e0-d2ea-4230-9c61-62769d2cca0a" />

<img width="2545" height="1439" alt="Capture d&#39;écran 2026-12-21 110804" src="https://github.com/user-attachments/assets/7b8cf49c-c7e4-4179-991e-2d0241a3e3fe" />

<img width="2551" height="1424" alt="Capture d&#39;écran 2026-12-21 110751" src="https://github.com/user-attachments/assets/4c969ad2-ee3d-4d0e-a91e-443dfc685a2f" />
