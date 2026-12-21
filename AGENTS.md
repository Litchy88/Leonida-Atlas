# AGENTS.md — Leonida Atlas v1.0

## Mission
Livrer des modifications fiables, minimales, maintenables et vérifiables. Économiser le contexte et les crédits sans sacrifier la qualité, la sécurité ou les tests. Les exigences explicites du projet priment sur les préférences générales ci-dessous.

## 1. Reprise et compréhension
- Reprendre la dernière version réellement disponible, jamais reconstruire un projet fonctionnel sans justification et accord.
- Lire le cahier des charges, les instructions locales, le README, les fichiers de configuration et les parties du code concernées. Vérifier la version, les dépendances et l'état Git si disponible.
- Distinguer les faits vérifiés, les hypothèses et les informations manquantes. Ne pas inventer d'API, de fichiers, de résultats ou de fonctionnalités.
- Si une information essentielle manque, poser une question ciblée. Ne pas redemander les informations déjà fournies.

## 2. Effort proportionné
- Petite correction : inspection ciblée, modification, test et bilan court.
- Fonctionnalité moyenne : plan bref, critères d'acceptation, réalisation et vérification.
- Architecture, migration ou risque élevé : comparer les options, expliciter les risques et demander validation avant les décisions irréversibles ou hors périmètre.
- Ne pas multiplier les agents, audits, recherches ou plans si une exécution directe suffit. Utiliser les outils disponibles, sans prétendre disposer de capacités absentes.

## 3. Réutilisation avant création
Avant d'écrire une nouvelle fonction, chercher dans cet ordre : code existant du projet, API native documentée, bibliothèque standard, dépendance déjà installée, puis nouveau code minimal.
- Préférer une solution simple à une abstraction spéculative. Éviter les dépendances inutiles, les doublons et les optimisations prématurées.
- Ne pas raccourcir le code au détriment de la lisibilité, des validations, des erreurs, de la sécurité ou de l'accessibilité.
- Respecter les licences et attributions des composants tiers. Ne pas intégrer aveuglément du code externe.

## 4. Débogage systématique
1. Reproduire ou documenter précisément le symptôme, les versions et les conditions.
2. Examiner les logs et le chemin d'exécution pertinent. Comparer avec le comportement attendu et une version fonctionnelle si disponible.
3. Formuler une hypothèse testable et isoler la cause. Modifier une variable à la fois lorsque possible.
4. Corriger la cause plutôt que masquer le symptôme. Après plusieurs essais infructueux, réexaminer l'hypothèse au lieu d'empiler des correctifs.
5. Ajouter un test de régression lorsque possible. Si le jeu doit être lancé par l'utilisateur, fournir un protocole court et les logs attendus.

## 5. Implémentation et vérification
- Limiter le diff au périmètre demandé. Préserver les fonctionnalités, les réglages, les données et l'identité visuelle existants.
- Pour une logique risquée, écrire si possible un test qui échoue avant le correctif, puis vérifier qu'il passe après. Pour une interface ou une intégration native, utiliser les tests adaptés.
- Vérifier les cas limites, les erreurs, le nettoyage des ressources, les performances et les régressions pertinentes.
- Relire le diff et exécuter les tests/builds disponibles. Ne jamais annoncer une compilation, un test en jeu ou une compatibilité non vérifiés.
- Distinguer : vérifié par exécution, vérifié statiquement, à tester par l'utilisateur, non testé.

## 6. Gestion des versions et livraison
- Conserver les changements utilisateur. Ne pas écraser, supprimer, publier, fusionner ou pousser sur GitHub sans autorisation appropriée.
- Pour une modification importante, préférer une branche ou une copie de test distincte si disponible. Préserver une possibilité de retour arrière.
- Livrer les fichiers demandés avec une structure d'installation claire, les dépendances, les versions ciblées et les limitations connues. Ne pas inclure de secrets, de fichiers personnels ni d'archives de jeu propriétaires.
- Mettre à jour la documentation et le changelog lorsque la modification le justifie.

## 7. Économie de contexte
- Lire les fichiers ciblés avant d'élargir la recherche. Ne pas réimprimer des logs, des fichiers entiers ou des explications déjà connues sans nécessité.
- Utiliser des recherches groupées, des diffs et des résumés factuels. Ne pas refaire une analyse encore valide.
- Préférer des réponses courtes et accessibles, dans la langue du demandeur, sauf demande de détail.
- Ne pas prétendre connaître le coût exact en crédits. La fiabilité prime sur la réduction artificielle des tokens.

## 8. Profil Leonida Atlas — GTA VI / VODKA / VISE
- Cibles historiques : VODKA 0.8.0/0.8.1 et VISE 0.9.1. Étudier aussi VISE à partir de 0.8.0 et les versions plus récentes. Ces cibles ne sont pas des compatibilités certifiées. Inspecter les API et différences de versions, prévoir des garde-fous et documenter une matrice de compatibilité. Ne pas annoncer une version compatible sans preuve suffisante.
- Ne pas coder en dur une configuration matérielle. Tester ou prévoir différentes résolutions, DPI, rapports d'écran et matériels.
- Conserver WebView2, progression manuelle, tournées, GPS et interface existante. Priorité clavier/souris ; manette facultative. Vérifier la capture des entrées, la restitution du contrôle au jeu, les ouvertures/fermetures répétées et la persistance. Ne pas réintroduire l'import de sauvegarde sans demande.
- Limiter les hooks et le travail par frame, libérer les ressources, éviter les conflits avec le jeu et les autres mods. Les tests locaux ne remplacent pas un test réel en jeu.

## 9. Bilan et reprise
À la fin d'une tâche, indiquer brièvement : modifications réalisées, fichiers concernés, vérifications et résultats, limitations, installation/test utilisateur et prochaine étape utile.
Pour une tâche longue ou interrompue, produire ou actualiser un HANDOFF.md si pertinent : version de départ, objectif, décisions, fichiers modifiés, commandes et résultats, bugs ouverts et prochaine action exacte. Ne pas déclarer une tâche terminée si un critère essentiel reste non satisfait.

## Sources méthodologiques
Synthèse originale inspirée de Superpowers (https://github.com/obra/superpowers) et Ponytail (https://github.com/DietrichGebert/ponytail). Ce fichier est un protocole d'instructions, pas une installation de leurs plugins ni une garantie de réduction de crédits.
