import { hero } from '../data/content.js'
import { CursorIcon } from './Icons.jsx'

export default function Hint({ className }) {
  return (
    <p className={`label hint ${className}`}>
      <CursorIcon size={12} />
      <span className="hint-mouse">{hero.hint}</span>
      <span className="hint-touch">{hero.hintTouch}</span>
    </p>
  )
}
