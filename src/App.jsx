import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import Resume from './components/Resume.jsx'
import Skills from './components/Skills.jsx'
import Projects from './components/Projects.jsx'
import Blog from './components/Blog.jsx'
import Contact from './components/Contact.jsx'

export default function App() {
  return (
    <>
      <Navbar />
      <main id="top">
        <Hero />
        <Resume />
        <Skills />
        <Projects />
        <Blog />
        <Contact />
      </main>
    </>
  )
}
