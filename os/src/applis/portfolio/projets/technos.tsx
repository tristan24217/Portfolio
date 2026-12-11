import {
  siApachemaven,
  siC,
  siCplusplus,
  siDart,
  siDocker,
  siDoxygen,
  siFastify,
  siFlutter,
  siLatex,
  siLinux,
  siLua,
  siNumpy,
  siOpengl,
  siOpenjdk,
  siPostgresql,
  siPython,
  siReact,
  siSupabase,
  siTypescript,
  type SimpleIcon,
} from 'simple-icons'

// Technologies citées dans les pages de projets avec leur logo.
type Techno = { nom: string } & ({ icone: SimpleIcon } | { image: string })

const TECHNOS = {
  lua: { nom: 'Lua', icone: siLua },
  glsl: { nom: 'GLSL', icone: siOpengl },
  love: { nom: 'LÖVE', image: 'logos/technos/love.svg' },
  dart: { nom: 'Dart', icone: siDart },
  flutter: { nom: 'Flutter', icone: siFlutter },
  supabase: { nom: 'Supabase', icone: siSupabase },
  python: { nom: 'Python', icone: siPython },
  numpy: { nom: 'NumPy', icone: siNumpy },
  typescript: { nom: 'TypeScript', icone: siTypescript },
  react: { nom: 'React', icone: siReact },
  fastify: { nom: 'Fastify', icone: siFastify },
  postgresql: { nom: 'PostgreSQL', icone: siPostgresql },
  docker: { nom: 'Docker', icone: siDocker },
  c: { nom: 'C', icone: siC },
  linux: { nom: 'Linux', icone: siLinux },
  doxygen: { nom: 'Doxygen', icone: siDoxygen },
  java: { nom: 'Java', icone: siOpenjdk },
  opengl: { nom: 'OpenGL', icone: siOpengl },
  maven: { nom: 'Maven', icone: siApachemaven },
  latex: { nom: 'LaTeX', icone: siLatex },
  cpp: { nom: 'C++', icone: siCplusplus },
} satisfies Record<string, Techno>

export type TechnoId = keyof typeof TECHNOS

// Pastille pour chaque technologie
export function Technos({ ids, compact }: { ids: TechnoId[]; compact?: boolean }) {
  return (
    <ul className={`pr-technos${compact ? ' pr-technos-compact' : ''}`}>
      {ids.map((id) => {
        const t: Techno = TECHNOS[id]
        return (
          <li key={id} title={compact ? t.nom : undefined}>
            <span className="pr-techno-logo">
              {'icone' in t ? (
                <svg viewBox="0 0 24 24" fill={`#${t.icone.hex}`} aria-hidden="true">
                  <path d={t.icone.path} />
                </svg>
              ) : (
                <img src={`${import.meta.env.BASE_URL}${t.image}`} alt="" />
              )}
            </span>
            {!compact && t.nom}
          </li>
        )
      })}
    </ul>
  )
}
