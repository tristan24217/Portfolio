import { ExternalLink } from 'lucide-react'
import { EnTete, Fiche } from './elements'

const BASE = `${import.meta.env.BASE_URL}projets/ft-transcendence/`

const NIVEAUX = [
  ['Erreur de visée', '25 px', '15 px', '5 px'],
  ['Temps de réaction', '350 ms', '200 ms', '30 ms'],
  ['Hésitations', '20 %', '12 %', '3 %'],
  ['Vitesse', '75 %', '100 %', '135 %'],
]

const CAPTURES: [string, string][] = [
  ['bonus.webp', 'Thème Synthwave : un power-up apparaît au milieu'],
  ['raquette.webp', 'La raquette de droite, agrandie pendant 8 secondes'],
  ['mono.webp', 'Le thème Mono'],
  ['victoire.webp', "Fin de partie : le résultat part dans l'historique"],
]

export default function FtTranscendence() {
  return (
    <>
      <EnTete
        titre="ft_transcendence"
        accroche="Un Pong en ligne, de la page web à la base de données."
        technos={['typescript', 'react', 'fastify', 'postgresql', 'docker']}
        infos={[
          ['Cadre', '42'],
          ['Année', '2026'],
          ['Temps réel', 'WebSockets'],
          ['Déploiement', 'Docker Compose'],
        ]}
        liens={[{ nom: 'Code source', lien: 'https://github.com/42-Cursus-treig/ft-transcendence', Icone: ExternalLink }]}
      />

      <figure className="ft-video">
        <video src={`${BASE}echange.mp4`} poster={`${BASE}echange.webp`} autoPlay muted loop playsInline />
        <figcaption>Un échange en thème Classique : l'IA du jeu, en niveau Normal, joue des deux côtés</figcaption>
      </figure>

      <section className="pr-section">
        <h2>Le projet</h2>
        <p>
          ft_transcendence est le dernier projet du tronc commun de 42 : une application web complète, construite
          autour d'un Pong. On s'inscrit avec un email ou son compte 42, puis on joue à deux sur le même clavier, contre
          une IA, ou en ligne contre un autre joueur, en temps réel.
        </p>
        <p>
          Le sujet impose une base et laisse choisir des modules. J'ai pris ceux qui touchent au jeu et au temps réel :
          frameworks front et back, WebSockets, joueurs à distance, adversaire IA, ORM, connexion avec 42, trois langues
          et personnalisation des parties.
        </p>
      </section>

      <Fiche
        chiffres={[
          ['9', 'modules'],
          ['3', "niveaux d'IA"],
          ['3', 'langues'],
          ['~5 500', 'lignes de code'],
        ]}
      />

      <section className="pr-section">
        <h2>Sous le capot</h2>

        <h3 className="pr-titre-seul">Le serveur fait autorité</h3>
        <p>
          En ligne, seul le serveur fait tourner la partie, à 60 images par seconde. Les navigateurs ne lui envoient que
          les touches enfoncées et reçoivent l'état du jeu 30 fois par seconde : les deux écrans montrent toujours la
          même chose, et personne ne peut tricher.
        </p>
        <p>
          Si un joueur perd la connexion, la partie se met en pause. Il a 15 secondes pour revenir, sinon son adversaire
          gagne par forfait. Le moteur du jeu est le même des deux côtés : le navigateur s'en sert pour les parties
          locales.
        </p>

        <div className="pr-bloc pr-bloc-inverse">
          <div>
            <h3>Une IA qui regarde une fois par seconde</h3>
            <p>
              Le sujet l'impose : l'IA ne voit le terrain qu'une fois par seconde, et joue avec les mêmes touches qu'un
              joueur. À chaque coup d'oeil, elle calcule où la balle va arriver, rebonds compris, puis elle s'y dirige
              à l'aveugle.
            </p>
            <p>
              Pour rester battable, elle se trompe exprès : une erreur sur sa visée, un temps de réaction, et parfois
              une hésitation. Les trois niveaux ne règlent que ces défauts.
            </p>
          </div>
          <table className="ft-niveaux">
            <thead>
              <tr>
                <th />
                <th>Facile</th>
                <th>Normal</th>
                <th>Difficile</th>
              </tr>
            </thead>
            <tbody>
              {NIVEAUX.map(([nom, ...valeurs]) => (
                <tr key={nom}>
                  <th>{nom}</th>
                  {valeurs.map((v, i) => (
                    <td key={i}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="pr-bloc">
          <div>
            <h3>Une partie sur mesure</h3>
            <p>
              Avant de jouer, on règle la vitesse de la balle, la taille des raquettes et le score à atteindre, et on
              choisit un thème : Classique, Synthwave ou Mono.
            </p>
            <p>
              Avec les power-ups, un bonus apparaît de temps en temps au milieu du terrain. Celui qui l'atteint avec la
              balle agrandit sa raquette, rétrécit celle de l'adversaire ou inverse ses commandes, pendant quelques
              secondes.
            </p>
          </div>
          <img className="ft-reglages" src={`${BASE}reglages.webp`} alt="Les réglages d'une partie" loading="lazy" />
        </div>

        <div className="ft-galerie">
          {CAPTURES.map(([image, legende]) => (
            <figure key={image}>
              <img src={`${BASE}${image}`} alt={legende} loading="lazy" />
              <figcaption>{legende}</figcaption>
            </figure>
          ))}
        </div>

        <div className="pr-bloc pr-bloc-texte">
          <div>
            <h3>Des comptes sûrs</h3>
            <p>
              Les mots de passe sont hachés avec Argon2id, et la session tient dans un cookie que le JavaScript de la
              page ne peut pas lire. Le même cookie authentifie la connexion WebSocket, puisqu'un navigateur ne peut pas
              y ajouter d'en-tête.
            </p>
          </div>
          <div>
            <h3>Une seule commande</h3>
            <p>
              Un <code>docker compose up</code> lance la base, le serveur, le site et Nginx, qui sert le tout en HTTPS.
              Les migrations de la base s'appliquent toutes seules, et une intégration continue compile chaque push.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
