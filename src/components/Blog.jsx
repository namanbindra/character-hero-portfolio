import { blog } from '../data/content.js'
import { ArrowIcon } from './Icons.jsx'

export default function Blog() {
  return (
    <section className="section" id="blog">
      <h2>{blog.title}</h2>
      <div>
        {blog.posts.length > 0 && (
          <ul className="rows">
            {blog.posts.map(({ title, summary, date, url }) => (
              <li className="row" key={title}>
                <span className="label">{date}</span>
                <div>
                  <h3>{url ? <a href={url}>{title}</a> : title}</h3>
                  <p>{summary}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="section-text">{blog.text}</p>
        <a className="text-link" href={blog.link.url} target="_blank" rel="noreferrer">
          {blog.link.label}<ArrowIcon size={16} />
        </a>
      </div>
    </section>
  )
}
