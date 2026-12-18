import { PROJETS, VOLETS } from './projets/donnees'

export type Rubrique = 'apropos' | 'projets' | 'contact'

export type Page = {
  rubrique: Rubrique | null
  volet?: string
  projet?: string
}

export type PropsRubrique = {
  page: Page
  naviguer: (page: Page) => void
  aller: (rubrique: Rubrique | null) => void
}

export const memePage = (a: Page, b: Page) => a.rubrique === b.rubrique && a.volet === b.volet && a.projet === b.projet

const RUBRIQUES: Rubrique[] = ['apropos', 'projets', 'contact']

export function versChemin(page: Page) {
  if (!page.rubrique) return ''
  if (page.rubrique !== 'projets') return `/${page.rubrique}`
  if (page.projet) return `/projets/${page.projet}`
  return page.volet ? `/projets/${page.volet}` : '/projets'
}

export function depuisChemin(chemin: string): Page {
  const [nom, id] = chemin.split('/').filter(Boolean)
  const rubrique = RUBRIQUES.find((r) => r === nom)
  if (!rubrique) return { rubrique: null }
  if (rubrique !== 'projets' || !id) return { rubrique }
  if (VOLETS.some((v) => v.id === id)) return { rubrique, volet: id }

  const projet = PROJETS.find((p) => p.id === id)
  if (!projet) return { rubrique }
  // Dans un volet en galerie, le projet s'ouvre dans la visionneuse s'il a des documents
  const galerie = VOLETS.find((v) => v.id === projet.volet)?.galerie
  const ouvrable = projet.Page || (galerie && projet.documents?.length)
  return ouvrable ? { rubrique, volet: projet.volet, projet: projet.id } : { rubrique, volet: projet.volet }
}
