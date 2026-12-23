# Sandbox Island

Un jeu bac à sable 3D, calme et sans but : pas d'ennemi, pas de score. Une main géante façonne une île au milieu de la mer, puis on y construit ce qu'on veut.

![Le Petit bourg : un village, un train, un port et un aérodrome](docs/captures/petit-bourg.jpg)

## Jouer

Il n'y a rien à installer ni à compiler. Télécharge le dépôt et ouvre `index.html` dans un navigateur récent (WebGL 2 est nécessaire).

Pour passer par un petit serveur local :

```sh
git clone https://github.com/MrP1xel/Sandbox-Island.git
cd Sandbox-Island
python3 -m http.server 8000
```

Puis ouvre <http://localhost:8000>.

Pour tout voir d'un coup, clique sur « Nouvelle île » en haut à droite et choisis **Petit bourg**.

## Ce qu'on peut faire

- **Façonner le terrain** avec 12 outils : montagnes, plages, rivières qui coulent vers la mer, grottes creusées dans la roche.
- **Construire** avec 405 éléments, dont 135 briques, en 18 couleurs. Beaucoup de bâtiments peuvent gagner des étages.
- **Faire vivre l'île** : les trains suivent leurs rails et s'arrêtent en gare, les voitures roulent sur les routes, les avions attendent leur tour pour décoller, les animaux se promènent.
- **Changer l'ambiance** : heure du jour, fenêtres allumées la nuit, sons et boîte à musique.
- **Déclencher une catastrophe** : tsunami, volcan, météorite ou séisme. Un seul Ctrl+Z remet tout en place.

| | |
|---|---|
| ![Outils de terrain et main géante](docs/captures/faconner.jpg) | ![Catalogue de construction](docs/captures/construire.jpg) |
| Façonner l'île avec la main géante | Choisir et poser un bâtiment |
| ![Le Petit bourg la nuit](docs/captures/nuit.jpg) | ![Vue en coupe d'une montagne](docs/captures/vue-en-coupe.jpg) |
| La nuit, les fenêtres s'allument | La vue en coupe montre l'intérieur des grottes |
| ![Éruption volcanique](docs/captures/volcan.jpg) | ![Tsunami sur le Petit bourg](docs/captures/tsunami.jpg) |
| La lave descend jusqu'à la mer | Un tsunami atteint la côte |

## Commandes principales

| Commande | Action |
|---|---|
| Clic gauche | Façonner, poser, glisser |
| Clic droit | Tourner la vue |
| Molette | Zoomer |
| ZQSD ou flèches | Se déplacer |
| R | Tourner l'objet |
| Ctrl+Z, Ctrl+Y | Annuler, rétablir |

La liste complète est dans le [manuel](docs/MANUEL.md).

## Documentation

- [Manuel du joueur](docs/MANUEL.md) : outils, construction, trains, avions, catastrophes, sauvegarde.
- [Documentation technique](docs/ARCHITECTURE.md) : organisation du code, terrain, ajout d'un élément.

## Technique

Le jeu est écrit en JavaScript, sans étape de compilation, avec [Three.js](https://threejs.org/) r188, inclus dans `js/three.js` (licence MIT). Tous les modèles et tous les sons sont créés par le code. La police Baloo 2 vient de Google Fonts ; sans connexion, le jeu utilise une police du système.
