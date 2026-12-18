const BASE = import.meta.env.BASE_URL

export const cheminInitial = location.pathname.startsWith(BASE)
  ? location.pathname.slice(BASE.length - 1).replace(/\/+$/, '')
  : ''

export function afficherChemin(chemin: string) {
  history.replaceState(null, '', BASE + chemin.slice(1) + location.search)
}
