import { useRef } from 'react'
import { projects } from '../data/content.js'
import { useReveal } from '../hooks/useReveal.js'
import { ArrowIcon } from './Icons.jsx'

function Project({ name, label, summary, url }) {
  const row = useRef(null)
  const open = useReveal(row)
  return (
    <li className="row project-row" ref={row}>
      <span className="label">{label}</span>
      <div>
        <h3><a href={url} target="_blank" rel="noreferrer">{name}</a></h3>
        <div className="expand" data-open={open}>
          <p>{summary}</p>
        </div>
      </div>
    </li>
  )
}

export default function Projects() {
  return (
    <section className="section" id="projects">
      <h2>{projects.title}</h2>
      <div>
        <ul className="rows">
          {projects.items.map((project) => <Project key={project.name} {...project} />)}
        </ul>
        <a className="text-link" href={projects.more.url} target="_blank" rel="noreferrer">
          {projects.more.label}<ArrowIcon size={16} />
        </a>
      </div>
    </section>
  )
}
