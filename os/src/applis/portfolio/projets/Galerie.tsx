import { useReglages } from '../../../reglages/reglages'
import type { Projet } from './donnees'

export default function Galerie({ projets }: { projets: Projet[] }) {
  return (
    <ul className="ga-mur">
      {projets.map((p) => (
        <li key={p.id}>
          <figure className="ga-oeuvre">
            <Cadre projet={p} />
            <figcaption className="ga-cartel">
              <span className="ga-cartel-titre">
                <strong>{p.titre}</strong>
                {p.annee && `, ${p.annee}`}
              </span>
              <span className="ga-cartel-cadre">{p.cadre}</span>
              {p.accroche && <span className="ga-cartel-texte">{p.accroche}</span>}
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  )
}

function Cadre({ projet }: { projet: Projet }) {
  const { animationsReduites } = useReglages()
  const base = import.meta.env.BASE_URL
  const v = projet.vignette

  if (!v) {
    return (
      <div className="ga-cadre ga-vide">
        {projet.enCours ? <em className="pj-en-cours">En cours</em> : <em>{projet.attente ?? 'Bientôt'}</em>}
      </div>
    )
  }
  return (
    <div className="ga-cadre">
      {v.video ? (
        <video
          src={`${base}${v.video}`}
          poster={`${base}${v.images[0]}`}
          autoPlay={!animationsReduites}
          muted
          loop
          playsInline
          preload="metadata"
        />
      ) : (
        <img src={`${base}${v.images[0]}`} alt={projet.titre} loading="lazy" />
      )}
    </div>
  )
}
