import { projects } from '../data/content.js'
import { ArrowIcon } from './Icons.jsx'

export default function Projects() {
  return (
    <section className="section" id="projects">
      <h2>{projects.title}</h2>
      <div>
        <ul className="rows">
          {projects.items.map(({ name, label, summary, url }) => (
            <li className="row project-row" key={name}>
              <span className="label">{label}</span>
              <div>
                <h3><a href={url} target="_blank" rel="noreferrer">{name}</a></h3>
                <p>{summary}</p>
              </div>
            </li>
          ))}
        </ul>
        <a className="text-link" href={projects.more.url} target="_blank" rel="noreferrer">
          {projects.more.label}<ArrowIcon size={16} />
        </a>
      </div>
    </section>
  )
}
