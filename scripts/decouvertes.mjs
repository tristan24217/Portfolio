import { mkdirSync, writeFileSync } from 'node:fs'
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
    .map((t) => ({ titre: t.name, artistes: t.artists.map((a) => a.name) }))
}

const sansAccents = (texte) =>
  texte
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

// Cherche la vidéo d'un titre
async function chercherVideo({ titre, artistes }) {
  const parametres = {
    part: 'snippet',
    type: 'video',
    videoEmbeddable: 'true',
    maxResults: '5',
    q: `${artistes[0]} ${titre}`,
    key: VITE_YOUTUBE_CLE,
  }
  const r = await fetch(`https://www.googleapis.com/youtube/v3/search?${new URLSearchParams(parametres)}`, {
    headers: { Referer: REFERENT },
  })
  const reponse = await r.json()
  if (reponse.error) throw new Error(`YouTube : ${reponse.error.message}`)

  const resultats = reponse.items ?? []
  const artiste = sansAccents(artistes[0])
  const nom = sansAccents(titre)
  const chaine = (v) => sansAccents(v.snippet.channelTitle)
  const topic = resultats.find((v) => chaine(v) === `${artiste} - topic`)
  const titreVideo = (v) => sansAccents(v.snippet.title)
  const officiel = resultats.find((v) => chaine(v).includes(artiste) && titreVideo(v).includes(nom))
  const nomme = resultats.find((v) => titreVideo(v).includes(artiste) && titreVideo(v).includes(nom))
  const choisi = topic ?? officiel ?? nomme ?? resultats[0]
  const source = topic ? 'Topic' : officiel ? 'chaîne' : nomme ? 'titre' : 'premier résultat'
  return choisi && { id: choisi.id.videoId, source }
}

const titres = await derniersTitres(await jetonSpotify())
console.log(`${titres.length} titres lus sur Spotify\n`)

const liste = []
for (const t of titres) {
  const video = await chercherVideo(t)
  const nom = `${t.artistes.join(', ')} – ${t.titre}`
  if (!video) {
    console.warn(`  ✗ ${nom} : aucune vidéo trouvée`)
    continue
  }
  console.log(`  ✓ ${nom} → https://youtu.be/${video.id} (${video.source})`)
  liste.push({ id: video.id, titre: t.titre, artiste: t.artistes.join(', ') })
}

mkdirSync(dirname(SORTIE), { recursive: true })
const semaine = new Date().toISOString().slice(0, 10)
writeFileSync(SORTIE, `${JSON.stringify({ titre: 'Découvertes de la semaine', semaine, titres: liste }, null, 2)}\n`)
console.log(`\n${liste.length} titres écrits dans ${SORTIE}`)
