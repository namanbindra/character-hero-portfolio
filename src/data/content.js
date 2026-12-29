// All the text on the site lives here. Edit this file and nothing else.
// Leave a `url` empty ('') and the item shows as plain text instead of a link.

export const site = {
  logo: { first: 'Naman', last: 'bindra' },
  nav: [
    { label: 'Resume', href: '#resume' },
    { label: 'Skills', href: '#skills' },
    { label: 'Blog', href: '#blog' },
  ],
}

export const hero = {
  badge: 'Engineer × Builder',
  greeting: "Hi, I'm ",
  name: 'Naman',
  tagline: { italic: 'I ship things,', before: 'and ', bold: 'help you', after: ' ship yours.' },
  text: 'I build it, or learn my systems and build it yourself.',
  button: { label: 'Work with me', href: '#contact' },
  hint: 'Move your cursor to say hi',
  hintTouch: 'Tap or drag to say hi', // shown on phones and tablets
  avatarAlt:
    'A smiling 3D character of Naman in navy headphones and a red patterned sweater, sitting at a desk and looking towards the cursor.',
}

export const avatar = {
  // true: the sweater takes the palette colour. false: it is always the original red.
  shirtFollowsPalette: true,
}

// The panel on the right of the hero. Both repositories are private, so no links yet.
export const building = {
  title: 'Building right now',
  items: [
    {
      name: 'Job Crawler',
      label: 'Python · LLM scoring',
      summary: 'Crawls public job boards, uses an LLM to score each role against my résumé, and sends me a daily digest.',
      url: '',
    },
    {
      name: 'TrippyAI',
      label: 'AI agents · Co-built',
      summary: 'A team of AI agents that turns one prompt into a trip brief: flights, hotels, scams to avoid and FAQs.',
      url: '',
    },
  ],
}

export const resume = {
  title: 'Resume',
  jobs: [
    {
      company: 'UKG',
      role: 'Senior Software Engineer',
      dates: 'Jan 2025 – Present',
      current: true,
      points: [
        'Designed AI Config Manager, where several LLM agents analyse enterprise configurations and recommend fixes. Bug-resolution time fell by about 60%.',
        'Own backend components in Java and Spring Boot services that handle over 1B requests a month, and cut p95 latency by 30%.',
        'Built Time & Pay in React on top of UKG’s enterprise product, working with product and customer success teams to turn early customer feedback into shipped fixes. It is now live for all customers.',
        'Worked on the frontend of Dynamic Labor Management in React and TypeScript, used by more than 10K enterprise users.',
        'Built an attestation agent on UKG’s Bryte AI platform that reduced L1 support tickets by 25%.',
      ],
    },
    {
      company: 'Optum',
      role: 'Senior Software Engineer',
      dates: 'Aug – Dec 2024',
      points: [
        'Automated claim adjudication in RxClaim, making the workflow about 8× more efficient and saving $455K a year.',
        'Designed a fault-tolerant messaging architecture on RabbitMQ that cut end-to-end processing latency by about 20%.',
        'Led the move from a legacy monolith to Java and Spring Boot microservices on Docker and Kubernetes.',
      ],
    },
    {
      company: 'Optum',
      role: 'Software Engineer',
      dates: 'Jul 2021 – Jul 2024',
      points: [
        'Drove a $100K cost reduction by replacing Ab Initio pipelines with an in-house solution that processes millions of records.',
        'Introduced distributed tracing with Jaeger and circuit breakers with Resilience4j, halving system downtime.',
        'Built a React component library in Storybook, adopted by three teams.',
        'Received Optum’s “Make It Happen” award for delivering and stabilising a high-impact production system.',
      ],
    },
    {
      company: 'Vellore Institute of Technology (VIT) · 8.60 CGPA',
      role: 'B.Tech in Computer Science',
      dates: 'Graduated Jul 2021',
    },
  ],
}

export const skills = {
  title: 'Skills',
  groups: [
    { name: 'Languages', items: 'Java, Python, TypeScript, JavaScript' },
    { name: 'AI', items: 'AI agents, multi-agent orchestration, tool use, structured outputs, LLM evaluation' },
    { name: 'Backend', items: 'Spring Boot, REST APIs, microservices, Hibernate, Node.js, RabbitMQ' },
    { name: 'Frontend', items: 'React, Angular, Redux, Jest, Storybook, Vite' },
    { name: 'Data', items: 'PostgreSQL, MySQL, Oracle, MongoDB, Firebase' },
    { name: 'Cloud', items: 'AWS, Azure, Docker, Kubernetes, Jenkins, Splunk, Jaeger' },
  ],
}

const github = 'https://github.com/namanbindra'

export const projects = {
  title: 'Projects',
  items: [
    {
      name: 'Multi-Model Comparison Playground',
      label: 'Python · Streamlit',
      summary: 'Sends one prompt to up to four LLMs in parallel and compares quality, speed and cost, with batch evaluation and a generated report.',
      url: `${github}/multi-model-comparison-playground`,
    },
    {
      name: 'NapShop',
      label: 'Java · Spring Boot',
      summary: 'An e-commerce backend split into product, order and inventory services behind a secured API gateway with circuit breakers.',
      url: `${github}/napshop-api-gateway`,
    },
    {
      name: 'NoteFlex',
      label: 'React · Firebase',
      summary: 'A notes app that syncs in real time.',
      url: `${github}/note-flex`,
    },
    {
      name: 'DSA Graph Flow Chart',
      label: 'HTML',
      summary: 'A one-page visual guide to graph algorithms, from traversal and shortest paths to spanning trees and union-find.',
      url: `${github}/DSA-Graph-Flow-Chart`,
    },
    {
      name: 'Data Structures & Algorithms',
      label: 'Java',
      summary: 'Worked solutions by topic: arrays, trees, graphs, heaps, backtracking and more.',
      url: `${github}/DataStructures_Algorithms`,
    },
    {
      name: 'Design Patterns',
      label: 'Java',
      summary: 'Creational and structural patterns in small examples, from factory and builder to adapter and decorator.',
      url: `${github}/DesignPatterns_Backend`,
    },
  ],
  more: { label: 'All repositories on GitHub', url: `${github}?tab=repositories` },
}

const linkedin = 'https://www.linkedin.com/in/naman-bindra-b075781b1/'

// To list posts here, add items like { title, summary, date, url }.
export const blog = {
  title: 'Blog',
  text: 'Find me and my posts on LinkedIn.',
  link: { label: 'Read on LinkedIn', url: linkedin },
  posts: [],
}

export const contact = {
  title: 'Contact',
  text: 'Have something to build? Write to me.',
  email: 'nbindra30@gmail.com',
  links: [
    { label: 'LinkedIn', url: linkedin },
    { label: 'GitHub', url: github },
  ],
}

// Colours offered by the palette button. The values are in src/styles/tokens.css.
export const accents = [
  { id: 'navy', label: 'Navy' },
  { id: 'forest', label: 'Forest' },
  { id: 'brick', label: 'Brick' },
  { id: 'ochre', label: 'Ochre' },
]
