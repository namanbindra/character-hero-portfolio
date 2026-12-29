import { contact } from '../data/content.js'

export default function Contact() {
  return (
    <section className="section" id="contact">
      <h2>{contact.title}</h2>
      <div className="contact">
        <p>{contact.text}</p>
        <a className="contact-email" href={`mailto:${contact.email}`}>{contact.email}</a>
        {contact.links.map(({ label, url }) => (
          <a key={url} className="contact-link" href={url} target="_blank" rel="noreferrer">{label}</a>
        ))}
      </div>
    </section>
  )
}
