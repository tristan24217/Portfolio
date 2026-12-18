import type { ComponentType } from 'react'
import { Box, Code, Gamepad2, type LucideIcon } from 'lucide-react'
import DoomLike from './DoomLike'
import FtMinecraft from './FtMinecraft'
import FtTranscendence from './FtTranscendence'
import Minishell from './Minishell'
import PeaceBreak from './PeaceBreak'
import SimsEngine from './SimsEngine'
import type { TechnoId } from './technos'

export type VoletId = 'jeux' | 'programmation' | '3d'

export type Volet = {
  id: VoletId
  titre: string
  sousTitre: string
  Icone: LucideIcon
  galerie?: boolean
}

export type Projet = {
  id: string
  volet: VoletId
  titre: string
  langage?: string
  cadre: 'Perso' | '42' | 'Université'
  annee?: string
  accroche?: string
  technos?: TechnoId[]
  // Images de la carte
  vignette?: { images: string[]; telephone?: boolean }
  documents?: { fichier: string; legende?: string }[]
  // Page de détail du projet
  Page?: ComponentType
  enCours?: boolean
  // Texte du cadre vide quand le projet n'a pas encore d'image
  attente?: string
}

export const VOLETS: Volet[] = [
  { id: 'jeux', titre: 'Jeux', sousTitre: 'vidéo', Icone: Gamepad2 },
  { id: 'programmation', titre: 'Programmation', sousTitre: 'Logiciel et système', Icone: Code },
  { id: '3d', titre: 'Rendu', sousTitre: '& animation', Icone: Box, galerie: true },
]

export const PROJETS: Projet[] = [
  {
    id: 'peace-break',
    volet: 'jeux',
    titre: 'Peace Break',
    langage: 'Dart',
    cadre: '42',
    annee: '2026',
    accroche: 'Un casse-briques arcade pour Android, publié sur F-Droid.',
    technos: ['dart', 'flutter', 'supabase'],
    vignette: { images: ['projets/peace-break/menu.webp', 'projets/peace-break/jeu.webp', 'projets/peace-break/boutique.webp'], telephone: true },
    Page: PeaceBreak,
  },
  {
    id: 'doom-like',
    volet: 'jeux',
    titre: 'Doom-like',
    langage: 'Lua',
    cadre: 'Perso',
    annee: '2026',
    accroche: 'Un jeu de tir à la Doom, codé de zéro en Lua.',
    technos: ['lua', 'love', 'glsl'],
    vignette: { images: ['projets/doom-like/jeu.png'] },
    Page: DoomLike,
  },
  { id: 'platformer', volet: 'jeux', titre: 'Platformer', langage: 'C#', cadre: 'Perso' },
  {
    id: 'ft_minecraft',
    volet: 'jeux',
    titre: 'ft_minecraft',
    langage: 'Java',
    cadre: 'Perso',
    annee: '2026',
    accroche: 'Un monde de cubes infini, en Java, sans moteur de jeu.',
    technos: ['java', 'opengl', 'maven'],
    vignette: { images: ['projets/ft-minecraft/couchant.webp'] },
    Page: FtMinecraft,
  },
  {
    id: 'ft_transcendence',
    volet: 'programmation',
    titre: 'ft_transcendence',
    langage: 'TypeScript',
    cadre: '42',
    annee: '2026',
    accroche: 'Un Pong en ligne, de la page web à la base de données.',
    technos: ['typescript', 'react', 'fastify', 'postgresql', 'docker'],
    vignette: { images: ['projets/ft-transcendence/accueil.webp'] },
    Page: FtTranscendence,
  },
  {
    id: 'simsengine',
    volet: 'programmation',
    titre: 'SimsEngine',
    langage: 'Python',
    cadre: 'Université',
    annee: '2026',
    accroche: 'Des créatures virtuelles qui apprennent à se déplacer toutes seules.',
    technos: ['python', 'numpy', 'latex'],
    vignette: { images: ['projets/simsengine/marche.webp'] },
    Page: SimsEngine,
  },
  {
    id: 'minishell',
    volet: 'programmation',
    titre: 'minishell',
    langage: 'C',
    cadre: '42',
    annee: '2025',
    accroche: 'Un petit bash, recodé en C.',
    technos: ['c', 'linux', 'doxygen'],
    vignette: { images: ['projets/minishell/terminal.webp'] },
    Page: Minishell,
  },
    {
    id: 'plume',
    volet: 'programmation',
    titre: 'Plume',
    langage: 'C',
    cadre: 'Perso',
    annee: '2027',
    accroche: 'Un éditeur de texte pour le terminal, en C, sans aucune bibliothèque.',
    technos: ['c', 'linux'],
    enCours: true,
  },
  // Rendu & animation
  {
    id: 'shaderpixel',
    volet: '3d',
    titre: 'ShaderPixel',
    cadre: '42',
    annee: '2026',
    accroche: "Une salle d'exposition dont chaque oeuvre est un shader : fractales, nuages, verre, métaballes.",
      documents: [
      { fichier: '1_vue_ensemble.png', legende: "Vue d'ensemble" },
      { fichier: '2_oeuvres_en_mouvement.mp4', legende: 'Oeuvres en mouvement' },
      { fichier: '3_jeu_de_la_vie.mp4', legende: 'Jeu de la vie' },
      { fichier: '4_tunnel_de_cristaux.png', legende: 'Tunnel de cristaux' },
    ],
  },
  {
    id: 'mod1',
    volet: '3d',
    titre: 'mod1',
    cadre: '42',
    annee: '2026',
    accroche: 'Un terrain en relief, noyé peu à peu sous la pluie ou balayé par une vague.',
    documents: [
      { fichier: '1_pluie.mp4', legende: 'Pluie' },
      { fichier: '2_vue_2d.png', legende: 'Carte vue de dessus' },
      { fichier: '3_inondation_3d.png', legende: 'Inondation' },
      { fichier: '4_vagues.mp4', legende: 'Vagues' },
    ],
  },
  {
    id: 'humangl',
    volet: '3d',
    titre: 'humangl',
    cadre: '42',
    annee: '2026',
    accroche: 'Un personnage articulé par une pile de matrices, qui marche et qui saute.',
    documents: [{ fichier: '1_marche.mp4' }],
  },
  {
    id: 'scop',
    volet: '3d',
    titre: 'scop',
    cadre: '42',
    annee: '2026',
    accroche: 'Un visualiseur de modèles 3D, des facettes grises à la texture.',
    documents: [{ fichier: '1_rotation.mp4' }],
  },
  {
    id: 'ft_vox',
    volet: '3d',
    titre: 'ft_vox',
    cadre: '42',
    annee: '2026',
    accroche: 'Un monde de blocs infini, généré par bruit de Perlin à mesure que le joueur avance.',
    documents: [
      { fichier: '1_panorama.png', legende: 'Panorama' },
      { fichier: '2_generation.mp4', legende: 'Génération' },
      { fichier: '3_grotte.png', legende: 'Grotte' },
      { fichier: '4_frustum.mp4', legende: 'Frustum culling' },
    ],
  },
  {
    id: 'particle-system',
    volet: '3d',
    titre: 'Particle System',
    cadre: '42',
    annee: '2026',
    accroche: 'Un million de particules calculées par OpenCL, attirées par le curseur.',
    documents: [
      { fichier: '1_attraction.mp4', legende: 'Palette Or' },
      { fichier: '2_sphere.png', legende: 'Palette Néon' },
      { fichier: '3_tourbillon.mp4', legende: 'Palette Aurore' },
      { fichier: '4_palettes.mp4', legende: 'Les cinq palettes' },
    ],
  },
  {
    id: 'splatlab',
    volet: '3d',
    titre: 'SplatLab',
    langage: 'C++',
    cadre: 'Perso',
    annee: '2026',
    accroche: 'Un visualiseur de scènes en Gaussian splatting, écrit de zéro en C++ et OpenGL.',
    technos: ['cpp', 'opengl'],
    documents: [
      { fichier: '1_bonsai.mp4', legende: 'Bonsaï' },
      { fichier: '2_vues.png', legende: 'Vues' },
      { fichier: '3_performances.png', legende: 'Performances' },
      { fichier: '4_scenes.mp4', legende: 'Scènes' },
    ],
  }
]
