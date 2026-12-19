import { ExternalLink, FileText } from 'lucide-react'
import { Capture, EnTete, Fiche } from './elements'

const DOSSIER = 'projets/ft-minecraft/'

const AMBIANCES: [string, string][] = [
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
          Il s'agit de mon plus gros projet : un jeu de type Minecraft, écrit en Java avec un rendu OpenGL fait main.
          C'est un projet personnel, grandement inspiré du sujet 42 ft_minecraft.
        </p>
        <p>
          Le monde est infini et généré à la volée. On y marche, on nage, on vole, on casse et on pose des blocs, seul
          ou à plusieurs en réseau local. La nuit, des zombies sortent et nous poursuivent, jusqu'à ce que le soleil les
          brûle.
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

        {/* Quatre cartes de même forme : une capture, un titre, un paragraphe */}
        <div className="mc-cartes">
          <article>
            <Capture image={`${DOSSIER}prairie.webp`} legende="Une prairie fleurie, avec des montagnes au loin" />
            <h3>Un monde sans fin</h3>
            <p>
              Tout part d'un bruit de Perlin écrit à la main, qui ne se répète jamais. Des cartes de climat répartissent
              huit biomes dont les reliefs se fondent aux frontières, puis viennent les rivières, les grottes et des
              arbres construits au hasard.
            </p>
          </article>

          <article>
            <Capture image={`${DOSSIER}joueurs.webp`} legende="Trois joueurs connectés, et le chat en bas à gauche" />
            <h3>Le terrain ne passe jamais par le réseau</h3>
            <p>
              Un serveur tourne toujours, même en solo : il garde les blocs modifiés, fait avancer l'heure et fait vivre
              les zombies. Chaque joueur génère lui-même le terrain à partir de la graine du monde, et le serveur
              n'envoie que les modifications.
            </p>
          </article>

          <article>
            <Capture image={`${DOSSIER}riviere.webp`} legende="Coucher de soleil : ombres longues et brouillard orangé" />
            <h3>Un rendu fait main</h3>
            <p>
              Chaque image enchaîne une carte d'ombres, le ciel calculé pixel par pixel, les blocs, une occlusion
              ambiante, puis l'eau et les nuages, et l'heure de la journée règle toutes les couleurs. Même les textures
              sont dessinées par le code : le jeu ne charge aucune image.
            </p>
          </article>

          <article>
            <Capture image={`${DOSSIER}zombies.webp`} legende="Des zombies approchent, en pleine nuit" />
            <h3>Des nuits animées</h3>
            <p>
              À la tombée de la nuit, des zombies apparaissent autour des joueurs et les poursuivent. Au lever du soleil,
              ceux qui sont restés à découvert prennent feu. Les sons sont placés dans l'espace : l'eau étouffe les
              aigus, l'écho d'une grotte dépend de sa taille, et la musique change avec le biome et l'heure.
            </p>
          </article>
        </div>

        <div className="mc-galerie">
          {AMBIANCES.map(([image, legende]) => (
            <figure key={image}>
              <img src={`${import.meta.env.BASE_URL}${DOSSIER}${image}`} alt={legende} loading="lazy" />
              <figcaption>{legende}</figcaption>
            </figure>
          ))}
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
