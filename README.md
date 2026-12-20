# Portfolio 3D

Mon portfolio sous forme de scène 3D : un bureau qu'on explore dans le navigateur. Un clic sur l'écran de
l'ordinateur fait zoomer la caméra sur un petit système d'exploitation, inspiré de Hyprland, où se trouvent mon
parcours, mes projets et quelques applis.

🌐 **[tristan24217.github.io/Portfolio](https://tristan24217.github.io/Portfolio/)**

![Aperçu du portfolio](public/og.jpg)

## Stack

- **Vite**, **React** et **TypeScript**
- **Three.js** via [React Three Fiber](https://r3f.docs.pmnd.rs/) et drei
- **Blender** pour la modélisation et le baking de l'éclairage
- **GitHub Pages** pour l'hébergement

## Démarrage

```bash
npm install
npm run dev      # la scène, sur http://localhost:5173
npm run dev:os   # l'OS, sur http://localhost:5174/os/ (dans un second terminal)
```

L'OS lit deux variables dans `os/.env.local` : `VITE_YOUTUBE_CLE` (API YouTube Data v3, pour l'appli Musique) et
`VITE_FORMULAIRE_URL` (formulaire de contact).

## Organisation

```
src/       la scène 3D
os/        l'OS affiché sur l'écran, une app Vite à part servie sur /os/
scripts/   la playlist de l'appli Musique, renouvelée chaque lundi depuis Spotify
modeles/   le modèle exporté de Blender, optimisé dans public/ par npm run modele
```

## Inspiration

Inspiré par [henryheffernan.com](https://henryheffernan.com/)
([dépôt](https://github.com/henryjeff/portfolio-website)), avec une direction artistique et une scène
entièrement personnelles : plus réaliste et plus moderne.

## Crédits

- Polices : [Fraunces](https://fonts.google.com/specimen/Fraunces),
  [JetBrains Mono](https://www.jetbrains.com/lp/mono/) et
  [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P), sous licence SIL Open Font License
- Icônes : [Lucide](https://lucide.dev/), [Simple Icons](https://simpleicons.org/) et
  [React Icons](https://react-icons.github.io/react-icons/)
- Éclairage : HDRI Potsdamer Platz de [Poly Haven](https://polyhaven.com/), CC0
- Fonds d'écran : en partie issus de [KDE Plasma](https://invent.kde.org/plasma/plasma-workspace-wallpapers)
- Paroles : [LRCLIB](https://lrclib.net/)
