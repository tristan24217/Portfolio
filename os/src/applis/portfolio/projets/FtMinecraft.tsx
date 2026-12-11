import { ExternalLink, FileText } from 'lucide-react'
import { Capture, EnTete, Fiche } from './elements'

const DOSSIER = 'projets/ft-minecraft/'

const AMBIANCES: [string, string][] = [
  ['riviere.webp', 'Coucher de soleil : ombres longues et brouillard orangé'],
  ['grotte.webp', "Dans une grotte, l'occlusion ambiante assombrit les recoins"],
  ['nuit.webp', 'La lune, les étoiles et les nuages en volume'],
  ['lac.webp', 'Un lac gelé, avec la main du joueur'],
]

export default function FtMinecraft() {
  return (
    <>
      <EnTete
        titre="ft_minecraft"
        accroche="Un monde de cubes infini, en Java, sans moteur de jeu."
        technos={['java', 'opengl', 'maven']}
        infos={[
          ['Cadre', 'Perso'],
          ['Année', '2026'],
          ['Rendu', 'OpenGL 3.3'],
          ['Bibliothèque', 'LWJGL'],
        ]}
        liens={[
          { nom: 'Code source', lien: 'https://github.com/tristan24217/ft-minecraft', Icone: ExternalLink },
          {
            nom: 'Rapport',
            lien: 'https://github.com/tristan24217/ft-minecraft/blob/main/docs/rapport.pdf',
            Icone: FileText,
          },
        ]}
      />

      <Capture image={`${DOSSIER}couchant.webp`} legende="Coucher de soleil sur un canyon" grande />

      <section className="pr-section">
        <h2>Le projet</h2>
        <p>
          Un jeu de type Minecraft, écrit en Java avec un rendu OpenGL fait main. LWJGL ne donne accès qu'à la fenêtre,
          à OpenGL et au son : tout le reste est écrit à la main, du bruit qui génère le terrain jusqu'à la police de
          caractères.
        </p>
        <p>
          Le monde est infini et généré à la volée. On y marche, on nage, on vole, on casse et on pose des blocs, seul
          ou à plusieurs en réseau local. La nuit, des zombies sortent et nous poursuivent, jusqu'à ce que le soleil les
          brûle.
        </p>
        <p>
          C'est un projet personnel : il suit le sujet ft_minecraft de 42 comme fil conducteur, sans avoir été rendu à
          l'école.
        </p>
      </section>

      <Fiche
        chiffres={[
          ['8', 'biomes'],
          ['37', 'types de blocs'],
          ['17', 'musiques'],
          ['~10 000', 'lignes de code'],
        ]}
      />

      <section className="pr-section">
        <h2>Sous le capot</h2>

        <div className="pr-bloc">
          <div>
            <h3>Un monde sans fin</h3>
            <p>
              Tout part d'un bruit de Perlin écrit à la main, qui ne se répète jamais : le monde a été généré jusqu'à
              100 millions de blocs de l'origine. Trois cartes de climat choisissent parmi huit biomes, et près des
              frontières leurs reliefs se mélangent, pour qu'aucune falaise n'apparaisse.
            </p>
            <p>
              Les rivières suivent les lignes où un bruit s'annule, les grottes sont creusées en tunnels sinueux, et
              chaque arbre est construit à partir de paramètres tirés au hasard : il n'y en a pas deux pareils.
            </p>
          </div>
          <Capture image={`${DOSSIER}prairie.webp`} legende="Une prairie fleurie, avec des montagnes au loin" />
        </div>

        <div className="pr-bloc pr-bloc-inverse">
          <div>
            <h3>Le terrain ne passe jamais par le réseau</h3>
            <p>
              Il y a toujours un serveur, même en solo : il garde les blocs modifiés, fait avancer l'heure et fait vivre
              les zombies, 20 fois par seconde. En solo, il tourne dans le même programme ; en réseau, les mêmes
              messages passent par TCP.
            </p>
            <p>
              Chaque joueur génère lui-même le terrain à partir de la graine du monde, et le serveur n'envoie que les
              blocs modifiés. La génération doit donc donner exactement le même monde, dans n'importe quel ordre et sur
              plusieurs threads à la fois.
            </p>
          </div>
          <Capture image={`${DOSSIER}joueurs.webp`} legende="Trois joueurs connectés, et le chat en bas à gauche" />
        </div>

        <h3 className="pr-titre-seul">Un rendu fait main</h3>
        <p>
          Chaque image passe par plusieurs étapes : une carte d'ombres vue depuis le soleil, le ciel calculé pixel par
          pixel, les blocs, une occlusion ambiante en espace écran, puis l'eau transparente et les nuages. Une journée
          dure 20 minutes, et l'heure fixe toutes les couleurs, du ciel au brouillard.
        </p>
        <p>
          Le jeu ne charge aucune image : les textures sont dessinées par le code. Et pour économiser la mémoire de la
          carte graphique, chaque sommet tient dans un seul entier de 32 bits. En forêt, environ 500 000 triangles sont
          dessinés par image, à 144 images par seconde sur mon ordinateur portable.
        </p>
        <div className="mc-galerie">
          {AMBIANCES.map(([image, legende]) => (
            <figure key={image}>
              <img src={`${import.meta.env.BASE_URL}${DOSSIER}${image}`} alt={legende} loading="lazy" />
              <figcaption>{legende}</figcaption>
            </figure>
          ))}
        </div>

        <div className="pr-bloc">
          <div>
            <h3>Des zombies la nuit</h3>
            <p>
              Le serveur fait apparaître les zombies à la tombée de la nuit, entre 24 et 48 blocs de chaque joueur. Ils
              repèrent un joueur à 32 blocs, le poursuivent en sautant les marches, et frappent une fois par seconde.
            </p>
            <p>
              Au lever du soleil, ceux qui sont à découvert prennent feu, un par un : chacun a son propre seuil de
              lumière. Ceux qui se sont abrités survivent.
            </p>
          </div>
          <Capture image={`${DOSSIER}zombies.webp`} legende="Des zombies approchent, en pleine nuit" />
        </div>

        <div className="pr-bloc pr-bloc-texte">
          <div>
            <h3>Du son en 3D</h3>
            <p>
              Chaque son est placé dans l'espace avec OpenAL. Sous l'eau, un filtre coupe les aigus ; dans une grotte,
              le jeu lance 26 rayons autour du joueur pour mesurer la taille de la cavité et règle l'écho en fonction. La
              musique change selon le biome, la nuit ou les grottes.
            </p>
          </div>
          <div>
            <h3>Tester sans jouer</h3>
            <p>
              Le jeu a aussi été testé sans le lancer : des programmes génèrent du terrain ou simulent la physique, des
              robots se connectent au vrai serveur pour tester le multijoueur, et des parties tournent sur un écran
              virtuel, pilotées par des touches simulées.
            </p>
          </div>
        </div>
      </section>

      <p className="pr-credits">
        Sons et musiques : Minetest Game et VoxeLibre, sous licences libres.{' '}
        <a href="https://github.com/tristan24217/ft-minecraft/blob/main/CREDITS-SONS.md" target="_blank" rel="noreferrer">
          Auteurs et licences
        </a>
      </p>
    </>
  )
}
