import { Component, lazy, Suspense, type ReactNode } from 'react'
import Repli from './ui/Repli'
import { webgl2Disponible } from './utils/webgl'

// Chargée seulement si WebGL2 est là
const Scene3D = lazy(() => import('./Scene3D'))

export default function App() {
  if (!webgl2Disponible) return <Repli />

  return (
    <Garde repli={<Repli />}>
      <Suspense fallback={null}>
        <Scene3D />
      </Suspense>
    </Garde>
  )
}

type PropsGarde = { children: ReactNode; repli: ReactNode }

// Si la scène plante, on passe au repli
class Garde extends Component<PropsGarde, { erreur: boolean }> {
  state = { erreur: false }

  static getDerivedStateFromError() {
    return { erreur: true }
  }

  componentDidCatch(erreur: unknown) {
    console.error('Scène 3D indisponible, passage au repli :', erreur)
  }

  render() {
    return this.state.erreur ? this.props.repli : this.props.children
  }
}
