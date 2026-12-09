/**
 * The "about me" copy of the home page (docs/features/SITE.md). Moved word for word from the
 * Gatsby Hello component; only the owner changes these facts.
 */
export interface AboutLink {
  label: string;
  href: string;
}

export const about = {
  name: 'Wilson Mendes',
  roles: ['Principal Software Engineer', 'Solution Architect'],
  photoAlt: 'Wilson Mendes, Principal Software engineer, Google Developer Expert Web Technologies',
  intro:
    'Hello, there. I’m a Brazilian Software Engineer (or any cool name that you want to call me) with more than 10 years of experience in my career and currently based in Brazil.',
  gde: {
    label: 'Google Developer Expert (GDE) in Angular and Web technologies',
    href: 'https://developers.google.com/profile/u/willmendesneto',
  },
  mvp: {
    label: 'Microsoft Most Valuable Professional (MVP) in Developer technologies',
    href: 'https://mvp.microsoft.com/en-us/PublicProfile/5003872?fullName=Wilson%20Mendes%20Neto',
  },
  ebook: {
    label: '"Nodebots: javascript and robotics in the real world"',
    href: 'https://leanpub.com/nodebots-javascript-and-robotic-in-the-real-world',
  },
  ebookText:
    'in English and Brazilian Portuguese, which explains several architectural points such as testability, task automation and application evolution in IoT applications.',
  openSource: [
    { label: 'Webpack', href: 'https://github.com/webpack/webpack/graphs/contributors' },
    { label: 'PWMetrics', href: 'https://github.com/paulirish/pwmetrics/graphs/contributors' },
    { label: 'Oh-My-Zsh', href: 'https://github.com/robbyrussell/oh-my-zsh/graphs/contributors' },
  ] satisfies AboutLink[],
  ownProjects: { label: 'open source projects', href: 'https://github.com/willmendesneto?tab=repositories' },
  ownProjectsText:
    'using JavaScript, Angular, React, NodeJS, PHP, Python, C#, Serverless Architecture, Docker, & other languages and technologies.',
  videos: { label: 'Code Quick Tips', href: 'https://bit.ly/code-quick-tips' },
  videosText: [
    'The idea is to be something quick and direct to the point, so you can spend a few minutes and learn something cool!',
    'The topics are related to backend, microservices, Frontend and other topics related to Developer technologies. Feel free to watch, subscribe and share the videos with your social connections!',
  ],
  company: { label: 'InvestorBase', href: 'https://www.investorbase.com/' },
  events: [
    { label: 'JSConf', href: 'https://2018.jsconf.asia/' },
    { label: 'QCon', href: 'http://qconsp.com/sp2015/speaker/wilson-mendes.html' },
    { label: 'NG-Japan', href: 'http://ngjapan.org' },
    { label: 'DevFest Australia', href: 'http://2016.devfest.org.au' },
    { label: 'DevFest Siberia', href: 'https://gdg-siberia.com/speakers/' },
  ] satisfies AboutLink[],
} as const;

/** Short facts for the cards next to the about text. Each points at a link above. */
export const facts: readonly { key: string; value: string; href: string }[] = [
  { key: 'gde', value: 'Google Developer Expert, Angular and Web', href: about.gde.href },
  { key: 'mvp', value: 'Microsoft MVP, Developer Technologies', href: about.mvp.href },
  { key: 'e-book', value: 'Nodebots: javascript and robotics in the real world', href: about.ebook.href },
  { key: 'video', value: 'Code Quick Tips series', href: about.videos.href },
  { key: 'oss', value: 'Webpack, PWMetrics, Oh-My-Zsh', href: about.ownProjects.href },
  { key: 'speaking', value: 'JSConf, QCon, NG-Japan, DevFest Australia, DevFest Siberia', href: '/talks/' },
];

/** Lines of the `whoami` terminal card in the home hero (decorative, hidden from screen readers). */
export const terminal: readonly { key: string; values: readonly string[] }[] = [
  { key: 'gde', values: ['angular', 'web', 'web ai', 'cloud ai'] },
  { key: 'mvp', values: ['developer technologies'] },
  {
    key: 'oss',
    values: [
      'angular',
      'react',
      'vue',
      'webpack',
      'typescript',
      'ngx-skeleton-loader',
      'feature-toggle-service',
      'reactor-feature-toggle',
      'vue-skeleton-content-loader',
    ],
  },
];
