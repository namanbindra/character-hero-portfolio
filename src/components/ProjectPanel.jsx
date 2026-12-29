import { building } from '../data/content.js'
import Hint from './Hint.jsx'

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
      <Hint className="hint-wide" />
    </aside>
  )
}
