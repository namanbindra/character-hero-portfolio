import { useRef } from 'react'
import { hero } from '../data/content.js'
import { useAvatar } from '../hooks/useAvatar.js'

export default function Avatar({ areaRef }) {
  const canvas = useRef(null)
  useAvatar(canvas, areaRef)
  return (
    <div className="avatar">
      <div className="avatar-desk" aria-hidden="true" />
      <canvas ref={canvas} role="img" aria-label={hero.avatarAlt} />
    </div>
  )
}
