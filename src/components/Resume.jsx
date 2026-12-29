import { useId, useRef, useState } from 'react'
import { resume } from '../data/content.js'
import { useReveal } from '../hooks/useReveal.js'
import { ChevronIcon } from './Icons.jsx'

function Job({ company, role, dates, current, points }) {
  const row = useRef(null)
  const id = useId()
  const seen = useReveal(row)
  const [choice, setChoice] = useState(null) // the visitor's own click wins over scrolling
  const open = choice ?? seen

  return (
    <li className="row" ref={row}>
      <span className="label">{current && <i className="dot" />}{dates}</span>
      <div>
        {points ? (
          <h3>
            <button type="button" className="job-toggle" aria-expanded={open} aria-controls={id}
              onClick={() => setChoice(!open)}>
              {role}
              <span className="job-chevron"><ChevronIcon size={18} /></span>
            </button>
          </h3>
        ) : (
          <h3>{role}</h3>
        )}
        <p>{company}</p>
        {points && (
          <div className="expand job-details" id={id} data-open={open}>
            <ul className="points">
              {points.map((point, i) => <li key={point} style={{ '--i': i }}>{point}</li>)}
            </ul>
          </div>
        )}
      </div>
    </li>
  )
}

export default function Resume() {
  return (
    <section className="section" id="resume">
      <h2>{resume.title}</h2>
      <ol className="rows">
        {resume.jobs.map((job) => <Job key={job.company + job.role} {...job} />)}
      </ol>
    </section>
  )
}
