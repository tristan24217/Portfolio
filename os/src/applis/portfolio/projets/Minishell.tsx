import { useEffect, useRef, useState } from 'react'
import { ExternalLink } from 'lucide-react'
import { lireReglages } from '../../../reglages/reglages'
import { EnTete, Fiche } from './elements'

type Ligne = { invite?: string; texte: string; erreur?: boolean }

const saisie = (texte: string, invite = 'minishell$ '): Ligne => ({ invite, texte })
const sortie = (texte: string, erreur = false): Ligne => ({ texte, erreur })

const SESSION: Ligne[] = [
  saisie('ls'),
  sortie('fruits.txt'),
  saisie('cat fruits.txt | grep es | wc -l'),
  sortie('3'),
  saisie('sort -r < fruits.txt > tries.txt'),
  saisie('echo cerises >> tries.txt'),
  saisie('cat tries.txt'),
  sortie('pommes'),
  sortie('poires'),
  sortie('kiwis'),
  sortie('bananes'),
  sortie('cerises'),
  saisie('cat << FIN'),
  saisie('le heredoc', '> '),
  saisie("s'arrête à FIN", '> '),
  saisie('FIN', '> '),
  sortie('le heredoc'),
  sortie("s'arrête à FIN"),
  saisie('commande_inconnue'),
  sortie('minishell: commande_inconnue: command not found', true),
  saisie('echo $?'),
  sortie('127'),
  saisie('exit'),
  sortie('exit'),
]

const GUILLEMETS: Ligne[] = [
  saisie('export NOM=Tristan'),
  saisie(`echo "Bonjour $NOM" 'Bonjour $NOM'`),
  sortie('Bonjour Tristan Bonjour $NOM'),
  saisie(`echo "'$NOM'" '"$NOM"'`),
  sortie(`'Tristan' "$NOM"`),
  saisie('unset NOM'),
  saisie('echo "[$NOM]"'),
  sortie('[]'),
  saisie(''),
]

const PROCESSUS: Ligne[] = [
  saisie('ps --forest -o pid,ppid,args -p 534 --ppid 534', '$ '),
  sortie('  PID  PPID COMMAND'),
  sortie('  534   531 ./minishell'),
  sortie('  535   534  \\_ cat'),
  sortie('  536   534  \\_ grep pomme'),
  sortie('  537   534  \\_ wc -l'),
]

function Lignes({ lignes, curseur }: { lignes: Ligne[]; curseur?: boolean }) {
  return (
    <>
      {lignes.map((l, i) => (
        <div key={i} className={l.erreur ? 'ms-erreur' : undefined}>
          {l.invite !== undefined && <span className={l.invite === '> ' ? 'ms-invite-suite' : 'ms-invite'}>{l.invite}</span>}
          {l.texte}
          {curseur && i === lignes.length - 1 && <span className="ms-curseur" />}
        </div>
      ))}
    </>
  )
}

function Terminal({ titre, lignes }: { titre: string; lignes: Ligne[] }) {
  return (
    <figure className="ms-terminal">
      <figcaption>{titre}</figcaption>
      <pre>
        <Lignes lignes={lignes} curseur={lignes[lignes.length - 1].invite !== undefined} />
      </pre>
    </figure>
  )
}

function TerminalAnime() {
  const [etape, setEtape] = useState({ ligne: 0, lettres: 0 })
  const ecran = useRef<HTMLPreElement>(null)
  const immobile =
    lireReglages().animationsReduites || window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    if (immobile) return
    const { ligne, lettres } = etape
    let delai: number
    let suite: { ligne: number; lettres: number }
    if (ligne >= SESSION.length) {
      delai = 4000
      suite = { ligne: 0, lettres: 0 }
    } else {
      const l = SESSION[ligne]
      if (l.invite !== undefined && lettres < l.texte.length) {
        delai = lettres === 0 ? 500 : 35 + Math.random() * 45
        suite = { ligne, lettres: lettres + 1 }
      } else {
        delai = l.invite !== undefined ? 280 : 60
        suite = { ligne: ligne + 1, lettres: 0 }
      }
    }
    const minuteur = window.setTimeout(() => setEtape(suite), delai)
    return () => window.clearTimeout(minuteur)
  }, [etape, immobile])

  useEffect(() => {
    const el = ecran.current
    if (el) el.scrollTop = el.scrollHeight
  }, [etape])

  let visibles: Ligne[]
  if (immobile) visibles = SESSION
  else {
    visibles = SESSION.slice(0, etape.ligne)
    const courante = SESSION[etape.ligne]
    if (courante?.invite !== undefined) visibles.push({ ...courante, texte: courante.texte.slice(0, etape.lettres) })
    else if (etape.ligne >= SESSION.length || !courante) visibles = SESSION
  }

  return (
    <figure className="ms-terminal ms-terminal-principal">
      <figcaption>minishell - ~/demo</figcaption>
      <pre ref={ecran}>
        <Lignes lignes={visibles} curseur={!immobile && etape.ligne < SESSION.length} />
      </pre>
    </figure>
  )
}

export default function Minishell() {
  return (
    <>
      <EnTete
        titre="minishell"
        accroche="Un petit bash, recodé en C."
        technos={['c', 'linux', 'doxygen']}
        infos={[
          ['Cadre', '42'],
          ['Année', '2025'],
          ['Modèle', 'bash'],
          ['Saisie', 'readline'],
        ]}
        liens={[{ nom: 'Code source', lien: 'https://github.com/42-Cursus-treig/minishell', Icone: ExternalLink }]}
      />

      <div className="ms-ouverture">
        <TerminalAnime />
        <p className="ms-legende">Une session enregistrée dans minishell, rejouée telle quelle</p>
      </div>

      <section className="pr-section">
        <h2>Le projet</h2>
        <p>
          minishell, c'est recoder un petit bash : afficher une invite, lire la ligne tapée, la découper, puis lancer les
          programmes demandés en les reliant entre eux. Le sujet fixe le périmètre : guillemets, variables, redirections,
          pipes, signaux et sept commandes intégrées.
        </p>
        <p>
          C'est le projet où l'on voit ce qui se cache derrière une simple ligne de terminal : fork, execve, pipe, dup2
          et wait. Et toute la mémoire se gère à la main, dans un programme qui doit tourner longtemps sans fuir.
        </p>
      </section>

      <Fiche
        chiffres={[
          ['7', 'commandes intégrées'],
          ['4', 'redirections'],
          ['0', 'variable globale'],
          ['~2 000', 'lignes de C'],
        ]}
      />

      <section className="pr-section">
        <h2>Sous le capot</h2>

        <div className="pr-bloc">
          <div>
            <h3>Un processus par commande</h3>
            <p>
              La ligne est d'abord découpée en mots et en opérateurs, puis regroupée en commandes. minishell lance
              ensuite un processus enfant par commande, relie la sortie de chacune à l'entrée de la suivante, et attend
              qu'elles aient toutes fini. Le code de retour de la dernière devient <code>$?</code>.
            </p>
            <p>
              Seules exceptions : <code>cd</code>, <code>export</code> et les autres commandes intégrées, lancées seules,
              tournent dans le shell lui-même. Dans un enfant, elles modifieraient un processus qui disparaît aussitôt.
            </p>
          </div>
          <Terminal titre="Un autre terminal, pendant « cat | grep pomme | wc -l »" lignes={PROCESSUS} />
        </div>

        <div className="pr-bloc pr-bloc-inverse">
          <div>
            <h3>Guillemets et variables</h3>
            <p>
              Entre guillemets simples, rien n'est interprété. Entre guillemets doubles, les variables sont remplacées
              par leur valeur et les espaces sont gardés tels quels. Une variable qui n'existe pas devient une chaîne
              vide, comme dans bash.
            </p>
          </div>
          <Terminal titre="minishell - ~/demo" lignes={GUILLEMETS} />
        </div>

        <div className="pr-bloc pr-bloc-texte">
          <div>
            <h3>Le heredoc</h3>
            <p>
              Avec <code>cat &lt;&lt; FIN</code>, minishell lit les lignes suivantes jusqu'au mot FIN, les écrit dans un
              fichier temporaire et le donne en entrée à la commande.
            </p>
          </div>
          <div>
            <h3>Les signaux</h3>
            <p>
              Ctrl-C efface la ligne en cours et affiche une nouvelle invite, Ctrl-\ ne fait rien, et Ctrl-D sur une
              ligne vide quitte le shell. Comme dans bash.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
