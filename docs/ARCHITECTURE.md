# Documentation technique

## Principe

Le jeu est une page statique. `index.html` contient l'interface et les styles, puis charge les scripts de `js/` avec des balises `<script>` classiques. Il n'y a ni module, ni dépendance à installer, ni compilation.

Tous les fichiers partagent la même portée globale : **l'ordre de chargement compte**, car chaque fichier utilise les noms déclarés par les précédents. Un même nom ne peut pas être déclaré dans deux fichiers.

## Fichiers, dans l'ordre de chargement

| Fichier | Rôle |
|---|---|
| `three.js` | Three.js r188, regroupé et minifié, exposé dans la variable `THREE` |
| `terrain.js` | Champ de densité, outils de sculpture (`Sculpt`), maillage du sol |
| `builder.js` | Classe `Bld`, qui assemble des formes simples en une géométrie colorée |
| `world.js` | Scène, lumière selon l'heure, matières, herbe et petits décors |
| `mer.js` | Houle, écume, rivières et niveau d'eau suivi par les bateaux |
| `catalog.js` | Palette, catégories, `def()` et premiers éléments du catalogue |
| `briques.js` | Briques supplémentaires |
| `ville.js` | Étages, bâtiments de ville, rues et plage |
| `transports.js` | Modèles des rails, trains, voitures, bateaux et avions |
| `ski.js` | Neige, remontées et station de ski |
| `energie.js` | Digues, barrages et lacs, éoliennes, lignes électriques |
| `parc.js` | Manèges, montagnes russes, hôtel et parkings |
| `monde.js` | Décors (`DECOR`) et météo (`METEO`) |
| `balade.js` | Promenade à pied ou à bord (`Bal`) |
| `merveilles.js` | Monuments et créatures fantastiques |
| `items.js` | Objets posés : instances, ressorts, animaux, particules |
| `rendu.js` | Tri de ce qui est dessiné, modèles allégés, voisinage des objets |
| `anime.js` | Pièces animées attachées à un objet, éléments tendus entre deux points |
| `sound.js` | Sons synthétisés (`Snd`) |
| `hand.js` | La main géante (`Hand`) |
| `islands.js` | Îles de départ (`GEN`), `serialize()` et `deserialize()` |
| `reseau.js` | Raccord des voies, circulation des trains, voitures et avions, aimant |
| `iles.js` | Île surprise, carnet d'îles, export et import |
| `cata.js` | Catastrophes naturelles |
| `main.js` | Outils, caméra, interface, historique, sauvegarde et boucle principale |

## Terrain

Le sol est un volume, pas une simple carte de hauteurs : c'est ce qui permet de vraies grottes. Le tableau `D` contient une densité par point (positive dans la matière, négative dans l'air), et la surface est maillée par la méthode « surface nets ».

| Constante | Valeur | Sens |
|---|---|---|
| `WS` | 112 | Côté du monde, en unités |
| `G` | 2 | Points de grille par unité |
| `N` | 224 | Points de grille par côté |
| `NY` | 44 | Hauteur du volume |
| `SEA` | 9.5 | Niveau de la mer |
| `CS` | 32 | Côté d'un morceau de terrain, en points |

`H` donne la hauteur du sol, `RW` le niveau des rivières (−1 sans rivière) et `PAINT` la matière peinte. Seuls les morceaux modifiés sont recalculés.

## Objets

Chaque type d'élément est décrit une fois dans `DEF`. Les objets d'un même type sont dessinés ensemble avec une `InstancedMesh`, ce qui permet d'en poser beaucoup.

### Ajouter un élément

```js
def('banquet', 'deco', 'Grande table', b => {
  b.box(3, .15, 1, 0, .8, 0, '#cf9a6c');
  for (const x of [-1.3, 1.3]) b.cyl(.08, .08, .8, x, 0, 0, '#a87454');
});
```

Les arguments sont la clé, la catégorie, le nom affiché, la fonction qui construit le modèle, puis des options facultatives. Place l'appel après la définition de `def`, dans `catalog.js` ou un fichier chargé ensuite. L'élément apparaît alors dans le catalogue, avec sa vignette.

La clé est écrite dans les sauvegardes : ne la renomme pas après coup, sinon les objets concernés disparaissent au chargement.

Formes de base de `Bld` : `box`, `cyl`, `cone`, `ball`, `blob`, `tor`, `poly`, `add` (géométrie Three.js quelconque) et `at` (repère déplacé et tourné).

Quelques options :

| Option | Effet |
|---|---|
| `tint: 1` | Le joueur peut choisir la couleur (parties dessinées avec `t: 1`) |
| `c` | Couleur de départ, indice dans `PAL` |
| `block: [l, h, p]` | Brique alignée sur la grille, hauteur en demi-briques |
| `float` | Flotte sur l'eau |
| `walk`, `swim`, `fly` | Se promène, nage, vole |
| `run` | Circule sur une voie (`'rail'` par exemple) |
| `sats: it => [[type, {c}]]` | Pièces animées attachées à l'objet, listées dans `it.sat` |
| `anim(it, T, dt)` | Appelée à chaque image ; `satP(it, s, x, y, z, r)` place une pièce dans le repère de l'objet |
| `tend(it, L)` | Élément tendu entre deux points ; `it.e` contient l'arrivée |

## Annulation

Chaque action est encadrée par `begin()` et `commit()`. L'entrée d'historique garde les morceaux de terrain modifiés et les objets ajoutés, retirés ou déplacés. Une catastrophe entière forme une seule entrée.

## Sauvegarde

`serialize()` produit un texte JSON (version 2) avec l'heure, le décor, la météo, la caméra, le terrain compressé et la liste des objets. Il est écrit dans `localStorage`, sous la clé `petite-ile-1` (à garder telle quelle : la changer ferait perdre les îles déjà sauvegardées), environ 1,5 seconde après une modification. `deserialize()` lit aussi la version 1, dont la grille était deux fois plus large.

## Fluidité

Avant chaque image, `prepRendu()` choisit ce qui part vers la carte graphique :

- Chaque groupe d'objets garde toutes ses matrices en mémoire (`M`, `C`, `E`). Seules les instances proches du champ de vision sont copiées dans les tampons dessinés, et seulement si quelque chose a changé. **Écrire une matrice passe donc par `writeM()`, jamais par `setMatrixAt()`.** Pour la relire, utilise `matP()`.
- De loin, un modèle allégé remplace l'original. Il est fabriqué par la même fonction, avec `new Bld(true)` : arêtes vives et moins de facettes. Cette fonction doit donc donner le même résultat à chaque appel.
- Les pièces d'un modèle sont rangées de la plus grande à la plus petite. Celles qui feraient moins d'un pixel ne sont pas dessinées, et les ombres ignorent les plus petites.
- L'herbe et la mer sont découpées en carrés ; ceux qui sont hors champ sont ignorés.

Côté calcul, `autourDe()` range les objets fixes par cases de 10 unités : un animal n'examine que ses voisins.

La boucle `frame()` mesure la durée des images. Si le jeu ralentit, il baisse la finesse d'affichage, et la rétablit si cela n'aide pas. Les ombres ne sont pas recalculées à chaque image.
