import { building, hero } from '../data/content.js'
import { CursorIcon } from './Icons.jsx'

export default function ProjectPanel() {
  return (
    <aside className="projects" aria-label={building.title}>
      <h2 className="label projects-title">{building.title}</h2>
      <ul>
        {building.items.map(({ name, label, summary, url }) => {
          const Tag = url ? 'a' : 'div'
          return (
            <li key={name}>
              <Tag className="project" {...(url && { href: url, target: '_blank', rel: 'noreferrer' })}>
                <span className="project-name">{name}</span>
                <span className="label">{label}</span>
                <span className="project-summary">{summary}</span>
              </Tag>
            </li>
          )
        })}
      </ul>
      <p className="label hint">
        <CursorIcon size={12} />
        <span className="hint-mouse">{hero.hint}</span>
        <span className="hint-touch">{hero.hintTouch}</span>
      </p>
    </aside>
  )
}
