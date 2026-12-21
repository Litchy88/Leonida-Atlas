# Leonida Atlas 1.0.0

## État au 21 décembre 2026

Paquet Windows x64 et sources destinées à la revue GitHub. Aucun dépôt publié. La validation finale en jeu et la vérification des droits de rediffusion restent ouvertes.

Le point de départ est le paquet complet 1.0.0 généré après les essais privés 1.1.4, avec la page Atlas 2.2, le pont WebView2 et les scénarios du dossier de travail v115. La numérotation publique demandée est conservée. Le fichier CHANGELOG.md détaille les modifications.

## Ce que montrent les sessions fournies

La paire launcher.log et vise.log du dernier envoi identifie VODKA 0.8.1 et VISE 0.9.1. Elle montre VI Speedometer Atlas Preview, sans trace de LeonidaWeb. Les messages « game ui atlas » désignent des ressources graphiques du jeu.

La session antérieure vise(10).log charge LeonidaWeb 1.1.4. Sur 28 demandes, la première indique 2 000 ms et les 27 suivantes de 62 à 110 ms, avec une médiane de 78 ms. Ces données concernent la version antérieure et indiquent le moment où le plugin demande l’affichage. Elles ne mesurent ni le premier pixel visible ni les performances du nouveau paquet. La session signale aussi le recours au suivi de secours lorsque le dessin VISE est indisponible.

Les deux dernières captures vidéo ont été échantillonnées. On y voit notamment des ouvertures depuis le téléphone, des déplacements de carte, des fiches, des réglages et des changements de vue du jeu. Sans enregistrement synchronisé des entrées, on ne peut pas attribuer une commande précise à chaque changement.

## Points techniques

- Le contrôleur WebView2 reste attaché à la fenêtre du jeu et est masqué entre ouvertures. Sa fermeture, la libération des interfaces COM, de DirectInput, des images et des polices restent sur le fil de travail. Le test d’ouvertures répétées dans Chromium ne peut pas mesurer les ressources COM réelles.
- Le code du proxy XInput de VISE 0.9.1 met à zéro l’état de la manette avec le masque 0xffff. Un autre chemin de lecture, dont SDL ou un lecteur propre au lanceur, peut subsister. Les demandes de neutralisation du script et le contrôle de l’état résiduel restent actifs. Un diagnostic de 8/8 indique des demandes acceptées, sans garantie d’exclusivité physique.
- `plugins/vise-mnk/src/plugin_entry.cpp` de VISE vérifie F2 pour le verrouillage de caméra. Le plugin détecte le module par son nom standard au moment de l’ouverture. Une copie renommée ou une affectation personnalisée est à contrôler manuellement.
- Le profil WebView2 et les clés `leonida.private.v2` et `leonida.inGame.v1` sont conservés. Une clé séparée `leonida.display.v1` mémorise le mode et le pourcentage d’interface. Les réglages de taille du suivi restent indépendants. Aucun import de sauvegarde GTA VI.
- Les dimensions du corps de la page servent aux seuils de mise en page. Les tailles en rem suivent la préférence de l’utilisateur. Le canevas et le calque GPS restent en pixels CSS. Le changement de densité réarme une requête de média et le redimensionnement utilise ResizeObserver. Aucun minuteur périodique d’affichage ajouté.
- Le système de rendu existant conserve ses marges de déplacement, la fusion des demandes de dessin et la limite de résolution interne du canevas. Une très grande surface peut donc montrer moins de détail par pixel. Les réglages élevés sur une petite fenêtre privilégient les pictogrammes et le défilement.

## Contrôles effectués

| Contrôle | Résultat et périmètre |
| --- | --- |
| Hôte de test VISE 0.9.1 | 26 scénarios Luau sur 4 fichiers. Préchargement, ouverture et fermeture, raccourcis, restauration et GPS simulé, y compris les changements rapides A → B. |
| Composants C | 7 programmes de test sous Linux x86-64. Appels simulés pour DirectInput, Sony, SDL, masques, files de messages, focus et compatibilité de l’interface binaire. |
| Plugin Windows | Compilation Zig 0.13.0 avec avertissements traités comme erreurs. Format PE64 x86-64 et exports vise_plugin_init et vise_plugin_shutdown validés par l’inspecteur VISE. Script et données intégrés comparés octet par octet au résultat attendu. |
| Géométrie Chromium 143 | 240 combinaisons sans anomalie détectée par les assertions. Les dix résolutions sont 1280 × 720, 1920 × 1080, 2560 × 1440, 3840 × 2160, 2560 × 1080, 3440 × 1440, 5120 × 1440, 1440 × 900, 1024 × 768 et 1377 × 853. Densités émulées à 100, 125, 150 et 200 %, fenêtre flottante ou surface complète, taille Auto, 75 ou 200 %. Les plus petites surfaces peuvent remplir la fenêtre dans les deux modes. |
| Méthode de mesure | Les assertions portent sur les limites du panneau et des fiches, la largeur des réglages, les coordonnées du canevas et l’invariance de la caméra. Le dessin de la carte est suspendu dans cette boucle. Les résultats détaillés sont inclus dans tests/affichage.json des sources. |
| Navigateur avec rendu | Bascule par double-clic sur la poignée, clics sur le bouton d’affichage dans cinq fenêtres de 640 × 360 à 3440 × 1440, visite enregistrée, tournée sauvegardée et réglage à 150 % retrouvés après rechargement. Relecture de la progression par le validateur Atlas. Inspection visuelle d’un échantillon de captures, dont le format QHD. |
| Réouvertures simulées | 60 cycles de messages d’ouverture et de fermeture avec un seul canevas et une seule barre, 24 redimensionnements successifs et contrôle final des dimensions. Test séparé de la page web autonome avec mémorisation de 200 % puis réinitialisation. |
| Tournées et raccourcis | Création d’une tournée de trois cascades et d’une tournée de flamants, envoi GPS simulé, renvoi et retrait. Clavier pendant une recherche, zoom par souris virtuelle et réglage des unités. |
| Suivi et langues | Affichage du GPS, contrôle de sa projection, déplacement du suivi par souris et pointeur virtuel, réouverture et verrouillage. Passage du français à l’anglais et retour avec conservation du choix après rechargement. |
| Commandes de manette simulées | Défilement dans le panneau, menus, retour, sélecteur, refus de navigation quand les protections sont insuffisantes, reprise par la souris et fermeture unique. Horloge simulée entre échantillons, sans mesure de latence. |
| Panoramique et zoom | 148 trames de déplacement avec inversions dans Chromium à 2560 × 1440. Couverture complète du cadre mesurée, retour au centre de départ, transformation de déplacement retirée, zoom et perte du signal GPS simulé vérifiés. |

Les scripts de test sont fournis avec les sources. Un premier essai du suivi a dépassé la durée de validité de la position simulée. La vérification a réussi en rafraîchissant cette position. Le scénario de manette en temps réel a connu un délai dépassé puis un échec de défilement. La séquence passe avec des intervalles simulés, sans modifier les temporisations du mod. La fiabilité sous charge reste à mesurer en jeu. Aucune mesure de FPS, de consommation GPU, de fuite mémoire Windows ou de latence DualSense n’est déduite de ces tests.

## Limites avant publication

1. Aucun essai de cette compilation dans GTA VI avec VODKA 0.8.0 ou 0.8.1. Les deux versions sont ciblées. VISE 0.9.1 a été vérifié sur sources, dans l’hôte de test et au niveau de l’interface du plugin.
2. Tester à pied puis en véhicule arrêté la première capture souris, la saisie, le clic, le retour au jeu avec gâchette maintenue puis relâchée et l’alternance DualSense USB ou Xbox. Si une entrée passe au jeu, relâcher les commandes et fermer Atlas. Utiliser F12 en secours. Voir Documentation/TESTS-EN-JEU.txt.
3. Les facteurs de densité sont émulés. Les tests ne couvrent pas le rendu HDR, le passage physique entre moniteurs, la lisibilité à distance sur téléviseur, le plein écran exclusif ni les particularités du compositeur WebView2. La fenêtre de suivi de secours peut manquer dans une capture limitée au jeu.
4. Si le mod chargeait auparavant la copie du bureau, l’origine locale de la page peut changer. Faire un export Atlas et une copie du profil avant la mise à jour. L’export de progression ne suffit pas pour garantir la migration de toutes les options et tournées. Conserver intégralement les anciens fichiers en cas de retour arrière.
5. Les autorisations concernant le code de ShikoMT ont été communiquées par le porteur du projet. Les mentions d’origine et licences disponibles sont jointes. Vérifier séparément le droit de diffuser chaque collection d’images, son et donnée complémentaire, et choisir la licence du code personnel avant mise en ligne. L’archive de sources omet la photothèque et les binaires. Elle contient encore des données de tiers.
