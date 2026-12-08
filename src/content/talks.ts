/**
 * Talks, newest first, in the order the Gatsby talks page listed them (docs/features/SITE.md).
 * Add new talks at the top.
 */
export interface Talk {
  title: string;
  slides: string;
}

export const talks: readonly Talk[] = [
  {
    title: 'AI-Powered Angular: Building Smart Angular Apps with Gemini AI & OpenAI',
    slides:
      'https://docs.google.com/presentation/d/1ikvHjY0QBVKraAPVSTaBVoGe86NNRuS4aMiXML1Xd_4/edit?usp=sharing',
  },
  {
    title: 'Building Scalable Monorepos with NX',
    slides: 'https://slides.com/willmendesneto/building-large-monorepo-apps-with-nx',
  },
  {
    title: 'Performance, Analytics and Reliability in Frontend Apps',
    slides: 'https://slides.com/willmendesneto/performance-analytics-and-reliability-in-frontend-apps',
  },
  {
    title: 'Angular modules: Let’s have #ngFun!',
    slides: 'https://slides.com/willmendesneto/angular-modules-lets-have-ngfun',
  },
  {
    title: 'User Timing API: because performance matters',
    slides: 'https://slides.com/willmendesneto/user-timing-api-because-perf-matters',
  },
  {
    title: 'Micro Frontend in Angular Apps',
    slides: 'https://slides.com/willmendesneto/micro-frontend-in-angular-apps',
  },
  {
    title: 'Data-Driven Frontend Components and the New Jira Navigation',
    slides: 'https://slides.com/willmendesneto/data-driven-frontend-components-and-the-new-jira-navigation',
  },
  {
    title: 'The Progressive S.E.O. guide for PWA’s',
    slides: 'https://slides.com/willmendesneto/angular-and-seo',
  },
  {
    title: 'Angular Components: Decoupled, Shared, Reusable & OpenSource',
    slides: 'https://slides.com/willmendesneto/angular-components-decoupled-shared-reusable-and-opensource',
  },
];
