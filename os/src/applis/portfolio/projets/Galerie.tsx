import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useReglages } from '../../../reglages/reglages'
import type { Projet } from './donnees'

const dossier = (p: Projet) => `${import.meta.env.BASE_URL}projets/rendu/${p.id}/`
const estVideo = (fichier: string) => /\.(mp4|webm)$/i.test(fichier)

export default function Galerie({ projets }: { projets: Projet[] }) {
  const [ouvert, setOuvert] = useState<Projet | null>(null)
  const mur = useRef<HTMLUListElement>(null)
  const cadre = mur.current?.closest('.portfolio-cadre')

  return (
    <>
      <ul className="ga-mur" ref={mur}>
        {projets.map((p) => (
          <li key={p.id}>
            <figure className="ga-oeuvre">
              <Cadre projet={p} onOuvrir={() => setOuvert(p)} />
              <Etiquette projet={p} />
            </figure>
          </li>
        ))}
      </ul>
      {ouvert && cadre && createPortal(<Visionneuse projet={ouvert} onFermer={() => setOuvert(null)} />, cadre)}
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

function Visionneuse({ projet, onFermer }: { projet: Projet; onFermer: () => void }) {
  const documents = projet.documents ?? []
  const [index, setIndex] = useState(0)
  const boite = useRef<HTMLDivElement>(null)
  const doc = documents[index]
  const aller = (pas: number) => setIndex((i) => (i + pas + documents.length) % documents.length)

  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      if (e.key === 'ArrowLeft') aller(-1)
      else if (e.key === 'ArrowRight') aller(1)
      else if (e.key === 'Escape') onFermer()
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
    <div
      className="ga-visionneuse"
      role="dialog"
      aria-modal="true"
      aria-label={projet.titre}
      tabIndex={-1}
      ref={boite}
      onClick={(e) => e.target === e.currentTarget && onFermer()}
    >
      <button className="ga-fermer" onClick={onFermer} aria-label="Fermer">
        <X size={18} aria-hidden />
      </button>

      <div className="ga-scene" onClick={(e) => e.target === e.currentTarget && onFermer()}>
        {documents.length > 1 && (
          <button className="ga-fleche ga-fleche-gauche" onClick={() => aller(-1)} aria-label="Document précédent">
            <ChevronLeft size={22} aria-hidden />
          </button>
        )}
        <figure className="ga-document" key={doc.fichier}>
          <Media projet={projet} fichier={doc.fichier} />
        </figure>
        {documents.length > 1 && (
          <button className="ga-fleche ga-fleche-droite" onClick={() => aller(1)} aria-label="Document suivant">
            <ChevronRight size={22} aria-hidden />
          </button>
        )}
      </div>

      <div className="ga-bas">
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
      </div>
    </div>
  )
}
