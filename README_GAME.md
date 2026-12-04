# PENGUIN – THE HTML TAKEOVER

Mini-jeu de plateforme réalisé pour le défi **« Le pingouin prend la page ! »** de Kernel Panic Systems (KPS, ESIEA Paris), Nuit de l’Info 2026. Il est intégré au projet principal **Horizon 2046** ([README](README.md)).

Le jeu transforme la page HTML en terrain de jeu. Les plateformes, les portes, les objets, les ennemis et les consoles sont de vrais éléments du DOM, mis en forme en CSS et animés en JavaScript natif. Il n’utilise ni `<canvas>`, ni moteur de jeu, ni bibliothèque externe.

Dans Horizon 2046, le jeu joue aussi le rôle de l’écran hors connexion : quand le réseau disparaît, le visiteur retrouve le pingouin au lieu d’une page d’erreur, sur le modèle du dinosaure de Chrome.

## Sommaire

1. [Scénario](#scénario)
2. [Lancer le jeu](#lancer-le-jeu)
3. [Commandes](#commandes)
4. [Niveaux et règles](#niveaux-et-règles)
5. [Les éléments HTML détournés](#les-éléments-html-détournés)
6. [Intégration hors connexion à Horizon 2046](#intégration-hors-connexion-à-horizon-2046)
7. [Architecture technique](#architecture-technique)
8. [Adaptation aux écrans et accessibilité](#adaptation-aux-écrans-et-accessibilité)
9. [Tests et validation](#tests-et-validation)
10. [Réponse aux attendus du défi](#réponse-aux-attendus-du-défi)
11. [Limites connues](#limites-connues)
12. [Aide à la démonstration](#aide-à-la-démonstration)

## Scénario

Une tempête numérique a figé et fracturé la page. Pingo, le pingouin de KPS, traverse trois secteurs pour récupérer les cristaux de réparation, rouvrir les passages verrouillés et vaincre le **Kernel Overlord**, l’entité qui a pris le contrôle du noyau.

## Lancer le jeu

Le jeu tient dans un seul fichier, `frontend/public/offline.html`. Il est copié tel quel à la racine de `frontend/dist/` lors du build.

| Contexte | Adresse |
| --- | --- |
| Django, après `npm run build` (voir [Démarrer](README.md#démarrer)) | http://127.0.0.1:8000/offline.html |
| Serveur de développement Vite | http://localhost:5173/offline.html |
| Démonstration statique | http://127.0.0.1:8080/offline.html |
| Instance déployée | `<adresse du musée>/offline.html` |

Cliquer sur **PLAY GAME** pour commencer au niveau 1, ou sur **LEVELS** pour choisir un niveau. Le fichier ne dépend d’aucune ressource externe : il fonctionne aussi ouvert seul dans un navigateur.

## Commandes

| Action | Clavier | Écran tactile ou souris |
| --- | --- | --- |
| Se déplacer | ← / →, A / D, Q / D | Boutons gauche et droite |
| Sauter, double saut | Espace, ↑, W, Z | Bouton **JUMP** (maintenir pour sauter plus haut) |
| Descendre d’une plateforme fine | ↓, S | Bouton bas |
| Tir cryogénique | E, F, Maj | Bouton **PULSE** |
| Ouvrir une console | Entrée, C | Bouton **OPEN** (près d’une console), ou toucher la console |
| Pause | P, Échap | Bouton pause du tableau de bord |
| Couper le son | M | Bouton son |

Les commandes à l’écran reposent sur les Pointer Events. Elles acceptent plusieurs doigts à la fois (courir et sauter), le glissement d’un bouton à l’autre et la souris. Le menu contextuel, la sélection de texte et le zoom par double toucher sont bloqués pendant la partie. Les réglages permettent d’afficher ces commandes toujours, seulement sur les appareils tactiles, ou jamais.

## Niveaux et règles

| Niveau | Durée | Cristaux | Objectif |
| --- | --- | --- | --- |
| 1 — Frozen Page | 3 min | 8 | Franchir les corniches gelées, geler la faille instable en pont, ouvrir le coffre avec le code de la console et récupérer la clé qui déverrouille la sortie. |
| 2 — Broken DOM | 3 min 30 | 10 | Emprunter les plateformes mobiles, couper la barrière laser avec les interrupteurs, échapper aux drones et ouvrir la porte de la citadelle. |
| 3 — Kernel Panic | 4 min | 8 | Affronter le Kernel Overlord dans l’arène du noyau. |

**Règles communes**

- 3 vies au départ, 5 au maximum. Un bouclier absorbe un coup. Une chute dans le vide renvoie au dernier point de contrôle.
- Le tir cryogénique coûte 18 % d’énergie. L’énergie se recharge de 20 % par seconde et chaque cristal en rend 18 %.
- La sortie s’active quand tous les cristaux du niveau sont collectés.
- Points : cristal 100, clé 250, bonus de score 150, bouclier 125, vie 200, interrupteur 100, faille gelée 120, console résolue 350, point de contrôle 50, ennemi 150 ou 250. Le bonus de score double les points pendant 18 s.
- Fin de niveau : 10 points par seconde restante et 250 par vie restante.

**Le Kernel Overlord**

- 100 points de vie, trois phases. Il alterne onde de choc au sol, pluie de stalactites et attaque en piqué.
- À 55 PV, il active un bouclier. Deux méthodes pour le briser : la console centrale (code ci-dessous, 18 dégâts, étourdissement de 4,2 s) ou deux tirs des canons cryogéniques (20 dégâts chacun, recharge de 8 s).
- Dégâts : tir 8, saut sur la tête 10. À 35 PV, il accélère et double ses ondes de choc.
- Victoire : 15 points par seconde restante, 400 par vie et 1 500 de bonus, puis un rang de B à S+.

Le meilleur score, la progression par niveau et les réglages sont enregistrés dans le navigateur (`localStorage`, clé `PTHT_NUIT_INFO_2026_V2`).

## Les éléments HTML détournés

Chaque objet du jeu est un élément HTML réel, créé à partir des descriptions de niveau. La physique et les collisions utilisent leurs coordonnées.

| Élément | Rôle dans le jeu |
| --- | --- |
| `<div>` | Plateformes fixes, fines et mobiles ; portes de sécurité ; zones dangereuses et laser ; points de contrôle ; consoles ; portail de sortie ; ennemis ; boss. |
| `<p>` | Balises d’indices à lire ; failles instables qui deviennent des ponts solides une fois gelées ; stalactites qui tombent. |
| `<ul>` / `<li>` | Objets à ramasser (cristaux, clés, boucliers, bonus, vies) ; liste des missions ; inventaire. |
| `<button>` | Interrupteurs et canons du monde, déclenchés en marchant dessus, en tirant ou au clic ; projectiles du tir cryogénique ; commandes. |
| `<form>` | Consoles de sécurité avec `<input>`, `<select>` et cases à cocher, validées par l’envoi du formulaire. |
| `<span>` | Tableau de bord en direct (vies, énergie, temps, cristaux, score), flocons et points gagnés. |

Le monde est un conteneur déplacé par `transform` pour suivre le joueur. Son échelle s’adapte à la largeur de l’écran.

## Intégration hors connexion à Horizon 2046

Deux situations sont couvertes.

1. **Ouverture d’une page sans réseau.** Le service worker `sw.js` laisse passer toutes les requêtes en ligne. Si le chargement d’une page échoue, il renvoie la copie enregistrée du jeu, à la même adresse. Un bandeau en français indique la perte de connexion et propose **Réessayer**. Quand le réseau revient, le bouton devient **Revenir au musée** et recharge la page demandée.
2. **Coupure pendant la visite.** Le composant `OfflineArcade` écoute l’évènement `offline` du navigateur et ouvre le jeu en plein écran par-dessus le musée. Il ne se ferme jamais tout seul. Au retour du réseau, le bandeau l’annonce et le visiteur revient au musée quand il le souhaite.

Le service worker n’enregistre que le jeu (environ 280 Ko), jamais le reste du site : un nouveau déploiement n’est donc jamais servi périmé. En ligne, le jeu lui-même est rechargé depuis le réseau et sa copie est mise à jour.

## Architecture technique

| Fichier | Rôle |
| --- | --- |
| `frontend/public/offline.html` | Le jeu complet : HTML, styles et scripts intégrés. |
| `frontend/public/sw.js` | Service worker : enregistrement du jeu, repli des navigations en échec. |
| `frontend/src/OfflineArcade.jsx` | Enregistrement du service worker et fenêtre plein écran lors d’une coupure. |
| `frontend/src/offlineArcade.css` | Présentation de cette fenêtre. |
| `frontend/src/main.jsx` | Montage d’`OfflineArcade` dans le musée. |
| `backend/museum_api/urls.py` | Routes Django `/offline.html` et `/sw.js`, servies depuis `dist/` avec `Cache-Control: no-cache`. |

Les scripts du jeu sont organisés en modules autonomes dans `offline.html` :

| Module | Contenu |
| --- | --- |
| `audio.js` | Effets et musique synthétisés avec la Web Audio API. Aucun fichier son. |
| `levels.js` | Description déclarative des trois niveaux. |
| `player.js` | Déplacements, double saut, temps de grâce, collisions, tir. |
| `enemies.js` | Ennemis patrouilleurs, drones poursuivants, blocs mobiles, stalactites, boss. |
| `ui.js` | Chargement, tableau de bord, missions, inventaire, formulaires des consoles. |
| `game.js` | Boucle `requestAnimationFrame`, états du jeu, caméra, construction du monde, entrées. |

Les visuels (pingouin, logo, icônes) sont dessinés en CSS et en SVG intégré.

## Adaptation aux écrans et accessibilité

- Mises en page dédiées pour ordinateur, tablette (≤ 1 120 px), téléphone en portrait (≤ 640 px) et téléphone en paysage (hauteur ≤ 520 px). Plein écran disponible quand le navigateur le permet.
- Vérifié à 360 × 740, 390 × 844, 844 × 390, 768 × 1 024 et 1 440 × 900 : aucun défilement horizontal ; menu, zone de jeu, commandes et personnage visibles.
- Lien d’évitement vers la zone de jeu, focus visible, libellés accessibles sur les boutons d’icône, fenêtres en `role="dialog"`.
- Réglage **Reduced Motion**, activé d’office si le système demande moins d’animations.

## Tests et validation

Contrôles automatisés dans Chrome sans interface, sur le build de production :

| Vérification | Résultat |
| --- | --- |
| Le service worker s’installe et enregistre le jeu dès la première visite en ligne | Réussi |
| Coupure pendant la visite : le jeu s’ouvre par-dessus le musée | Réussi |
| La partie démarre et le pingouin se déplace dans cette fenêtre | Réussi |
| Le bouton de fermeture rend la main au musée | Réussi |
| Serveur arrêté : une page demandée affiche le jeu à la même adresse | Réussi |
| Retour du réseau : **Réessayer** ramène à la page demandée | Réussi |
| Cinq formats d’écran, sans erreur dans la console | Réussi |

Les tests existants du projet passent aussi : 43 tests Node, tests Django et suite navigateur.

Restent à faire : une partie complète des trois niveaux à la main, Firefox et Safari, et des téléphones réels.

## Réponse aux attendus du défi

| Attendu | Réponse |
| --- | --- |
| Un jeu fonctionnel et jouable sur la page du défi | Trois niveaux jouables, accessibles à `/offline.html` et intégrés au musée Horizon 2046 comme écran hors connexion. |
| Une utilisation créative et détournée des éléments HTML | Voir [Les éléments HTML détournés](#les-éléments-html-détournés) : chaque plateforme, mur, obstacle, objet et protection est un élément du DOM. |
| L’intégration de la mascotte Pingu | Le pingouin jouable, Pingo, représente la mascotte de KPS. |

## Limites connues

- L’interface du jeu est en anglais, tandis que le musée et ce document sont en français.
- Le personnage s’appelle Pingo dans le jeu, alors que le défi nomme la mascotte Pingu. Le logo officiel de KPS n’est pas repris.
- Le jeu n’est disponible hors connexion qu’après une première visite en ligne, comme tout service worker. Le navigateur peut aussi vider ce stockage.
- Le service worker exige HTTPS en production (ou `localhost` en local).

## Aide à la démonstration

**Montrer l’écran hors connexion**

1. Ouvrir le musée en ligne une fois.
2. Dans les outils de développement (F12), onglet **Network**, choisir **Offline** : le jeu s’ouvre par-dessus le musée.
3. Revenir à **No throttling**, puis cliquer sur **Revenir au musée**.
4. Pour le cas d’une page ouverte sans réseau, arrêter le serveur et recharger : le jeu s’affiche à la place de l’erreur du navigateur.

Après une modification de `offline.html`, incrémenter la version `CACHE` de `sw.js`, ou vider les données du site (**Application → Storage → Clear site data**).

**Codes des consoles**

| Niveau | Console | Réponse |
| --- | --- | --- |
| 1 | Frost Vault | `1024` |
| 2 | Citadel Gate | Polarité `NORTH STAR`, code `2026` |
| 3 | Core Override | Cocher les deux verrous, code `AURORA` |

Les balises d’indices de chaque niveau donnent aussi ces codes en jeu.
