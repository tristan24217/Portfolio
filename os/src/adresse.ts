let initial = location.hash.startsWith('#/') ? location.hash.slice(1) : ''

export const cheminInitial = () => initial

export function publierChemin(chemin: string) {
  initial = ''
  if (window.parent !== window) window.parent.postMessage({ type: 'chemin', chemin }, '*')
  else history.replaceState(null, '', chemin ? `#${chemin}` : location.pathname + location.search)
}
