/**
 * Talks and workshops (docs/features/SITE.md). One entry per talk, even when it was given at
 * several events; entries are ordered by the last time they were given, newest first, and the site
 * shows no dates. Add a new talk at the top; a talk given again moves to the top and gets the new
 * event first in `events`.
 */
export interface SessionLink {
  /** Short label shown on the link: slides, video, event, code, recap. */
  label: string;
  url: string;
}

export interface Session {
  title: string;
  /** Slides first, then a recording, then the event page. Empty when nothing public is left. */
  links: readonly SessionLink[];
  /** Where it was given, newest first, without dates. */
  events: readonly string[];
}

const slides = (url: string): SessionLink => ({ label: 'slides', url });
const video = (url: string): SessionLink => ({ label: 'video', url });
const event = (url: string): SessionLink => ({ label: 'event', url });

export const talks: readonly Session[] = [
  {
    title: 'Frontend Engineering in the AI Era: Scaling Apps From Prompt to Production',
    links: [
      slides('https://docs.google.com/presentation/d/1tTccXo9lHHk_dmaDnCyMl_WvGP9exD4ecO4TAaD-Drw/edit?usp=sharing'),
      {
        label: 'slides (Spanish)',
        url: 'https://docs.google.com/presentation/d/1SnIBbImJlyjd1EvGJqsoM0G8lZR4cqg0uqrZIe0g3pU/edit?usp=sharing',
      },
    ],
    events: ['Recife, Brazil', 'DevFest Lima'],
  },
  {
    title: 'Secure AI Features in Modern Web Apps: Break It, Fix It (Live Demo)',
    links: [
      slides('https://docs.google.com/presentation/d/1U-rt1_d04TIad-HCI9vgl4tUFwlVy7R0DtwXxxfa_PA/edit?usp=sharing'),
    ],
    events: [],
  },
  {
    title: 'I want to play an AI game with your Angular App: Angular and Gemini',
    links: [event('https://www.gdg.natal.br/devfest')],
    events: ['DevFest Natal'],
  },
  {
    title: 'Frontend em Grande Escala: Performance, Frameworks, Padrões, Ferramentas, AI e mais',
    links: [],
    events: [],
  },
  {
    title: 'AI-Powered Angular: Building Smart Angular Apps with Gemini AI & OpenAI',
    links: [
      slides('https://docs.google.com/presentation/d/1ikvHjY0QBVKraAPVSTaBVoGe86NNRuS4aMiXML1Xd_4/edit?usp=sharing'),
    ],
    events: [
      'TLC Commit São Paulo',
      'Campus Party Nordeste',
      'Recife, Brazil',
      'Google I/O Extended Salvador',
    ],
  },
  {
    title: '¡Vamos a divertirnos jugando con IA en tu app de Angular usando Gemini!',
    links: [event('https://www.eventbrite.com/e/devfest-ica-2024-tickets-1025195125217')],
    events: ['DevFest Ica'],
  },
  {
    title: 'Angular modules: Let’s have #ngFun!',
    links: [
      slides('https://slides.com/willmendesneto/angular-modules-lets-have-ngfun'),
      video('https://youtu.be/yx-d7_osZIo'),
    ],
    events: [
      'DevFest Lima',
      'Google I/O Extended Salvador',
      'Florianópolis, Brazil',
      'DevFest Kenya',
    ],
  },
  {
    title: 'Micro Frontend in Angular Apps',
    links: [
      slides('https://slides.com/willmendesneto/micro-frontend-in-angular-apps'),
      video('https://youtu.be/x325JPp1aSo'),
    ],
    events: ['DevFest Poland', 'Melbourne, Australia'],
  },
  {
    title: 'Building Scalable Monorepos with NX',
    links: [slides('https://slides.com/willmendesneto/building-large-monorepo-apps-with-nx')],
    events: [],
  },
  {
    title: 'Histórias e aprendizados de um soteropolifense na terra dos cangurus',
    links: [],
    events: ['DevFest Nordeste', 'DevFest Cerrado', 'DevFest Brasil'],
  },
  {
    title: 'Google I/O Extended Brazil',
    links: [],
    events: [],
  },
  {
    title: 'Performance, Analytics and Reliability in Frontend Apps',
    links: [
      slides('https://slides.com/willmendesneto/performance-analytics-and-reliability-in-frontend-apps'),
    ],
    events: ['GDG Cloud Tech Talks', 'DevFest Ukraine'],
  },
  {
    title: 'User Timing API: because performance matters',
    links: [
      slides('https://slides.com/willmendesneto/user-timing-api-because-perf-matters'),
      video('https://youtu.be/pMxWjDyaAgM'),
    ],
    events: ['JSDay Recife', 'DevFest Qatar', 'Sydney, Australia'],
  },
  {
    title: 'Data Visualisation + Angular',
    links: [],
    events: ['GDG Cloud London Live'],
  },
  {
    title: 'Data-Driven Frontend Components and the New Jira Navigation',
    links: [
      slides('https://slides.com/willmendesneto/data-driven-frontend-components-and-the-new-jira-navigation'),
    ],
    events: ['Melbourne, Australia'],
  },
  {
    title: 'Discussion panel WTM: Work culture in different countries',
    links: [event('https://gdg-siberia.com/schedule')],
    events: ['DevFest Siberia'],
  },
  {
    title: 'Frontend Forum',
    links: [],
    events: ['Sydney, Australia'],
  },
  {
    title: 'Micro Frontend: a microservice architecture for your frontend web apps',
    links: [],
    events: ['Sydney, Australia', 'GDG Salvador', 'Voxxed Days Melbourne', 'JSConf.Asia'],
  },
  {
    title: 'Angular Best Practices',
    links: [event('https://www.meetup.com/Angular-Brisbane/events/258658208')],
    events: ['Angular Brisbane'],
  },
  {
    title: 'Service Workers in a real world',
    links: [event('https://www.meetup.com/en-AU/SydJS-S/events/rrrdmqyzdbbc/')],
    events: ['SydJS Showcase'],
  },
  {
    title: 'Angular, Vue or React? Which one is the best?',
    links: [],
    events: ['Sydney, Australia'],
  },
  {
    title: 'Frontend Tests: what nobody said to you',
    links: [event('https://devfest.gdg.org.ua/speakers/wilson-mendes/')],
    events: ['Sydney, Australia', 'DevFest Ukraine'],
  },
  {
    title: 'HAPPY HOUR IT Australia',
    links: [],
    events: ['Sydney, Australia'],
  },
  {
    title: 'The Progressive S.E.O. guide for PWA’s',
    links: [slides('https://slides.com/willmendesneto/angular-and-seo')],
    events: ['Melbourne, Australia', 'Sydney, Australia'],
  },
  {
    title: 'Angular Components: Decoupled, Shared, Reusable & OpenSource',
    links: [
      slides('https://slides.com/willmendesneto/angular-components-decoupled-shared-reusable-and-opensource'),
    ],
    events: ['Angular Conf Australia', 'GDG Jampa'],
  },
  {
    title: 'Flow type system: From Facebook to your PWA',
    links: [event('https://www.meetup.com/f-enders-sydney/events/247144090/')],
    events: ['F-Enders Sydney'],
  },
  {
    title: 'IT.BR Australia Meetup',
    links: [],
    events: ['Sydney, Australia'],
  },
  {
    title: 'Domain Listing Details page: from monolith to page architecture',
    links: [],
    events: ['SydJS Showcase'],
  },
];

export const workshops: readonly Session[] = [
  {
    title: 'Secure AI Features in Modern Web Apps: Hands-on Workshop',
    links: [
      slides('https://docs.google.com/presentation/d/1q0KErGhFwd_Gt4npWev3VbhVbS4k1iEA7_70ek-MltY/edit?usp=sharing'),
      { label: 'recap', url: '/posts/secure-ai-features-in-modern-web-apps-workshop-recap/' },
    ],
    events: ['Recife, Brazil'],
  },
  {
    title: 'Microfrontend: migrating from React to Angular apps',
    links: [],
    events: [],
  },
  {
    title: 'Microfrontend in Angular Apps',
    links: [{ label: 'code', url: 'https://github.com/willmendesneto/ngx-micro-frontend-pages' }],
    events: ['Sydney, Australia'],
  },
  {
    title: 'NodeBots: JavaScript and robotics in the real world',
    links: [{ label: 'workshop page', url: '/workshops/nodebots-workshop/' }],
    events: ['Node Girls Sydney'],
  },
  {
    title: 'Docker for Frontend Developers',
    links: [slides('https://slides.com/willmendesneto/docker-for-frontend-developers')],
    events: ['Sydney, Australia'],
  },
  {
    title: 'Micro Frontend Workshop',
    links: [event('https://www.eventbrite.com.au/e/micro-frontend-workshop-tickets-42666752405')],
    events: ['Sydney, Australia'],
  },
];
