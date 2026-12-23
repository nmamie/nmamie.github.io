interface Github {
  /**
   * GitHub org/user name
   */
  username: string;
}

interface GitHubProjects {
  /**
   * Display GitHub projects?
   */
  display?: boolean;

  /**
   * Header
   */
  header?: string;

  /**
   * 'automatic' | 'manual'
   */
  mode?: string;

  /**
   * Config of automatic mode
   */
  automatic?: {
    /**
     * 'stars' | 'updated'
     */
    sortBy?: string;

    /**
     * How many projects to display
     */
    limit?: number;

    /**
     * Exclude projects option
     */
    exclude?: {
      /**
       * Forked projects will not be displayed if set to true
       */
      forks?: boolean;

      /**
       * These projects will not be displayed
       *
       * example: ['my-project1', 'my-project2']
       */
      projects?: Array<string>;
    };
  };

  /**
   * Config of manual mode
   */
  manual?: {
    /**
     * These projects will be displayed
     *
     * example: ['my-project1', 'my-project2']
     */
    projects?: Array<string>;
  };
}

interface ExternalProjects {
  /**
   * Header
   */
  header?: string;

  /**
   * Project list
   */
  projects?: {
    title: string;
    description?: string;
    imageUrl?: string;
    /** Short muted looping clip shown instead of the image (e.g. /vid/demo.mp4) */
    videoUrl?: string;
    /** Live animation shown instead of the image; names are in src/components/site/projects.tsx */
    clip?: string;
    link: string;
    tags?: string[];
    platforms?: string[];
  }[];
}

interface Projects {
  github?: GitHubProjects;

  external?: ExternalProjects;
}

interface SEO {
  /**
   * Meta title
   */
  title?: string;

  /**
   * Meta description
   */
  description?: string;

  /**
   * Meta image
   */
  imageURL?: string;
}

interface Social {
  /**
   * LinkedIn
   */
  linkedin?: string;

  /**
   * X (formerly Twitter)
   */
  x?: string;

  /**
   * Mastodon
   */
  mastodon?: string;

  /**
   * ResearchGate username
   */
  researchGate?: string;

  /**
   * Facebook
   */
  facebook?: string;

  /**
   * Instagram
   */
  instagram?: string;

  /**
   * Reddit
   */
  reddit?: string;

  /**
   * Threads
   */
  threads?: string;

  /**
   * YouTube
   */
  youtube?: string;

  /**
   * Udemy
   */
  udemy?: string;

  /**
   * Dribbble
   */
  dribbble?: string;

  /**
   * Behance
   */
  behance?: string;

  /**
   * Medium
   */
  medium?: string;

  /**
   * Dev
   */
  dev?: string;

  /**
   * Stack Overflow
   */
  stackoverflow?: string;

  /**
   * Google Scholar
   */
  scholar?: string;

  /**
   * Google Scholar Full Name
   */
  scholarName?: string;

  /**
   * Telegram
   */
  telegram?: string;

  /**
   * Phone
   */
  phone?: string;

  /**
   * Email
   */
  email?: string;

  /**
   * Discord
   */
  discord?: string;

  /**
   * Bluesky
   */
  bluesky?: string;

  /**
   * Substack
   */
  substack?: string;

  /**
   * LessWrong
   */
  lesswrong?: string;
}

interface Resume {
  /**
   * Resume file url
   */
  fileUrl?: string;
}

interface Experience {
  company?: string;
  position?: string;
  from: string;
  to: string;
  companyLink?: string;
}

interface Certification {
  body?: string;
  name?: string;
  year?: string;
  link?: string;
}

interface Education {
  institution?: string;
  degree?: string;
  from: string;
  to: string;
}

interface Publication {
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

interface News {
  title: string;
  date: string;
  link?: string;
  description?: string;
}

interface GoogleAnalytics {
  /**
   * GA3 tracking id/GA4 tag id UA-XXXXXXXXX-X | G-XXXXXXXXXX
   */
  id?: string;
}

interface Hotjar {
  /**
   * Hotjar id
   */
  id?: string;

  /**
   * Snippet Version
   */
  snippetVersion?: number;
}

interface Comments {
  /** GitHub repo hosting the discussions, e.g. 'nmamie/nmamie.github.io' */
  repo?: string;
  /** From https://giscus.app (data-repo-id) */
  repoId?: string;
  /** Discussion category name, e.g. 'Blog Comments' */
  category?: string;
  /** From https://giscus.app (data-category-id) */
  categoryId?: string;
  /**
   * Guest comments & reactions (no account needed), stored in a free Supabase
   * project. When both are set they replace giscus. See supabase/comments.sql.
   */
  supabaseUrl?: string;
  /** The project's public "anon" key (safe to publish; access is limited by RLS). */
  supabaseAnonKey?: string;
}

interface Blog {
  /**
   * medium | dev
   */
  source?: string;

  /**
   * Username
   */
  username?: string;

  /**
   * How many articles to display
   *
   * Max is 10
   */
  limit?: number;
}

interface ThemeConfig {
  /**
   * Default theme
   */
  defaultTheme?: string;

  /**
   * Hides the switch in the navbar
   */
  disableSwitch?: boolean;

  /**
   * Should use the prefers-color-scheme media-query
   */
  respectPrefersColorScheme?: boolean;

  /**
   * Hide the ring in Profile picture
   */
  displayAvatarRing?: boolean;

  /**
   * Available themes
   */
  themes?: Array<string>;
}

interface Config {
  /**
   * GitHub config
   */
  github: Github;

  /**
   * Vite's base url
   */
  base?: string;

  /**
   * Projects config
   */
  projects?: Projects;

  /**
   * SEO config
   */
  seo?: SEO;

  /**
   * Social links
   */
  social?: Social;

  /**
   * Skill list
   */
  skills?: Array<string>;

  /**
   * Experience list
   */
  experiences?: Array<Experience>;

  /**
   * Certifications list
   */
  certifications?: Array<Certification>;

  /**
   * Education list
   */
  educations?: Array<Education>;

  /**
   * Publication list
   */
  publications?: Array<Publication>;

  /**
   * News list
   */
  news?: Array<News>;

  /**
   * Teaching list
   */
  teaching?: Array<{
    course: string;
    role: string;
    institution: string;
    year: string;
    link?: string;
  }>;

  /**
   * Research interests list
   */
  researchInterests?: Array<string>;

  /**
   * Enable Swarm simulation visualizer
   */
  enableSwarmDemo?: boolean;

  /**
   * Resume
   */
  resume?: Resume;

  /**
   * Google Analytics config
   */
  googleAnalytics?: GoogleAnalytics;

  /**
   * Hotjar config
   */
  hotjar?: Hotjar;

  /**
   * Blog config
   */
  blog?: Blog;

  /** Comments on native blog posts: guest comments via Supabase, else giscus. */
  comments?: Comments;

  /**
   * Theme config
   */
  themeConfig?: ThemeConfig;

  /**
   * Custom footer
   */
  footer?: string;

  /**
   * Enable PWA
   */
  enablePWA?: boolean;

  /**
   * List of talks
   */
  talks?: Array<{
    title: string;
    date: string;
    link?: string;
    description?: string;
  }>;
}

declare const CONFIG: Config;
