import { skills } from '../data/content.js'

export default function Skills() {
  return (
    <section className="section" id="skills">
      <h2>{skills.title}</h2>
      <ul className="rows skills">
        {skills.groups.map(({ name, items }) => (
          <li className="row" key={name}>
            <h3 className="label">{name}</h3>
            <p>{items}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
