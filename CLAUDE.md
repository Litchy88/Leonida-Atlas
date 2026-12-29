# Leonida Atlas

@AGENTS.md

Lire d'abord `PROJECT_STATE.md`, puis `docs/DECISIONS.md`. Avant une correction importante, chercher dans les mods voisins et compléter `docs/REFERENCES.md`. Documents d'origine : `docs/reprise/` (local, hors Git).

## Commandes vérifiées (Windows, Git Bash, depuis la racine)
- Compiler : `ZIG="$PWD/.tools/zig-windows-x86_64-0.13.0/zig.exe" python Documentation/source/build.py`
- Tests natifs : `sh tests/native/windows.sh` (après une compilation, qui crée `obj/boot.h`)
- Tests navigateur : `CHROMIUM="C:/Program Files/Google/Chrome/Application/chrome.exe" node tests/<nom>.cjs`
  (controls, display, entries, hud112, memory, padhold, profile, pulse, reg112, saves, sweep112, testlang). Les `ERR_FILE_NOT_FOUND` sont les photos absentes.
- Playwright : `npm install --no-save --no-package-lock playwright`
- Tests Luau : `R="$PWD/.tools/vise-0.9.1"; VISE_ROOT="$R" VISE_TEST="$R/vise-mod-test.exe" VISE_LUAU="$R/vise-luau.asi" sh tests/luau.sh`
- Non exécutables ici : `backend.py` et `run.sh` (Linux).

## Pièges
- `core.autocrlf` est à `false` dans ce dépôt : garder les fins de ligne d'origine.
- `bridge.js` est compilé dans le plugin ; l'interface est dans `Atlas.html`. Livrer les deux de la même version.
- Un seul récepteur Raw Input souris par processus : voir `tests/native/rawinput_repro.c`.
- `VH_BLOCK_MOUSE` de ViceHook avale aussi les clics destinés à Atlas.
- VODKA utilise déjà F5, F6, F8, F9 et F10.

## Ne pas toucher sans accord
- Le dossier du jeu `VODKA`, la branche `main`, GitHub.
