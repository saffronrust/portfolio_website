/**
 * Central static profile, experience, education, contact, and fallback blog data
 * shared across page templates and the `/terminal-data.json` endpoint.
 */
export interface ContactLink {
  label: string;
  handle: string;
  href: string;
  description: string;
  external: boolean;
}

export interface ExperienceItem {
  period: string;
  periodLabel: string;
  role: string;
  company: string;
  meta: string;
  bullets: string[];
  tags: string[];
}

export interface EducationItem {
  period: string;
  periodLabel: string;
  program: string;
  institution: string;
  meta: string;
  highlight?: string;
  summary: string;
  activities?: string[];
  link?: {
    label: string;
    href: string;
  };
  tags: string[];
}

export interface BlogPost {
  title: string;
  url: string;
  date: string;
  dateLabel: string;
  readingTime?: string;
}

export const SITE = {
  name: 'Zheng Jie Leow',
  monogram: 'ZJ',
  role: 'Product Development Engineer',
  location: 'Singapore',
  tagline:
    'I tinker with hardware and software systems, from silicon design to applied machine learning.',
  title: 'Zheng Jie Leow',
  description:
    'Personal portfolio website.',
  shortBio:
    'Currently working on product development engineering at AMD Singapore after graduating from NTU studying Mathematical and Computer Sciences.',
  githubUrl: 'https://github.com/saffronrust',
  githubHandle: '@saffronrust',
  linkedinUrl: 'https://www.linkedin.com/in/saffronrust/',
  blogUrl: 'https://saffronrust.blog/',
  blogRssUrl: 'https://saffronrust.blog/rss/',
  fallbackPosts: [
    {
      title: 'Ramblings About A Machine',
      url: 'https://saffronrust.blog/blog/ramblings-about-a-machine/',
      date: 'Dec 2026',
      dateLabel: 'December 25, 2026',
    },
    {
      title: '10 Billion Years of Elevator Music',
      url: 'https://saffronrust.blog/blog/10-billion-years-of-elevator-music/',
      date: 'Dec 2026',
      dateLabel: 'December 4, 2026',
    },
    {
      title: 'Making My Own Chip',
      url: 'https://saffronrust.blog/blog/making-my-own-chip/',
      date: 'Dec 2026',
      dateLabel: 'December 3, 2026',
    },
    {
      title: 'The Legacy of Professor Abbott',
      url: 'https://saffronrust.blog/blog/the-legacy-of-professor-abbott/',
      date: 'Aug 2024',
      dateLabel: 'August 31, 2024',
    },
    {
      title: 'Verity',
      url: 'https://saffronrust.blog/blog/verity/',
      date: 'Jul 2024',
      dateLabel: 'July 27, 2024',
    },
  ] satisfies BlogPost[],
  experience: [
    {
      period: 'Jul 2026 — Present',
      periodLabel: 'July 2026 to Present',
      role: 'Product Development Engineer',
      company: 'AMD',
      meta: 'Full-time · Singapore',
      bullets: [
        'Built an end-to-end yield reporting pipeline (Snowflake SQL, Dataiku, Power BI) replacing manual data pulls with a self-refreshing report covering yield by test insertion, fail-bin Paretos, wafer maps, and stacked-wafer hotspot views.',
        'Wrote Python streaming-JSON tooling to parse and analyse large wafer-level test data files, cutting extraction time from over 4 minutes to about 45 seconds.',
        'Investigated yield and parametric anomalies with product, test, and substrate engineers, tracing an edge-of-wafer failure signature to its root cause.',
      ],
      tags: [
        'Semiconductor Engineering',
        'Yield Analysis',
        'Python',
        'Snowflake SQL',
        'Dataiku DSS',
        'Power BI',
      ],
    },
    {
      period: 'Jan — May 2025',
      periodLabel: 'January to May 2025',
      role: 'Product Development Engineer Intern',
      company: 'AMD',
      meta: 'Internship · Singapore',
      bullets: [
        'Developed a predictive modelling system to identify and analyse wafer lots on hold, achieving >98% accuracy with zero false positives.',
        'Built the dataset pipeline from the ground up by extracting Jira tickets via Postman API and tuning a scikit-learn XGBoost model to stakeholder requirements.',
      ],
      tags: [
        'Applied ML',
        'XGBoost',
        'Scikit-Learn',
        'Postman API',
        'Product Engineering',
      ],
    },
    {
      period: 'May — Jul 2024',
      periodLabel: 'May to July 2024',
      role: 'Frontend Software Engineer Intern',
      company: 'iStaging',
      meta: 'Internship · Taipei, Taiwan',
      bullets: [
        'Developed and maintained frontend web applications and migrated codebases from Vue 2.0 to Vue 3.0.',
        'Created an AI chatbot prototype for Yung Ching Realty integrating AWS Bedrock, Amazon Transcribe, and Amazon Polly.',
      ],
      tags: [
        'Vue 3',
        'JavaScript',
        'AWS Bedrock',
        'AWS Transcribe & Polly',
        'Frontend Engineering',
      ],
    },
  ] satisfies ExperienceItem[],
  educationItems: [
    {
      period: 'Aug 2022 — Jul 2026',
      periodLabel: 'August 2022 to July 2026',
      program: 'BSc in Mathematical and Computer Sciences (Double Major)',
      institution: 'Nanyang Technological University',
      meta: 'Singapore',
      highlight:
        "First Class Honours (CGPA 4.83) · CCDS Dean's List AY23/24",
      summary:
        'A Double Major programme combining a strong mathematical foundation with in-depth knowledge of computer science.',
      activities: [
        'Visual Arts Society — Financial Controller (AY23/24, AY25/26), managing club cash flow, budget, and IRAS compliance.',
        'Visual Arts Society — Project Manager (AY22/23), organised flagship Arts Fiesta with 500+ participants across 2 days.',
      ],
      link: {
        label: 'Daybreak — Final Year Project',
        href: '/projects/daybreak',
      },
      tags: [
        'Mathematics',
        'Computer Science',
      ],
    },
    {
      period: 'Sep — Dec 2024',
      periodLabel: 'September to December 2024',
      program: 'Semester Exchange, School of Informatics',
      institution: 'The University of Edinburgh',
      meta: 'Edinburgh, United Kingdom',
      summary:
        "Completed an overseas semester exchange at the University of Edinburgh's School of Informatics.",
      activities: ['Eclipse Esports Society'],
      tags: [
        'Machine Learning',
        'Theoretical Computer Science',
        'Computer Security',
        'Operations Research',
      ],
    },
  ] satisfies EducationItem[],
  contactLinks: [
    {
      label: 'GitHub',
      handle: 'github.com/saffronrust',
      href: 'https://github.com/saffronrust',
      description: 'My GitHub profile, where I share my personal projects.',
      external: true,
    },
    {
      label: 'LinkedIn',
      handle: 'linkedin.com/in/saffronrust',
      href: 'https://www.linkedin.com/in/saffronrust/',
      description: 'My LinkedIn profile, where I showcase my professional experience.',
      external: true,
    },
  ] satisfies ContactLink[],
};
