import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react'
import { useReglages } from '../../../reglages/reglages'
import Curseur from '../../musique/Curseur'
import type { Projet } from './donnees'

// Dossier des documents d'un projet : os/public/projets/rendu/<id>/
const dossier = (p: Projet) => `${import.meta.env.BASE_URL}projets/rendu/${p.id}/`
const estVideo = (fichier: string) => /\.(mp4|webm)$/i.test(fichier)

// Volet présenté comme un mur d'exposition : une œuvre par cadre et son étiquette.
// Un clic ouvre les documents du projet, qu'on fait défiler comme des photos.
export default function Galerie({ projets }: { projets: Projet[] }) {
  // Projet ouvert, et la fenêtre du portfolio où afficher la visionneuse (par-dessus toute la fenêtre,
  // pas seulement la zone qui défile)
  const [ouvert, setOuvert] = useState<{ projet: Projet; cadre: Element } | null>(null)
  const mur = useRef<HTMLUListElement>(null)
  const ouvrir = (projet: Projet) => {
    const cadre = mur.current?.closest('.portfolio-cadre')
    if (cadre) setOuvert({ projet, cadre })
  }

  return (
    <>
      <ul className="ga-mur" ref={mur}>
        {projets.map((p) => (
          <li key={p.id}>
            <figure className="ga-oeuvre">
              <Cadre projet={p} onOuvrir={() => ouvrir(p)} />
              <Etiquette projet={p} />
            </figure>
          </li>
        ))}
      </ul>
      {ouvert && createPortal(<Visionneuse projet={ouvert.projet} onFermer={() => setOuvert(null)} />, ouvert.cadre)}
    </>
  )
}

function Etiquette({ projet, legende }: { projet: Projet; legende?: string }) {
  return (
    <figcaption className="ga-etiquette">
      <span className="ga-etiquette-titre">
        <strong>{projet.titre}</strong>
        {projet.enCours && <span className="ga-etiquette-encours">En cours</span>}
      </span>
      <span className="ga-etiquette-infos">
        {projet.annee} · {projet.cadre}
      </span>
      {projet.accroche && <span className="ga-etiquette-texte">{projet.accroche}</span>}
      {legende && <span className="ga-etiquette-legende">{legende}</span>}
    </figcaption>
  )
}

function Media({ projet, fichier, vignette }: { projet: Projet; fichier: string; vignette?: boolean }) {
  const { animationsReduites } = useReglages()
  const src = `${dossier(projet)}${fichier}`
  if (!estVideo(fichier)) return <img src={src} alt="" loading={vignette ? 'lazy' : undefined} />
  // #t=0.1 : sans lecture automatique, le navigateur affiche quand même la première image
  return <video src={`${src}#t=0.1`} autoPlay={!animationsReduites} muted loop playsInline preload="metadata" />
}

function Cadre({ projet, onOuvrir }: { projet: Projet; onOuvrir: () => void }) {
  const premier = projet.documents?.[0]
  if (!premier) {
    return (
      <div className="ga-cadre ga-vide">
        {projet.enCours ? <em className="pj-en-cours">En cours</em> : <em>{projet.attente ?? 'Bientôt'}</em>}
      </div>
    )
  }
  const nb = projet.documents!.length
  return (
    <button className="ga-cadre" onClick={onOuvrir} aria-label={`Voir les documents de ${projet.titre}`}>
      <Media projet={projet} fichier={premier.fichier} vignette />
      {nb > 1 && <span className="ga-cadre-nombre">{nb} documents</span>}
    </button>
  )
}

// Vidéo de la visionneuse, avec sa barre de lecture : lecture / pause, position qu'on peut faire glisser
function Lecteur({ src, lecteur }: { src: string; lecteur: RefObject<HTMLVideoElement | null> }) {
  const { animationsReduites } = useReglages()
  const [temps, setTemps] = useState({ position: 0, duree: 0 })
  const [enPause, setEnPause] = useState(animationsReduites)
  const [proportions, setProportions] = useState(16 / 9)

  // La position suit la vidéo à chaque image, pour une barre fluide
  useEffect(() => {
    let image = 0
    const suivre = () => {
      const v = lecteur.current
      if (v) setTemps({ position: v.currentTime, duree: v.duration || 0 })
      image = requestAnimationFrame(suivre)
    }
    image = requestAnimationFrame(suivre)
    return () => cancelAnimationFrame(image)
  }, [lecteur])

  const basculer = () => {
    const v = lecteur.current
    if (!v) return
    if (v.paused) void v.play()
    else v.pause()
  }

  return (
    <div className="ga-lecteur" style={{ '--proportions': proportions } as CSSProperties}>
      <video
        ref={lecteur}
        src={src}
        autoPlay={!animationsReduites}
        muted
        loop
        playsInline
        onClick={basculer}
        onPlay={() => setEnPause(false)}
        onPause={() => setEnPause(true)}
        onLoadedMetadata={(e) => {
          const v = e.currentTarget
          if (v.videoWidth && v.videoHeight) setProportions(v.videoWidth / v.videoHeight)
        }}
      />
      <div className="ga-controles">
        <button onClick={basculer} aria-label={enPause ? 'Lecture' : 'Pause'}>
          {enPause ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
        </button>
        <span>{formatTemps(temps.position)}</span>
        <Curseur
          valeur={temps.position}
          max={temps.duree}
          pas={2}
          label="Position dans la vidéo"
          texte={`${formatTemps(temps.position)} sur ${formatTemps(temps.duree)}`}
          onChange={(t) => {
            if (lecteur.current) lecteur.current.currentTime = t
          }}
        />
        <span>{formatTemps(temps.duree)}</span>
      </div>
    </div>
  )
}

const formatTemps = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

function Visionneuse({ projet, onFermer }: { projet: Projet; onFermer: () => void }) {
  const documents = projet.documents ?? []
  const [index, setIndex] = useState(0)
  const boite = useRef<HTMLDivElement>(null)
  const lecteur = useRef<HTMLVideoElement>(null)
  const doc = documents[index]
  const src = `${dossier(projet)}${doc.fichier}`
  const aller = (pas: number) => setIndex((i) => (i + pas + documents.length) % documents.length)

  // ← → pour changer de document, Espace pour la pause, Échap pour fermer. En phase de capture et marquées
  // comme traitées : sinon Échap repartirait vers la scène 3D et ferait quitter l'écran de l'ordinateur.
  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      if ((e.target as HTMLElement).closest?.('[role="slider"]') && e.key.startsWith('Arrow')) return
      const v = lecteur.current
      if (e.key === 'ArrowLeft') aller(-1)
      else if (e.key === 'ArrowRight') aller(1)
      else if (e.key === ' ' && v) {
        if (v.paused) void v.play()
        else v.pause()
      } else if (e.key === 'Escape') onFermer()
      else return
      e.preventDefault()
      e.stopPropagation()
    }
    window.addEventListener('keydown', surTouche, true)
    return () => window.removeEventListener('keydown', surTouche, true)
  })

  // Le focus passe dans la visionneuse à l'ouverture, et revient au cadre cliqué à la fermeture
  useEffect(() => {
    const avant = document.activeElement as HTMLElement | null
    boite.current?.focus()
    return () => avant?.focus()
  }, [])

  return (
    <div className="ga-visionneuse" role="dialog" aria-modal="true" aria-label={projet.titre} tabIndex={-1} ref={boite}>
      <div className="ga-scene" onClick={(e) => e.target === e.currentTarget && onFermer()}>
        <figure className="ga-document" key={doc.fichier}>
          {estVideo(doc.fichier) ? <Lecteur src={src} lecteur={lecteur} /> : <img src={src} alt={doc.legende ?? ''} />}
        </figure>
        {documents.length > 1 && (
          <>
            <button className="ga-fleche ga-fleche-gauche" onClick={() => aller(-1)} aria-label="Document précédent">
              <ChevronLeft size={22} aria-hidden />
            </button>
            <button className="ga-fleche ga-fleche-droite" onClick={() => aller(1)} aria-label="Document suivant">
              <ChevronRight size={22} aria-hidden />
            </button>
          </>
        )}
      </div>

      <aside className="ga-panneau">
        <button className="ga-fermer" onClick={onFermer} aria-label="Fermer">
          <X size={18} aria-hidden />
        </button>
        <Etiquette projet={projet} legende={doc.legende} />
        {documents.length > 1 && (
          <div className="ga-position">
            <span>
              {index + 1} / {documents.length}
            </span>
            <div className="ga-points">
              {documents.map((d, i) => (
                <button
                  key={d.fichier}
                  className={i === index ? 'ga-point-actif' : undefined}
                  onClick={() => setIndex(i)}
                  aria-label={`Document ${i + 1}`}
                />
              ))}
            </div>
          </div>
        )}
      </aside>
    </div>
  )
}
