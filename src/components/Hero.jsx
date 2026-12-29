import { useRef } from 'react'
import { hero } from '../data/content.js'
import Avatar from './Avatar.jsx'
import Hint from './Hint.jsx'
import ProjectPanel from './ProjectPanel.jsx'
import { ArrowIcon, SparkIcon } from './Icons.jsx'

export default function Hero() {
  const area = useRef(null)
  const { italic, before, bold, after } = hero.tagline
  return (
    <section className="hero" ref={area}>
      <div className="intro">
        <p className="badge"><SparkIcon size={13} />{hero.badge}</p>
        <h1>{hero.greeting}<span className="accent">{hero.name}</span>.</h1>
        <p className="tagline">
          <em>{italic}</em><br />
          {before}<strong>{bold}</strong>{after}
        </p>
        <p className="intro-text">{hero.text}</p>
        <a className="cta" href={hero.button.href}>
          {hero.button.label}
          <span className="cta-arrow"><ArrowIcon size={16} /></span>
        </a>
        <Hint className="hint-stacked" />
      </div>
      <Avatar areaRef={area} />
      <ProjectPanel />
    </section>
  )
}
