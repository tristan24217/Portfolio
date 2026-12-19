import { useCallback, useEffect, useRef, useState } from 'react'
import Hud from './Hud'
import { ECRAN } from '../config/scene'
import { afficherChemin, cheminInitial } from '../adresse'
import { activerSons, debloquerSon } from '../audio/clavier'
import { usePremiereInteraction } from '../hooks/usePremiereInteraction'
import { useTouche } from '../hooks/useTouche'
import './Repli.css'

const IMAGE = `${import.meta.env.BASE_URL}repli.webp`

// Version sans 3D
export default function Repli() {
  const [demarre, setDemarre] = useState(false)
  const [ouvert, setOuvert] = useState(cheminInitial !== '')
  const iframe = useRef<HTMLIFrameElement>(null)
  const bouton = useRef<HTMLButtonElement>(null)

  const ouvrir = useCallback(() => setOuvert(true), [])
  const fermer = useCallback(() => {
    setOuvert(false)
    bouton.current?.focus()
  }, [])

  usePremiereInteraction(() => {
    debloquerSon()
    setDemarre(true)
  })
  useTouche('Escape', fermer)

  useEffect(() => {
    document.getElementById('chargement')?.remove()
  }, [])

  // Le clavier va à l'OS quand il s'ouvre
  useEffect(() => {
    if (ouvert) iframe.current?.focus()
  }, [ouvert])

  useEffect(() => {
    const surMessage = (e: MessageEvent) => {
      if (e.source !== iframe.current?.contentWindow) return
      if (e.data?.type === 'sons') activerSons(!!e.data.actifs)
      if (e.data?.type === 'chemin' && typeof e.data.chemin === 'string') afficherChemin(e.data.chemin)
      if (e.data?.type === 'touche' && e.data.key === 'Escape') fermer()
    }
    window.addEventListener('message', surMessage)
    return () => window.removeEventListener('message', surMessage)
  }, [fermer])

  return (
    <>
      <div className="repli" style={{ backgroundImage: `url(${IMAGE})` }} onClick={ouvrir} aria-hidden={ouvert}>
        <button ref={bouton} className="repli-bouton" onClick={ouvrir}>
          Ouvrir le portfolio
        </button>
        <p className="repli-note">La scène 3D n'a pas pu démarrer sur ce navigateur</p>
      </div>
      <Hud actif={demarre} focus={ouvert} masque={ouvert} />
      <iframe
        ref={iframe}
        className={`repli-os${ouvert ? ' ouvert' : ''}`}
        src={ECRAN.os + (cheminInitial ? `#${cheminInitial}` : '')}
        title="OS"
        allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
      />
    </>
  )
}
