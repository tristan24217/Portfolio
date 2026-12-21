import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

const PLAYLIST = '5B1YvbJtkdFdiukAC0dfW3' // ID de la playlist
const NOMBRE = 30 // Nombre de chansons
const SORTIE = 'os/public/musique/decouvertes.json'
const REFERENT = 'https://tristan24217.github.io/'

for (const fichier of ['.env.local', 'os/.env.local']) {
  try {
    process.loadEnvFile(fichier)
  } catch {
    // Fichier absent
  }
}

const { SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN, VITE_YOUTUBE_CLE } = process.env
const manquantes = Object.entries({ SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN, VITE_YOUTUBE_CLE })
  .filter(([, valeur]) => !valeur)
  .map(([nom]) => nom)
if (manquantes.length) {
  console.error(`Variables manquantes : ${manquantes.join(', ')}`)
  process.exit(1)
}

async function jetonSpotify() {
  const r = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: SPOTIFY_REFRESH_TOKEN }),
  })
  if (!r.ok) throw new Error(`Spotify refuse le jeton de rafraîchissement (${r.status}) : ${await r.text()}`)
  const reponse = await r.json()
  if (reponse.refresh_token && reponse.refresh_token !== SPOTIFY_REFRESH_TOKEN) {
    console.warn('Attention : Spotify a renvoyé un nouveau jeton de rafraîchissement. Relance scripts/spotify-autoriser.mjs')
  }
  return reponse.access_token
}

async function derniersTitres(acces) {
  const appel = async (parametres) => {
    const r = await fetch(`https://api.spotify.com/v1/playlists/${PLAYLIST}/items?${new URLSearchParams(parametres)}`, {
      headers: { Authorization: `Bearer ${acces}` },
    })
    if (!r.ok) throw new Error(`lecture de la playlist refusée (${r.status}) : ${await r.text()}`)
    return r.json()
  }
  const { total } = await appel({ limit: '1' })
  const { items } = await appel({ limit: String(NOMBRE), offset: String(Math.max(0, total - NOMBRE)) })
  return items
    .map((entree) => entree.item ?? entree.track)
    .filter((t) => t && t.type === 'track')
    .map((t) => ({ titre: t.name, artistes: t.artists.map((a) => a.name), duree: t.duration_ms / 1000 }))
}

const sansEntites = (texte) =>
  texte
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')

const sansAccents = (texte) =>
  sansEntites(texte)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

// Mots qui signalent une autre version que l'originale
const MARQUEURS = ['edit', 'remix', 'mix', 'live', 'acoustic', 'acoustique', 'sped up', 'slowed', 'reverb',
  'instrumental', 'version', 'cover', 'karaoke', 'demo']

// Note à partir de laquelle on arrête de chercher
const NOTE_SURE = 8

class QuotaEpuise extends Error {}

async function youtube(ressource, parametres) {
  const r = await fetch(
    `https://www.googleapis.com/youtube/v3/${ressource}?${new URLSearchParams({ ...parametres, key: VITE_YOUTUBE_CLE })}`,
    { headers: { Referer: REFERENT } },
  )
  const reponse = await r.json()
  if (reponse.error?.errors?.some((e) => e.reason === 'quotaExceeded')) throw new QuotaEpuise()
  if (reponse.error) throw new Error(`YouTube : ${reponse.error.message}`)
  return reponse.items ?? []
}

async function rechercher(parametres) {
  const items = await youtube('search', {
    part: 'id',
    type: 'video',
    videoEmbeddable: 'true',
    videoCategoryId: '10',
    maxResults: '25',
    ...parametres,
  })
  return items.map((v) => v.id.videoId)
}

async function details(ids) {
  if (!ids.length) return []
  const items = await youtube('videos', { part: 'snippet,contentDetails', id: ids.join(',') })
  return items.map((v) => ({
    id: v.id,
    titre: sansAccents(v.snippet.title),
    chaine: sansAccents(v.snippet.channelTitle),
    chaineId: v.snippet.channelId,
    description: sansAccents(v.snippet.description ?? ''),
    duree: secondes(v.contentDetails.duration),
  }))
}

const secondes = (iso) => {
  const [, h = 0, m = 0, s = 0] = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/) ?? []
  return Number(h) * 3600 + Number(m) * 60 + Number(s)
}

const echapper = (texte) => texte.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const contient = (texte, mot) => new RegExp(`(^|[^a-z0-9])${echapper(mot)}($|[^a-z0-9])`).test(texte)

// Note une vidéo pour un titre pour trouver le bon morceau
function noter(v, { titre, artistes, duree }) {
  const artiste = sansAccents(artistes[0])
  const nom = sansAccents(titre)
  const topic = v.chaine === `${artiste} - topic`

  // Preuve de l'artiste
  let note
  if (topic) note = 3
  else if (contient(v.chaine, artiste)) note = 2
  else if (contient(v.titre, artiste) || contient(v.description, artiste)) note = 1
  else return null

  // Preuve du morceau
  if (v.titre === nom) note += 3
  else if (contient(v.titre, nom)) note += 2
  else return null

  if (MARQUEURS.some((m) => contient(v.titre, m) && !contient(nom, m))) note -= 2

  // La durée Spotify départage
  const ecart = Math.abs(v.duree - duree)
  if (ecart <= 3) note += 2
  else if (ecart > 20) note -= 2

  return { id: v.id, note, topic }
}

function meilleure(videos, t) {
  return [...videos.values()]
    .map((v) => noter(v, t))
    .filter(Boolean)
    .sort((a, b) => b.note - a.note)[0] ?? null
}

// Cherche la vidéo d'un titre.
async function chercherVideo(t) {
  const artiste = t.artistes[0]
  const requetes = [
    { q: `${artiste} ${t.titre}` },
    { q: `"${t.titre}" "${artiste}" "Provided to YouTube"` },
  ]
  const vues = new Map()
  for (const requete of requetes) {
    const nouvelles = (await rechercher(requete)).filter((id) => !vues.has(id))
    for (const v of await details(nouvelles)) vues.set(v.id, v)

    const choisie = meilleure(vues, t)
    if (choisie?.note >= NOTE_SURE) return choisie

    const chaineTopic = [...vues.values()].find((v) => v.chaine === `${sansAccents(artiste)} - topic`)
    if (chaineTopic && !requetes.some((r) => r.channelId)) {
      requetes.push({ q: t.titre, channelId: chaineTopic.chaineId })
    }
  }
  return meilleure(vues, t)
}

// Liste précédente : un titre déjà choisi par la note n'est pas recherché à nouveau
const precedente = new Map()
try {
  for (const t of JSON.parse(readFileSync(SORTIE, 'utf8')).titres) precedente.set(`${t.artiste} – ${t.titre}`, t)
} catch {
  // Pas de liste précédente
}

const titres = await derniersTitres(await jetonSpotify())
console.log(`${titres.length} titres lus sur Spotify\n`)

const liste = []
let quotaEpuise = false
for (const t of titres) {
  const nom = `${t.artistes.join(', ')} – ${t.titre}`
  const ancien = precedente.get(nom)
  if (ancien?.note !== undefined || (quotaEpuise && ancien)) {
    console.log(`  = ${nom} → https://youtu.be/${ancien.id} (déjà trouvé)`)
    liste.push(ancien)
    continue
  }
  if (quotaEpuise) {
    console.warn(`  ✗ ${nom} : quota épuisé`)
    continue
  }

  let video
  try {
    video = await chercherVideo(t)
  } catch (erreur) {
    if (!(erreur instanceof QuotaEpuise)) throw erreur
    console.warn('\nQuota YouTube épuisé : les titres restants gardent leur vidéo précédente\n')
    quotaEpuise = true
    if (ancien) liste.push(ancien)
    continue
  }
  if (!video) {
    console.warn(`  ✗ ${nom} : aucune vidéo trouvée`)
    continue
  }
  console.log(`  ✓ ${nom} → https://youtu.be/${video.id} (note ${video.note}${video.topic ? ', Topic' : ''})`)
  liste.push({ id: video.id, titre: t.titre, artiste: t.artistes.join(', '), note: video.note })
}

mkdirSync(dirname(SORTIE), { recursive: true })
const semaine = new Date().toISOString().slice(0, 10)
writeFileSync(SORTIE, `${JSON.stringify({ titre: 'Découvertes de la semaine', semaine, titres: liste }, null, 2)}\n`)
console.log(`\n${liste.length} titres écrits dans ${SORTIE}`)
