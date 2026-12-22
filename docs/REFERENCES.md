# Mods voisins étudiés

Lecture seule du code, le 22 décembre 2026. Aucun binaire tiers exécuté. Atlas est sous MIT : le code GPL-3.0 ou sans licence n'est pas repris.

| Dépôt et commit | Licence | Ce qui a été regardé | Décision |
|---|---|---|---|
| letilav0/VISE v0.9.1 et v0.9.7 (55d46f9) | MIT | `compat/vicehook` : blocage clavier, ordre des ticks. `hosts/mod-test` | **Utilisé** : `blockGameInput` pour le clavier, hôte de test Luau compilé en local |
| skuza-oss/vodka v0.8.1 et v0.9.0 | voir dépôt | `mouselook.rs`, `mnk.rs` : reprise de la souris, F5, F6, F8 | **Utilisé** pour comprendre, aucun code repris |
| ACDevkit/Kerosene b7c8893 | MIT | `pads.cpp`, `ui.cpp` : blocage du clavier pendant la saisie | **Principe repris**, sans copie. Son filtre manette GameInput est une piste si l'isolation actuelle ne suffit pas |
| c4k3ss/GTA-VI-Spotify-Radio f4d9987 | MIT | Recherche sur sauvegarde, clavier et WebView2 | Rien d'utile pour ces corrections. Lecture DualSense non étudiée |
| qub3d2/gta6-radio-wheel ff48e92, Valenza-dev/tocai-gta6 1b48668, peva3/enrage-vi 0913494 | MIT | Mêmes recherches | Écartés, autres besoins |
| mstfymrtc/leonida.sh 76dc79b | GPL-3.0 | WebView2 dans le jeu | Écarté : licence, et ne traite pas le plantage de la page |
| MERCYisHERE/VITrainer 05f3d38 | GPL-3.0 | Copie de la couche ViceHook de VISE | Écarté : licence, l'original MIT suffit |
| ShikoMT/leonida-map-gtavi 5fe0cb8 | aucune trouvée | Sauvegarde et export | Rien repris de plus. Permission antérieure rapportée, à confirmer avant publication |
| ZiZc3/VI-Patch 64766a7 | aucune trouvée | Présentation du projet | Écarté : correctifs PS5 |

Recherche GitHub incomplète : l'interface publique a limité les requêtes, une seule des dix a répondu.
