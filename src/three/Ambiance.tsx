import { ContactShadows, Environment } from '@react-three/drei'

// Fond, éclairage d'environnement et ombre au sol
export default function Ambiance() {
  return (
    <>
      <color attach="background" args={['#cbcbd0']} />
      <Environment files={`${import.meta.env.BASE_URL}hdr/city.hdr`} />
      <ContactShadows frames={1} position={[0, 0, 0]} scale={6} blur={2.5} far={2} opacity={0.5} />
    </>
  )
}
