// All site content lives here. Edit this file to update the portfolio.
// Fields set to null are hidden on the site until you fill them in.

export const profile = {
  name: 'Parv Mehta',
  role: 'Associate Software Engineer',
  roleDetail: 'Frontend Developer',
  company: 'Cygnet One',
  experience: '1+ year',
  tagline: 'I build interfaces that feel as good as they look.',
  intro:
    "I'm Parv, a frontend developer. I work with Vue at my job and enjoy building full-stack apps with MERN.",
  bio: "I'm Parv, a frontend developer at Cygnet One with over a year of experience building and modernising web interfaces. I work with Vue at my job and enjoy building full-stack apps with MERN, from real-time chat to AI-powered tools. I like clean code, responsive layouts and small details that make a product feel smooth.",
  email: 'parvm050@gmail.com',
};

// Shown as the menu, in this order. The ids match the sections on the home page.
export const sections = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'connect', label: 'Connect' },
];

export const links = [
  { label: 'GitHub', href: 'https://github.com/parv-meht08' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/parv-mehta-134889275/' },
];

// One sentence, rewritten as the story moves on. "cut" is struck through,
// "add" replaces it.
export const story = [
  { when: 'At university', before: "I'm an IT student at CHARUSAT." },
  {
    when: 'May 2024',
    before: "I'm ",
    cut: 'an IT student at CHARUSAT',
    add: 'a ReactJS intern at Sparks To Ideas, building an event management site',
    after: '.',
  },
  {
    when: 'January 2026',
    before: "I'm ",
    cut: 'a ReactJS intern at Sparks To Ideas',
    add: 'an intern at Cygnet One',
    after: '.',
  },
  {
    when: 'Since July 2026',
    before: "I'm ",
    cut: 'an intern',
    add: 'a frontend developer',
    after: ' at Cygnet One, building and modernising web interfaces.',
  },
];

export const storyEnd =
  'I work with Vue at my job and enjoy building full-stack apps with MERN, from real-time chat to AI-powered tools. I like clean code, responsive layouts and small details that make a product feel smooth.';

// A skill lights up every project whose "tech" list contains the same name.
export const skills = [
  { group: 'Frontend', items: ['Vue 3', 'React', 'JavaScript', 'HTML', 'CSS', 'Bootstrap 5'] },
  { group: 'Backend', items: ['Node.js', 'Express', 'MongoDB', 'Mongoose', 'Socket.IO'] },
  { group: 'Other', items: ['C++', 'REST APIs', 'Gemini API', 'Prompt engineering', 'Stripe'] },
  { group: 'Tools', items: ['GitHub', 'Postman', 'n8n'] },
];

// visual.type: "code" (before/after), "words" (one list, two eras) or "flow" (steps)
export const projects = [
  {
    slug: 'vue-3-migration',
    title: 'Vue 3 Migration',
    kind: 'Professional work at Cygnet One',
    summary: 'Worked on migrating the frontend of a Cygnet One product from Vue 2 to Vue 3.',
    points: [], // Add what you did here and a "What I did" list appears on the page.
    tech: ['Vue 3'],
    featured: true,
    liveUrl: null,
    repoUrl: null,
    visual: {
      type: 'code',
      caption: 'How a Vue app starts, in Vue 2 and in Vue 3. A general example, not project code.',
      before: ['new Vue({', '  render: h => h(App)', "}).$mount('#app')"],
      after: ['createApp(App)', "  .mount('#app')"],
    },
  },
  {
    slug: 'bootstrap-5-migration',
    title: 'Bootstrap 5 Migration',
    kind: 'Professional work at Cygnet One',
    summary: 'Worked on upgrading the UI to Bootstrap 5.',
    points: [],
    tech: ['Bootstrap 5'],
    featured: true,
    liveUrl: null,
    repoUrl: null,
    visual: {
      type: 'code',
      caption: 'Names that changed in Bootstrap 5. A general example, not project code.',
      before: ['data-toggle="modal"', 'class="close"', 'class="sr-only"'],
      after: ['data-bs-toggle="modal"', 'class="btn-close"', 'class="visually-hidden"'],
    },
  },
  {
    slug: 'bluevolt',
    title: 'BlueVolt Industrial Solutions',
    kind: 'Freelance full-stack developer',
    summary:
      'Company website for a startup supplying electrical, automation, mechanical and energy products in India.',
    points: [
      'Worked as the freelance full-stack developer on the company website.',
      'The site presents a supplier of electrical, automation, mechanical and energy products.',
    ],
    tech: [],
    featured: true,
    liveUrl: 'https://www.bluevoltindustrial.com/',
    repoUrl: null,
    visual: {
      type: 'words',
      caption: 'The four product areas BlueVolt supplies.',
      words: ['Electrical', 'Automation', 'Mechanical', 'Energy'],
    },
  },
  {
    slug: 'mychatai',
    title: 'MyChatAI',
    kind: 'Personal project',
    summary: 'Full-stack AI chatbot with real-time messaging and Gemini API integration.',
    points: [
      'Built the chatbot on the MERN stack, with Socket.IO for real-time messaging.',
      'Integrated the Gemini API and used prompt engineering to improve its answers and generate code.',
      'Designed a responsive interface with Bootstrap.',
    ],
    tech: [
      'MongoDB',
      'Express',
      'React',
      'Node.js',
      'Socket.IO',
      'Gemini API',
      'Prompt engineering',
      'Bootstrap',
    ],
    featured: true,
    liveUrl: null,
    repoUrl: null,
    visual: {
      type: 'flow',
      caption: 'A message on its way to an answer.',
      steps: ['Your message', 'Socket.IO', 'Gemini API', 'The reply'],
    },
  },
  {
    slug: 'ai-code-reviewer',
    title: 'AI Powered Code Reviewer',
    kind: 'Personal project',
    summary:
      'Reviews code snippets and suggests improvements on standards, optimisation and errors.',
    points: [
      'Built with React and Node.js to review code snippets and suggest improvements.',
      'Used prompt engineering to focus feedback on coding standards, optimisation and error detection.',
      'Designed a responsive interface for reading the review.',
    ],
    tech: ['React', 'Node.js', 'Prompt engineering'],
    featured: true,
    liveUrl: null,
    repoUrl: null,
    visual: {
      type: 'code',
      caption: 'The kind of mistake a review catches. An illustration, not real output.',
      before: ['if (role = "admin") {', '  openPanel()', '}'],
      after: ['if (role === "admin") {', '  openPanel()', '}'],
    },
  },
  {
    slug: 'food-delivery-app',
    title: 'Food Delivery App',
    kind: 'Personal project',
    summary: 'Full-stack ordering app with a persistent cart and Stripe payments.',
    points: [
      'Built a React frontend and a Node.js backend, with data managed through Mongoose.',
      'Made a cart that keeps its contents across page reloads.',
      'Integrated Stripe for online payments.',
    ],
    tech: ['React', 'JavaScript', 'Node.js', 'Mongoose', 'Stripe'],
    featured: false,
    liveUrl: null,
    repoUrl: null,
    visual: {
      type: 'flow',
      caption: 'An order from cart to payment.',
      steps: ['Pick a dish', 'Saved cart', 'Stripe', 'Order placed'],
    },
  },
  {
    slug: 'newsapp',
    title: 'NewsApp',
    kind: 'Personal project',
    summary: 'Responsive news reader with search, using the News API.',
    points: [
      'Built in React, fetching articles from the News API.',
      'Added search to help readers find stories.',
      'Designed a responsive layout for mobile and desktop.',
    ],
    tech: ['React', 'JavaScript', 'News API'],
    featured: false,
    liveUrl: null,
    repoUrl: null,
    visual: {
      type: 'flow',
      caption: 'From a search to a story.',
      steps: ['Search', 'News API', 'Read'],
    },
  },
];

export const timeline = [
  {
    title: 'Associate Software Engineer (Frontend)',
    place: 'Cygnet One',
    start: 'July 2026',
    end: 'Present',
    detail: null,
  },
  {
    title: 'B.Tech in Information Technology',
    place: 'CHARUSAT University',
    start: null,
    end: 'August 2026',
    detail: 'Graduated with a CGPA of 8.06.',
  },
  {
    title: 'Intern',
    place: 'Cygnet One',
    start: 'January 2026',
    end: 'June 2026',
    detail: null,
  },
  {
    title: 'ReactJS Intern',
    place: 'Sparks To Ideas, Ahmedabad',
    start: 'May 2024',
    end: 'June 2024',
    detail: 'Built content and designs for an event management site in React.',
  },
];

export const certifications = [
  { title: 'CodeChef Completion Certificate', issuer: null },
  { title: 'Blockchain Foundation Program', issuer: 'Kerala Blockchain Academy' },
];
