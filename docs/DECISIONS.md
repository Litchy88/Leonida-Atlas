# Décisions

Une ligne par décision : date, choix, raison.

- 2026-12-22 : travail sur `rc2/souris` à partir des sources privées 1.1.0-rc.1, car GitHub est resté à la 1.0.0.
- 2026-12-22 : RC2 fiabilise l'existant, la pause automatique attend la RC3 (plan de Litchy).
- 2026-12-22 : journaliser la perte de la souris avant de corriger, car le lien avec le bug en jeu n'est pas prouvé.
- 2026-12-22 : garder F8 pour Atlas et masquer son message à VODKA, car presque toutes les autres touches F sont déjà prises et le réglage VODKA reste accessible par F10.
- 2026-12-22 : laisser souris et manette agir ensemble plutôt que régler un seuil de mouvement, car un seuil dépend de la sensibilité de chaque souris.
- 2026-12-22 : bloquer le clavier par `blockGameInput` de VISE, seulement si le pont vient de VISE, car le ViceHook d'origine cacherait aussi F8 et F12 à Atlas.
- 2026-12-22 : ne reprendre aucun code des mods GPL-3.0 ou sans licence (détail dans `docs/REFERENCES.md`), car Atlas est sous MIT.
- 2026-12-22 : exporter tournées, journal et touches, mais pas fenêtre, luminosité ni manette, propres à chaque PC.
- 2026-12-22 : reprendre la souris après une perte et la rendre à la fermeture, car les journaux de deux machines confirment la cause.
- 2026-12-22 : étaler chaque cran de molette sur quelques images, car le zoom immédiat sautait de 38 % en une image.
- 2026-12-23 : L1 et R1 changent d'onglet au lieu de défiler, car le stick droit défile déjà ; ils gardent le défilement dans les autres fenêtres.
- 2026-12-24 : pas d'icône dans le téléphone quand Atlas Menu est là, car il ouvre déjà la carte ; elle reste sans lui, seul accès à la manette.
