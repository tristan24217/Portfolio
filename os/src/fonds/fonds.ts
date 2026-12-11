// Fonds d'écran proposés dans le sélecteur.

export const COULEURS = {
  rouge: '#ff5a36',
  orange: '#ffa31a',
  jaune: '#ffd60a',
  vert: '#34c759',
  bleu: '#2e9bff',
  violet: '#9b51e0',
  rose: '#ff6fb5',
  gris: '#a6a6ad',
} as const

export type Couleur = keyof typeof COULEURS

export type Fond = {
  id: string
  nom: string
  couleur: Couleur
  fond: string
}

const DOSSIER = `${import.meta.env.BASE_URL}fonds/`

export const FONDS: Fond[] = [
  { id: 'altai', nom: 'Altai', couleur: 'bleu', fond: `center / cover url(${DOSSIER}Altai.webp)` },
  { id: 'ashimdsilva', nom: 'AshimDSilva', couleur: 'orange', fond: `center / cover url(${DOSSIER}AshimDSilva.jpg)` },
  { id: 'Bloom', nom: 'bloom', couleur: 'vert', fond: `center / cover url(${DOSSIER}Bloom.jpg)` },
  { id: 'cluster', nom: 'Cluster', couleur: 'rouge', fond: `center / cover url(${DOSSIER}Cluster.webp)` },
  { id: 'elarun', nom: 'Elarun', couleur: 'bleu', fond: `center / cover url(${DOSSIER}Elarun.webp)` },
  { id: 'icecold', nom: 'IceCold', couleur: 'bleu', fond: `center / cover url(${DOSSIER}IceCold.webp)` },
  { id: 'kay', nom: 'Kay', couleur: 'bleu', fond: `center / cover url(${DOSSIER}Kay.webp)` },
  { id: 'milkyway', nom: 'MilkyWay', couleur: 'violet', fond: `center / cover url(${DOSSIER}MilkyWay.webp)` },
  { id: 'mountain', nom: 'Mountain', couleur: 'gris', fond: `center / cover url(${DOSSIER}Mountain.webp)` },
  { id: 'mrlee', nom: 'MrLee', couleur: 'gris', fond: `center / cover url(${DOSSIER}MrLee.jpg)` },
  { id: 'nuvole', nom: 'Nuvole', couleur: 'rose', fond: `center / cover url(${DOSSIER}Nuvole.webp)` },
  { id: 'orionnebula', nom: 'OrionNebula', couleur: 'rose', fond: `center / cover url(${DOSSIER}OrionNebula.jpg)` },
  { id: 'plain', nom: 'Plain', couleur: 'vert', fond: `center / cover url(${DOSSIER}Plain.jpg)` },
  { id: 'planet', nom: 'Planet', couleur: 'orange', fond: `center / cover url(${DOSSIER}Planet.jpg)` },
  { id: 'safelanding', nom: 'SafeLanding', couleur: 'jaune', fond: `center / cover url(${DOSSIER}SafeLanding.webp)` },
  { id: 'scarlettree', nom: 'ScarletTree', couleur: 'orange', fond: `center / cover url(${DOSSIER}ScarletTree.webp)` },
  { id: 'snowcappedmountain', nom: 'SnowCappedMountain', couleur: 'gris', fond: `center / cover url(${DOSSIER}SnowCappedMountain.jpg)` },
  { id: 'stellar', nom: 'Stellar', couleur: 'gris', fond: `center / cover url(${DOSSIER}Stellar.jpg)` },
  { id: 'tarantulanebula', nom: 'TarantulaNebula', couleur: 'orange', fond: `center / cover url(${DOSSIER}TarantulaNebula.jpg)` },
]

export const FOND_PAR_DEFAUT = FONDS[0]
