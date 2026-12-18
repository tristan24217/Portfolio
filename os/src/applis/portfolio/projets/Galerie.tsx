import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, Pause, Play, Plus, X } from 'lucide-react'
import { useReglages } from '../../../reglages/reglages'
import Curseur from '../../musique/Curseur'
import { publierChemin } from '../../../adresse'
import { versChemin } from '../navigation'
import type { Projet } from './donnees'

// Dossier des documents d'un projet
const dossier = (p: Projet) => `${import.meta.env.BASE_URL}projets/rendu/${p.id}/`
const estVideo = (fichier: string) => /\.(mp4|webm)$/i.test(fichier)

export default function Galerie({ projets, initial }: { projets: Projet[]; initial?: string }) {
  const [ouvert, setOuvert] = useState(() => projets.find((p) => p.id === initial && p.documents?.length) ?? null)
  const [mur, setMur] = useState<HTMLUListElement | null>(null)
  const cadre = mur?.closest('.portfolio-cadre')

  const ouvrir = (projet: Projet | null) => {
    setOuvert(projet)
    publierChemin(versChemin({ rubrique: 'projets', volet: projets[0].volet, projet: projet?.id }))
  }

  return (
    <>
      <ul className="ga-mur" ref={setMur}>
        {projets.map((p) => (
          <li key={p.id}>
            <Oeuvre projet={p} onOuvrir={() => ouvrir(p)} />
          </li>
        ))}
      </ul>
      {ouvert && cadre && createPortal(<Visionneuse projet={ouvert} onFermer={() => ouvrir(null)} />, cadre)}
    </>
  )
}

function Oeuvre({ projet, onOuvrir }: { projet: Projet; onOuvrir: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const lire = () => void video.current?.play().catch(() => {})
  const arreter = () => video.current?.pause()

  return (
    <figure className="ga-oeuvre" onPointerEnter={lire} onPointerLeave={arreter} onFocus={lire} onBlur={arreter}>
      <Cadre projet={projet} video={video} onOuvrir={onOuvrir} />
      <Etiquette projet={projet} />
    </figure>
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

function Cadre({ projet, video, onOuvrir }: { projet: Projet; video: RefObject<HTMLVideoElement | null>; onOuvrir: () => void }) {
  const premier = projet.documents?.[0]
  if (!premier) {
    return (
      <div className="ga-cadre ga-vide">
        {projet.enCours ? <em className="pj-en-cours">En cours</em> : <em>{projet.attente ?? 'Bientôt'}</em>}
      </div>
    )
  }
  const src = `${dossier(projet)}${premier.fichier}`
  return (
    <button className="ga-cadre" onClick={onOuvrir} aria-label={`Voir les documents de ${projet.titre}`}>
      {estVideo(premier.fichier) ? (
        <video ref={video} src={`${src}#t=0.1`} muted loop playsInline preload="metadata" />
      ) : (
        <img src={src} alt="" loading="lazy" />
      )}
      {projet.documents!.length > 1 && (
        <span className="ga-cadre-plus" aria-hidden>
          <Plus size={14} strokeWidth={2.5} />
        </span>
      )}
    </button>
  )
}

const BANDE = 46

function Document({
  proportions,
  etiquette,
  barre,
  children,
}: {
  proportions: number
  etiquette: ReactNode
  barre?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="ga-oeuvre-vue" style={{ '--proportions': proportions, '--reserve': `${BANDE}px` } as CSSProperties}>
      {children}
      {barre ?? <div className="ga-bande" />}
      {etiquette}
    </div>
  )
}

function Photo({ src, alt, etiquette }: { src: string; alt: string; etiquette: ReactNode }) {
  const [proportions, setProportions] = useState(16 / 9)
  return (
    <Document proportions={proportions} etiquette={etiquette}>
      <img
        src={src}
        alt={alt}
        onLoad={(e) => {
          const i = e.currentTarget
          if (i.naturalWidth && i.naturalHeight) setProportions(i.naturalWidth / i.naturalHeight)
        }}
      />
    </Document>
  )
}

function Lecteur({ src, etiquette }: { src: string; etiquette: ReactNode }) {
  const { animationsReduites } = useReglages()
  const lecteur = useRef<HTMLVideoElement>(null)
  const [temps, setTemps] = useState({ position: 0, duree: 0 })
  const [enPause, setEnPause] = useState(animationsReduites)
  const [proportions, setProportions] = useState(16 / 9)

  // La position suit la vidéo à chaque image
  useEffect(() => {
    let image = 0
    const suivre = () => {
      const v = lecteur.current
      if (v) setTemps({ position: v.currentTime, duree: v.duration || 0 })
      image = requestAnimationFrame(suivre)
    }
    image = requestAnimationFrame(suivre)
    return () => cancelAnimationFrame(image)
  }, [])

  const basculer = () => {
    const v = lecteur.current
    if (!v) return
    if (v.paused) void v.play()
    else v.pause()
  }

  const chercher = (t: number) => {
    const v = lecteur.current
    if (v) v.currentTime = t
  }

  const barre = (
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
        onChange={chercher}
      />
      <span>{formatTemps(temps.duree)}</span>
    </div>
  )

  return (
    <Document proportions={proportions} etiquette={etiquette} barre={barre}>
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
    </Document>
  )
}

const formatTemps = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

function Visionneuse({ projet, onFermer }: { projet: Projet; onFermer: () => void }) {
  const documents = projet.documents ?? []
  const [index, setIndex] = useState(0)
  const boite = useRef<HTMLDivElement>(null)
  const doc = documents[index]
  const src = `${dossier(projet)}${doc.fichier}`
  const aller = (pas: number) => setIndex((i) => (i + pas + documents.length) % documents.length)
  const etiquette = <Etiquette projet={projet} legende={doc.legende} />

  // flèches pour changer de document, Espace pour la pause, Échap pour fermer.
  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      if ((e.target as HTMLElement).closest?.('[role="slider"]') && e.key.startsWith('Arrow')) return
      const v = boite.current?.querySelector('video')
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

  useEffect(() => {
    const avant = document.activeElement as HTMLElement | null
    boite.current?.focus()
    return () => avant?.focus()
  }, [])

  return (
    <div className="ga-visionneuse" role="dialog" aria-modal="true" aria-label={projet.titre} tabIndex={-1} ref={boite}>
      <div className="ga-scene" onClick={(e) => e.target === e.currentTarget && onFermer()}>
        <figure className="ga-document" key={doc.fichier}>
          {estVideo(doc.fichier) ? (
            <Lecteur src={src} etiquette={etiquette} />
          ) : (
            <Photo src={src} alt={doc.legende ?? ''} etiquette={etiquette} />
          )}
        </figure>
      </div>

      <button className="ga-fermer" onClick={onFermer} aria-label="Fermer">
        <X size={18} aria-hidden />
      </button>

      {documents.length > 1 && (
        <>
          <button className="ga-fleche ga-fleche-gauche" onClick={() => aller(-1)} aria-label="Document précédent">
            <ChevronLeft size={22} aria-hidden />
          </button>
          <button className="ga-fleche ga-fleche-droite" onClick={() => aller(1)} aria-label="Document suivant">
            <ChevronRight size={22} aria-hidden />
          </button>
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
        </>
      )}
    </div>
  )
}
