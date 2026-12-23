export interface SanitizedGithub {
  username: string;
}

export interface SanitizedGitHubProjects {
  display: boolean;
  header: string;
  mode: string;
  automatic: {
    sortBy: string;
    limit: number;
    exclude: {
      forks: boolean;
      projects: Array<string>;
    };
  };
  manual: {
    projects: Array<string>;
  };
}

export interface SanitizedExternalProject {
  title: string;
  description?: string;
  imageUrl?: string;
  videoUrl?: string;
  clip?: string;
  link: string;
  tags?: string[];
  platforms?: string[];
}

export interface SanitizedExternalProjects {
  header: string;
  projects: SanitizedExternalProject[];
}

export interface SanitizedProjects {
  github: SanitizedGitHubProjects;
  external: SanitizedExternalProjects;
}

export interface SanitizedSEO {
  title?: string;
  description?: string;
  imageURL?: string;
}

export interface SanitizedSocial {
  linkedin?: string;
  x?: string;
  mastodon?: string;
  researchGate?: string;
  facebook?: string;
  instagram?: string;
  reddit?: string;
  threads?: string;
  youtube?: string;
  udemy?: string;
  dribbble?: string;
  behance?: string;
  medium?: string;
  dev?: string;
  stackoverflow?: string;
  scholar?: string;
  scholarName?: string;
  telegram?: string;
  phone?: string;
  email?: string;
  discord?: string;
  bluesky?: string;
  substack?: string;
  lesswrong?: string;
}

export interface SanitizedResume {
  fileUrl?: string;
}

export interface SanitizedExperience {
  company?: string;
  position?: string;
  from: string;
  to: string;
  companyLink?: string;
}

export interface SanitizedCertification {
  body?: string;
  name?: string;
  year?: string;
  link?: string;
}

export interface SanitizedEducation {
  institution?: string;
  degree?: string;
  from: string;
  to: string;
}

export interface SanitizedPublication {
  title: string;
  conferenceName?: string;
  journalName?: string;
  authors?: string;
  link?: string;
  description?: string;
  year?: string;
  imageUrl?: string;
  bibtex?: string;
  laymanSummary?: string;
  tldr?: string;
  topics?: string[];
  codeUrl?: string;
  /** interactive page on this site, e.g. /research/user-profiles/ */
  demoUrl?: string;
  slidesUrl?: string;
  authorLinks?: { [name: string]: string };
  journalStatus?: string;
  journalAward?: string;
  googleScholarLink?: string;
  selected?: boolean;
  citations?: number;
}

export interface SanitizedTalk {
  title: string;
  date: string;
  link?: string;
  description?: string;
}

export interface SanitizedTeaching {
  course: string;
  role: string;
  institution: string;
  year: string;
  link?: string;
}

export interface SanitizedNews {
  title: string;
  date: string;
  link?: string;
  description?: string;
}

export interface SanitizedGoogleAnalytics {
  id?: string;
}

export interface SanitizedHotjar {
  id?: string;
  snippetVersion: number;
}

export interface SanitizedComments {
  display: boolean;
  repo: string;
  repoId: string;
  category: string;
  categoryId: string;
  /** 'native' = guest comments via Supabase, 'giscus' = GitHub Discussions */
  provider: 'native' | 'giscus';
  supabaseUrl: string;
  supabaseAnonKey: string;
}

export interface SanitizedBlog {
  display: boolean;
  source: string;
  username: string;
  limit: number;
}

export interface SanitizedThemeConfig {
  defaultTheme: string;
  disableSwitch: boolean;
  respectPrefersColorScheme: boolean;
  displayAvatarRing: boolean;
  themes: Array<string>;
}

export interface SanitizedConfig {
  github: SanitizedGithub;
  projects: SanitizedProjects;
  seo: SanitizedSEO;
  social: SanitizedSocial;
  resume: SanitizedResume;
  skills: Array<string>;
  experiences: Array<SanitizedExperience>;
  educations: Array<SanitizedEducation>;
  certifications: Array<SanitizedCertification>;
  publications: Array<SanitizedPublication>;
  news: Array<SanitizedNews>;
  teaching?: Array<SanitizedTeaching>;
  researchInterests?: Array<string>;
  enableSwarmDemo?: boolean;
  googleAnalytics: SanitizedGoogleAnalytics;
  hotjar: SanitizedHotjar;
  blog: SanitizedBlog;
  comments: SanitizedComments;
  themeConfig: SanitizedThemeConfig;
  footer?: string;
  enablePWA: boolean;
  talks?: Array<SanitizedTalk>;
}
