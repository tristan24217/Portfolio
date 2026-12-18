const BASE = import.meta.env.BASE_URL

let initial = location.hash.startsWith('#/')
  ? location.hash.slice(1)
  : location.pathname.startsWith(BASE)
    ? location.pathname.slice(BASE.length - 1).replace(/\/+$/, '')
    : ''

export const cheminInitial = () => initial

export function publierChemin(chemin: string) {
  initial = ''
  if (window.parent !== window) window.parent.postMessage({ type: 'chemin', chemin }, '*')
  else history.replaceState(null, '', BASE + chemin.slice(1) + location.search)
}
