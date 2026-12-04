# PENGUIN – THE HTML TAKEOVER

**Nuit de l’Info 2026 · Défi « Le pingouin prend la page ! » · ESIEA Paris / KPS**  
**Projet principal : Horizon 2046 — CSI-team1**

## Concept

Une tempête numérique a fracturé un monde arctique. Le joueur guide Pingo, le personnage inspiré du pingouin Pingu du défi, à travers trois secteurs pour récupérer les cristaux de réparation, rétablir les mécanismes et vaincre le Kernel Overlord.

L'originalité du projet réside dans l'utilisation des éléments HTML comme objets physiques et interactifs. Le jeu utilise le DOM, CSS et JavaScript natif, sans moteur de jeu externe. Il constitue également une expérience de secours intégrée au musée lorsque le réseau disparaît.

## Jouer

Une fois Horizon 2046 compilé et démarré, ouvrir :

**http://127.0.0.1:8000/offline.html**

Cliquer sur **PLAY GAME**. Sur une instance déployée, ajouter `/offline.html` à l'adresse du musée. La langue actuelle du jeu est principalement l'anglais.

Pour observer l'intégration au musée, charger la page principale en ligne, vérifier que le service worker est actif et que `/offline.html` est présent dans Cache Storage, puis simuler une coupure réseau du navigateur. Le dialogue de jeu doit s'ouvrir si la coupure est détectée. Rétablir le réseau et fermer le dialogue avec **Revenir au musée**.

## Les trois secteurs

| Niveau | Objectif et mécanismes |
| --- | --- |
| 1 — Frozen Page | Franchir les plateformes, réparer les passages instables, collecter huit cristaux et déverrouiller le coffre de la clé. |
| 2 — Broken DOM | Utiliser les plateformes mobiles, désactiver les barrières laser, éviter ou neutraliser les drones et ouvrir la citadelle. |
| 3 — Kernel Panic | Atteindre le noyau, utiliser les consoles et canons cryogéniques et vaincre le Kernel Overlord. |

Le jeu implémente des points de contrôle, des vies, de l'énergie, un chronomètre, des bonus, un score, un meilleur score sauvegardé localement et une sélection de niveaux.

## Commandes

| Action | Entrée |
| --- | --- |
| Déplacement | Flèches ← / → ; A / D ; Q / D |
| Saut et double saut | Espace, ↑, W, Z |
| Descente à travers une plateforme | ↓ ou S |
| Tir cryogénique | E, F, Maj |
| Interaction avec une console | Entrée, C, clic ou toucher |
| Pause | P, Échap |
| Son | M |

Des boutons tactiles sont prévus pour le déplacement, le saut, l'interaction et l'impulsion.

## Réponse aux éléments attendus

| Attendu du défi | Implémentation constatée dans le code |
| --- | --- |
| Un jeu fonctionnel au sein du défi principal | Jeu autonome `/offline.html` chargé dans un dialogue iframe du musée lors d'une coupure réseau. L'accès volontaire depuis la page principale n'est pas encore présent. |
| Détourner les éléments HTML en composants de gameplay | Plateformes et portes en `div`, paragraphes `p` modifiables, interrupteurs et canons en `button`, objets en `li`, consoles avec champs de formulaire. |
| Intégrer la mascotte Pingu | Personnage de pingouin représenté dans le jeu, nommé Pingo dans l'interface. Vérifier la conformité à l'éventuel visuel officiel fourni par KPS. |
| Originalité et créativité | Trois niveaux, physique et collisions DOM, passages réparables, énigmes, bonus et intégration au mécanisme de secours hors réseau. |

## Architecture et fichiers

- `frontend/public/offline.html` : jeu autonome ; HTML, styles, scripts et ressources visuelles intégrés.
- `frontend/public/sw.js` : service worker, cache du jeu et interception des navigations dont la requête réseau échoue.
- `frontend/src/OfflineArcade.jsx` : enregistrement du service worker et ouverture du dialogue lorsque le navigateur signale une perte de connexion.
- `frontend/src/offlineArcade.css` : présentation du dialogue.
- `frontend/src/main.jsx` : montage d'OfflineArcade dans le musée.
- `backend/museum_api/urls.py` : routes de distribution de `/offline.html` et `/sw.js` depuis `dist/`.

Le jeu ne nécessite pas d'API externe. Les effets sonores sont synthétisés via Web Audio. Le stockage du score et de la progression par niveau utilise `localStorage`. Le service worker met en cache le jeu, pas le site complet ; une première visite en ligne réussie est nécessaire pour garantir sa disponibilité ultérieure, sous réserve des politiques du navigateur.

## Validation et points de vigilance

Le contrôle syntaxique Node des deux scripts intégrés à `offline.html` a réussi. Les copies de `offline.html` et `sw.js` dans la distribution fournie correspondent exactement aux fichiers sources publics. Le contrôle navigateur n'a pas pu être mené à terme dans l'environnement d'audit (navigation locale bloquée). Le code implémente les trois niveaux, mais leur jouabilité de bout en bout n'est pas attestée par ce contrôle.

Avant dépôt :

- [ ] Vérifier le démarrage et les commandes clavier et tactiles.
- [ ] Terminer les trois niveaux, vérifier les consoles, les collisions et la victoire.
- [ ] Vérifier la sauvegarde des meilleurs scores et la sélection des niveaux.
- [ ] Vérifier l'installation du service worker sur HTTPS ou localhost, le cache et le retour au musée.
- [ ] Ajouter de préférence un accès explicite « Jouer avec Pingu » depuis le musée ; pour répondre plus directement au sujet, envisager un montage du jeu dans le DOM principal, sans iframe, si le jury l'exige.
- [ ] Confirmer la conformité de la mascotte au visuel officiel du défi.

Attention : le bandeau hors connexion est affiché par défaut lorsque la page du jeu est ouverte directement. Son bouton Réessayer recharge alors la même URL `/offline.html`, et non l'accueil. Le retour via le dialogue intégré est une action distincte. Ces comportements doivent être distingués lors de la démonstration.

## Présentation au jury

« Nous avons transformé le document HTML en terrain de jeu. Les plateformes, les portes et les objets sont de véritables éléments du DOM ; les paragraphes peuvent devenir des passages, et les boutons et formulaires commandent des mécanismes. Le pingouin parcourt trois secteurs pour réparer un monde numérique. Nous avons également intégré cette aventure à Horizon 2046 comme expérience de secours en cas de perte de connexion, pour transformer une interruption technique en moment ludique. »
