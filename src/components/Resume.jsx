import { resume } from '../data/content.js'

export default function Resume() {
  return (
    <section className="section" id="resume">
      <h2>{resume.title}</h2>
      <div>
        <ol className="rows">
          {resume.jobs.map(({ company, role, dates, current, points }) => (
            <li className="row" key={company + role}>
              <span className="label">{current && <i className="dot" />}{dates}</span>
              <div>
                <h3>{role}</h3>
                <p>{company}</p>
                <ul className="points">
                  {points.map((point) => <li key={point}>{point}</li>)}
                </ul>
              </div>
            </li>
          ))}
        </ol>
        <ul className="skills" aria-label="Skills">
          {resume.skills.map(({ name, items }) => (
            <li className="row" key={name}>
              <span className="label">{name}</span>
              <p className="skill-items">{items}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
