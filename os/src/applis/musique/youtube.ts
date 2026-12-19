export type Video = {
  id: string
  titre: string
  chaine: string
  miniature: string
  pochette: string
  duree: number
}

export type Playlist = {
  titre: string
  lien: string
  videos: Video[]
}

const API = 'https://www.googleapis.com/youtube/v3'

type ReponseApi<T> = { items?: T[]; nextPageToken?: string; error?: { message: string } }

async function appeler<T>(chemin: string, parametres: Record<string, string>, cle: string) {
  const url = `${API}/${chemin}?${new URLSearchParams({ ...parametres, key: cle })}`
  const r = (await (await fetch(url)).json()) as ReponseApi<T>
  if (r.error) throw new Error(r.error.message)
  return r
}

function lireDuree(iso: string) {
  const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso)
  return m ? Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0) : 0
}

// Liste écrite chaque lundi par scripts/decouvertes.mjs
type ListeDecouvertes = { titre: string; semaine: string; titres: { id: string; titre: string; artiste: string }[] }

type InfosVideo = {
  id: string
  snippet: { thumbnails?: { maxres?: { url: string }; medium?: { url: string }; default?: { url: string } } }
  contentDetails: { duration: string }
  status: { embeddable: boolean }
}

export async function chargerDecouvertes(cle: string): Promise<Playlist> {
  const r = await fetch(`${import.meta.env.BASE_URL}musique/decouvertes.json`)
  if (!r.ok) throw new Error('liste des Découvertes introuvable')
  const liste = (await r.json()) as ListeDecouvertes

  const infos = new Map<string, InfosVideo>()
  for (let i = 0; i < liste.titres.length; i += 50) {
    const ids = liste.titres.slice(i, i + 50).map((t) => t.id)
    const reponse = await appeler<InfosVideo>('videos', { part: 'snippet,contentDetails,status', id: ids.join(',') }, cle)
    reponse.items?.forEach((v) => infos.set(v.id, v))
  }

  // Une vidéo supprimée est sautée
  const lisibles = liste.titres.filter((t) => infos.get(t.id)?.status.embeddable)
  return {
    titre: liste.titre,
    lien: `https://www.youtube.com/watch_videos?video_ids=${lisibles.map((t) => t.id).join(',')}`,
    videos: lisibles.map((t) => {
      const v = infos.get(t.id)!
      const images = v.snippet.thumbnails
      return {
        id: t.id,
        titre: t.titre,
        chaine: t.artiste,
        miniature: images?.medium?.url ?? images?.default?.url ?? '',
        pochette: images?.maxres?.url ?? images?.medium?.url ?? '',
        duree: lireDuree(v.contentDetails.duration),
      }
    }),
  }
}

export type LecteurYT = {
  loadVideoById(id: string): void
  cueVideoById(id: string): void
  playVideo(): void
  pauseVideo(): void
  seekTo(secondes: number, autoriserChargement: boolean): void
  getCurrentTime(): number
  getDuration(): number
  setVolume(volume: number): void
  mute(): void
  unMute(): void
  destroy(): void
}

type OptionsLecteur = {
  width: string
  height: string
  videoId: string
  playerVars: Record<string, number>
  events: {
    onReady: () => void
    onStateChange: (e: { data: number }) => void
    onError?: (e: { data: number }) => void
  }
}

type APIYouTube = {
  Player: new (element: HTMLElement, options: OptionsLecteur) => LecteurYT
  PlayerState: { ENDED: number; PLAYING: number; PAUSED: number, BUFFERING: number }
}

declare global {
  interface Window {
    YT?: APIYouTube
    onYouTubeIframeAPIReady?: () => void
  }
}

let chargement: Promise<APIYouTube> | null = null

// Charge l'API du lecteur une seule fois pour toute la page
export function chargerLecteur() {
  chargement ??= new Promise<APIYouTube>((resolve) => {
    window.onYouTubeIframeAPIReady = () => resolve(window.YT!)
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    document.head.appendChild(script)
  })
  return chargement
}
