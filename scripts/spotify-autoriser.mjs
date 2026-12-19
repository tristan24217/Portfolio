import { createServer } from 'node:http'
import { randomBytes } from 'node:crypto'

const PLAYLIST = '5B1YvbJtkdFdiukAC0dfW3' // ID de la playlist
const PORT = 8888
const REDIRECTION = `http://127.0.0.1:${PORT}/callback`
const PORTEE = 'playlist-read-private'

const id = process.env.SPOTIFY_CLIENT_ID
const secret = process.env.SPOTIFY_CLIENT_SECRET
if (!id || !secret) {
  console.error('Il manque SPOTIFY_CLIENT_ID ou SPOTIFY_CLIENT_SECRET dans les variables d\'environnement.')
  process.exit(1)
}

const etat = randomBytes(16).toString('hex')

const lien = new URL('https://accounts.spotify.com/authorize')
lien.search = new URLSearchParams({
  client_id: id,
  response_type: 'code',
  redirect_uri: REDIRECTION,
  scope: PORTEE,
  state: etat,
}).toString()

// Échange le code reçu contre les jetons
async function jetons(code) {
  const reponse = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: REDIRECTION }),
  })
  if (!reponse.ok) throw new Error(`échange du code refusé (${reponse.status}) : ${await reponse.text()}`)
  return reponse.json()
}

// Vérification du contenu de la playlist
async function verifier(acces) {
  const appel = async (chemin) => {
    const r = await fetch(`https://api.spotify.com/v1${chemin}`, { headers: { Authorization: `Bearer ${acces}` } })
    if (!r.ok) throw new Error(`lecture de la playlist refusée (${r.status}) : ${await r.text()}`)
    return r.json()
  }
  const { total } = await appel(`/playlists/${PLAYLIST}/items?limit=1`)
  const { items } = await appel(`/playlists/${PLAYLIST}/items?limit=5&offset=${Math.max(0, total - 5)}`)
  console.log(`\nPlaylist lue : ${total} titres. Les derniers ajoutés :`)
  for (const entree of items) {
    const titre = entree.item ?? entree.track
    console.log(`  • ${titre?.artists?.map((a) => a.name).join(', ')} – ${titre?.name}`)
  }
}

const serveur = createServer(async (requete, reponse) => {
  const url = new URL(requete.url, REDIRECTION)
  if (url.pathname !== '/callback') return reponse.writeHead(404).end()

  const fin = (message) => {
    reponse.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }).end(message)
    serveur.close()
  }
  try {
    if (url.searchParams.get('state') !== etat) throw new Error('réponse inattendue (état différent)')
    const erreur = url.searchParams.get('error')
    if (erreur) throw new Error(`autorisation refusée : ${erreur}`)

    const { access_token, refresh_token } = await jetons(url.searchParams.get('code'))
    await verifier(access_token)
    console.log('\nJeton de rafraîchissement, à mettre dans le secret GitHub SPOTIFY_REFRESH_TOKEN :\n')
    console.log(refresh_token)
    console.log('\nNe le partage avec personne : il donne accès à tes playlists.')
    fin('C\'est bon, tu peux fermer cet onglet et revenir au terminal.')
  } catch (e) {
    console.error(`\nÉchec : ${e.message}`)
    fin(`Échec : ${e.message}`)
    process.exitCode = 1
  }
})

serveur.listen(PORT, '127.0.0.1', () => {
  console.log('Ouvre ce lien dans ton navigateur et accepte :\n')
  console.log(lien.toString())
})
