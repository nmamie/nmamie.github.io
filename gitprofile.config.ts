// gitprofile.config.ts

const CONFIG = {
  github: {
    username: 'nmamie', // Your GitHub org/user name. (This is the only required config)
  },
  /**
   * If you are deploying to https://<USERNAME>.github.io/, for example your repository is at https://github.com/arifszn/arifszn.github.io, set base to '/'.
   * If you are deploying to https://<USERNAME>.github.io/<REPO_NAME>/,
   * for example your repository is at https://github.com/arifszn/portfolio, then set base to '/portfolio/'.
   */
  base: '/',
  projects: {
    github: {
      display: false, // Display GitHub projects?
      header: 'Github Projects',
      mode: 'automatic', // Mode can be: 'automatic' or 'manual'
      automatic: {
        sortBy: 'stars', // Sort projects by 'stars' or 'updated'
        limit: 6, // How many projects to display.
        exclude: {
          forks: true, // Forked projects will not be displayed if set to true.
          projects: [], // These projects will not be displayed. example: ['arifszn/my-project1', 'arifszn/my-project2']
        },
      },
      manual: {
        // Properties for manually specifying projects
        projects: ['nmamie/HiveLLM', 'nmamie/RLatari'], // List of repository names to display. example: ['arifszn/my-project1', 'arifszn/my-project2']
      },
    },
    external: {
      header: 'Research Platforms & Systems',
      // To hide the `External Projects` section, keep it empty.
      projects: [
        {
          title: 'Informfully — Empirical Study Platform',
          link: 'http://informfully.ch/',
          description:
            'An end-to-end research platform for conducting empirical field studies. Informfully comprises native mobile applications for iOS and Android delivering personalized text, audio, and video content with behavioral logging and in-app surveys to facilitate rigorous research on recommender systems.',
          imageUrl: '/informfully.webp',
          platforms: ['iOS App', 'Android App', 'Web Dashboard'],
          tags: [
            'Empirical Field Studies',
            'News Recommenders',
            'Behavioral Logging',
            'In-App Surveys',
          ],
        },
        {
          title: 'Edit the Profile — Interactive Paper',
          link: '/research/user-profiles/',
          description:
            'Rewrite what a recommender believes about you and see whether it listens. An interactive companion to our BlackboxNLP 2026 paper: the model’s picture of the reader moves, but the ranking hardly does.',
          clip: 'user-profiles',
          platforms: ['Interactive Page', 'BlackboxNLP 2026'],
          tags: [
            'Recommender Systems',
            'User Profiles',
            'Interpretability',
            'Activation Steering',
          ],
        },
        {
          title: 'Voting Booklet Bias Monitor',
          link: 'https://github.com/ZurichNLP/voting-booklet-bias',
          description:
            'Multilingual stance detection system analyzing official federal voting booklets across German, French, and Italian with fine-tuned M-BERT models to empirically monitor neutrality in Swiss direct democracy. Awarded the SwissText 2023 Best Poster Award 🏆.',
          imageUrl: '/img/dist_all.png',
          platforms: ['NLP Pipeline', 'M-BERT', 'SwissText Best Poster 🏆'],
          tags: [
            'Stance Detection',
            'Direct Democracy',
            'Multilingual NLP',
            'Bias Monitoring',
          ],
        },
        {
          title: 'The Society of HiveMind (HiveLLM)',
          link: 'https://github.com/nmamie/HiveLLM',
          description:
            'An evolutionary multi-agent optimization framework orchestrating swarms of diverse foundation models (LLMs) to unlock collective reasoning and emergent intelligence, presented at the 16th International Conference on Swarm Intelligence (ICSI 2025).',
          imageUrl: '/img/HiveMind.webp',
          platforms: ['Multi-Agent Swarms', 'Python Package', 'ICSI 2025'],
          tags: [
            'Swarm Intelligence',
            'Multi-Agent LLMs',
            'Evolutionary Optimization',
            'Collective AI',
          ],
        },
        {
          title: 'Deep Reinforcement Learning (RLatari)',
          link: 'https://github.com/nmamie/RLatari',
          videoUrl: '/vid/rl-video-episode-0.mp4',
          description:
            'High-performance reinforcement learning implementations experimenting with deep Q-networks, policy optimization, and representation learning across classic Atari 2600 benchmark environments.',
          platforms: ['PyTorch', 'Arcade Gym', 'Discrete Control'],
          tags: [
            'Reinforcement Learning',
            'Deep Q-Networks',
            'Policy Gradients',
            'Atari Gym',
          ],
        },
      ],
    },
  },
  seo: {
    title: 'Noah Mamié · Generative AI & News Recommendation, UZH',
    description:
      'Noah Mamié (Mamie) is a PhD researcher and UZH.ai Fellow at the University of Zurich working on generative AI for personalized news recommendation, between computer science, communication and social science.',
    imageURL: 'https://xn--mami-epa.ch/logo512.png?v=2',
  },
  social: {
    linkedin: 'noah-mamie',
    x: '',
    mastodon: '',
    researchGate: '',
    facebook: '',
    instagram: '',
    reddit: '',
    threads: '',
    youtube: '', // example: 'pewdiepie'
    udemy: '',
    dribbble: '',
    behance: '',
    medium: 'nmamie',
    dev: '',
    stackoverflow: '', // example: '1/jeff-atwood'
    discord: '',
    telegram: '',
    scholar: 'https://scholar.google.com/citations?user=JhXjm_sAAAAJ&hl=de',
    scholarName: 'Noah Mamié',
    phone: '',
    email: 'noah@mamié.ch',
    bluesky: 'nmamie.bsky.social',
    substack: 'noahmamie',
    lesswrong: 'nmamie',
  },
  resume: {
    fileUrl: 'CV_Noah.pdf', // Empty fileUrl will hide the `Download Resume` button.
  },
  researchInterests: [
    'News Recommender Systems',
    'Generative AI',
    'Computational Social Science',
    'Communication Science',
    'NLP',
    'Collective Intelligence',
  ],
  enableSwarmDemo: true,
  skills: [
    'Python',
    'PyTorch',
    'C/C++',
    'Java',
    'JavaScript',
    'React.js',
    'Node.js',
    'Next.js',
    'MySQL',
    'PostgreSQL',
    'Git',
    'Docker',
    'CSS',
  ],
  experiences: [
    {
      company: 'University of Zurich',
      position: 'Doctoral Researcher & UZH.ai Fellow (DSI Excellence Program)',
      from: 'September 2025',
      to: 'Present',
      companyLink: 'https://www.ifi.uzh.ch',
    },
    {
      company: 'Detecon Switzerland',
      position: 'Generative AI Intern',
      from: 'April 2025',
      to: 'August 2025',
      companyLink: 'https://www.detecon.com',
    },
    {
      company: 'ETH Zurich (Chair of Applied Economics)',
      position: 'Research Assistant',
      from: '2023',
      to: '2025',
      companyLink: 'https://mtec.ethz.ch',
    },
    {
      company: 'Storskogen Switzerland AG',
      position: 'Private Equity Intelligence DACH',
      from: '2021',
      to: '2022',
    },
    {
      company: 'Artum AG (Storskogen CH)',
      position: 'Private Equity Intern',
      from: '2021',
      to: '2021',
    },
    {
      company: 'Ernst & Young',
      position: 'Assurance Industrial Services Intern',
      from: '2020',
      to: '2020',
    },
    {
      company: 'Dr. Wolff Singapore Pte. Ltd.',
      position: 'Student Consultant',
      from: '2019',
      to: '2019',
    },
    {
      company: 'SpanSet Spain',
      position: 'Accounting, Marketing & Sales Intern',
      from: '2016',
      to: '2016',
    },
  ],
  certifications: [
    {
      name: 'Bloomberg Market Concepts',
      body: 'Bloomberg (Credential ID 160629711743)',
      year: 'Jan 2021',
    },
    {
      name: 'Harvard CS50',
      body: 'CS50x: Introduction to the Intellectual Enterprises of Computer Science and the Art of Programming',
      year: 'Dec 2020',
      link: 'https://certificates.cs50.io/d585320d-bb6f-48e6-86f6-93ac9602c8d2.pdf?size=letter',
    },
  ],
  educations: [
    {
      institution: 'University of Zurich',
      degree: 'PhD in Artificial Intelligence',
      from: '2025',
      to: 'Present',
    },
    {
      institution: 'University of Zurich',
      degree: 'MSc in Artificial Intelligence',
      from: '2022',
      to: '2024',
    },
    {
      institution: 'University of St. Gallen',
      degree: 'BA in Business Administration',
      from: '2017',
      to: '2021',
    },
  ],
  teaching: [
    {
      course: 'Informatics and the Economy (Informatik und Wirtschaft)',
      role: 'Head TA & Co-Organizer (Prof. Bernstein)',
      institution: 'University of Zurich',
      year: '2026 - Present',
      link: 'https://studentservices.uzh.ch/uzh/anonym/vvz/?sap-language=DE&sap-ui-language=DE#/details/2026/003/SM/51110635',
    },
    {
      course: 'Essentials of Text and Speech Processing',
      role: 'Teaching Assistant (Dr. Mathias Müller)',
      institution: 'University of Zurich (Computational Linguistics)',
      year: '2023',
    },
    {
      course: 'Operations Management (Excel, Operations)',
      role: 'Teaching Assistant (Prof. Dr. Wortmann)',
      institution: 'University of St. Gallen (ITEM-HSG)',
      year: '2020',
    },
    {
      course: 'Programming (Python, R, HTML/CSS/JS)',
      role: 'Teaching Assistant (Dr. Silic)',
      institution: 'University of St. Gallen (IWI-HSG)',
      year: '2019',
    },
  ],
  publications: [
    {
      title:
        'Reproducing Transparent and Scrutable Recommendations: Exploring Open-Weight Models via Natural-Language User Profiles',
      conferenceName: 'The 9th BlackboxNLP Workshop at EMNLP 2026',
      journalName: '',
      authors: 'Noah Mamié and Laurin van den Bergh',
      link: 'https://aclanthology.org/2026.blackboxnlp-1.74/',
      googleScholarLink:
        'https://scholar.google.com/citations?view_op=view_citation&hl=de&user=JhXjm_sAAAAJ&citation_for_view=JhXjm_sAAAAJ:Tyk-4Ss8FVUC',
      citations: 0,
      selected: true,
      tldr: 'Natural-language user profiles make a recommender readable, but not yet steerable: editing a profile shifts all predicted ratings by about the same amount and barely changes the ranking, which we trace to the rating-based training objective.',
      codeUrl: 'https://github.com/nmamie/transparent_user_profiles',
      demoUrl: '/research/user-profiles/',
      topics: ['Recommender Systems', 'Interpretability'],
      description:
        "In this reproducibility study, we investigate the transparency and scrutability of recommender systems enhanced by incorporating generated natural-language user profiles that represent user preferences. The original paper explores the synthesis of user profiles from raw user-generated review text across domains such as movies and accommodations (Amazon Movies & TV, TripAdvisor). Crucially, these natural-language user profiles enable direct user interaction and intervention, allowing users to customize recommendations by correcting misattributed preferences or addressing cold-start settings. We successfully reproduce the core findings of the original study. Additionally, we extend the evaluation by conducting systematic context ablation experiments, multi-seed stability across five distinct random seeds to establish statistical reliability, and a mechanistic interpretability analysis using the nnsight framework to probe internal model representations under counterfactual profile perturbations. Our findings verify the original paper's claim that User Profile Recommendation (UPR) achieves competitive performance under its test-set reranking protocol and makes recommendations more transparent. Perturbing the natural-language profiles does change predictions, but it shifts predicted ratings uniformly across genres with no detectable genre-selective effect, leaving rankings unchanged even under direct activation steering. We trace this back to the rating-regression objective rather than the profile interface, with ranking-objective models clearly exceeding in this task.",
      year: '2026',
      imageUrl: '/img/fig_user_profile_perturbation.svg',
      bibtex: `@inproceedings{mamie2026reproducing,
  author = {Mami{\\'e}, Noah and van den Bergh, Laurin},
  title = {Reproducing Transparent and Scrutable Recommendations: Exploring Open-Weight Models via Natural-Language User Profiles},
  booktitle = {Proceedings of the 9th BlackboxNLP Workshop: Analyzing and Interpreting Neural Networks for NLP},
  year = {2026},
  pages = {1273--1284},
  publisher = {Association for Computational Linguistics},
  url = {https://aclanthology.org/2026.blackboxnlp-1.74/},
  doi = {10.18653/2026.blackboxnlp-1.74}
}`,
      laymanSummary:
        'Some recommender systems describe what you like in plain sentences ("enjoys slow-burn sci-fi") so you can read and correct them. We re-ran a prior study with open models and confirmed these profiles work and make recommendations easier to understand. But when we edited the profiles, the model mostly raised or lowered all ratings at once instead of favoring the genres we changed, which we trace back to how the model was trained.',
    },
    {
      title:
        'The Society of HiveMind: Multi-Agent Optimization of Foundation Model Swarms to Unlock the Potential of Collective Intelligence',
      conferenceName:
        'The Sixteenth International Conference on Swarm Intelligence 2025',
      journalName: '',
      authors: 'Noah Mamié and Susie Xi Rao',
      link: 'https://link.springer.com/chapter/10.1007/978-981-95-0982-9_20',
      googleScholarLink:
        'https://scholar.google.com/citations?view_op=view_citation&hl=de&user=JhXjm_sAAAAJ&citation_for_view=JhXjm_sAAAAJ:qjMakFHDy7sC',
      citations: 11,
      selected: true,
      tldr: 'Foundation model swarms mimicking biological flocking behaviors significantly outperform individual LLMs in complex logical reasoning.',
      topics: ['Swarm Intelligence', 'Multi-Agent Systems'],
      codeUrl: 'https://github.com/nmamie/HiveLLM',
      description:
        'Multi-agent systems address issues of accessibility and scalability of artificial intelligence (AI) foundation models, which are often represented by large language models. We develop a framework - the “Society of HiveMind” (SOHM) - that orchestrates the interaction between multiple AI foundation models, imitating the observed behavior of animal swarms in nature by following modern evolutionary theories. On the one hand, we find that the SOHM provides a negligible benefit on tasks that mainly require real-world knowledge. On the one hand, we remark a significant improvement on tasks that require intensive logical reasoning, indicating that multi-agent systems are capable of increasing the reasoning capabilities of the collective compared to the individual agents. Our findings demonstrate the potential of combining a multitude of diverse AI foundation models to form an artificial swarm intelligence capable of self-improvement through interactions with a given environment.',
      year: '2025',
      imageUrl: '/img/HiveMind.webp',
      bibtex: `@inproceedings{10.1007/978-981-95-0982-9_20,
  author = {Mami{\\'e}, Noah and Rao, Susie Xi},
  editor = {Tan, Ying and Shi, Yuhui},
  title = {The Society of HiveMind: Multi-Agent Optimization of Foundation Model Swarms to Unlock the Potential of Collective Intelligence},
  booktitle = {Advances in Swarm Intelligence},
  year = {2025},
  publisher = {Springer Nature Singapore},
  address = {Singapore},
  pages = {243--254},
  isbn = {978-981-95-0982-9}
}`,
      laymanSummary:
        'We designed "Society of HiveMind," a system that links multiple AI models together like a swarm of bees or a flock of birds. We discovered that by working together and exchanging feedback, the team of AIs could solve complex logical reasoning problems much better than any single AI could alone.',
      authorLinks: {
        'Susie Xi Rao': 'https://susierao.github.io/',
      },
    },
    {
      title:
        'Voting Booklet Bias: Stance Detection in Swiss Federal Communication',
      conferenceName: 'SwissText Analytics Conference 2023',
      journalName: '',
      authors: 'Eric Egli, Noah Mamié, Mathias Müller and Eyal Liron Dolev',
      link: 'https://arxiv.org/pdf/2306.08999',
      googleScholarLink:
        'https://scholar.google.com/citations?view_op=view_citation&hl=de&user=JhXjm_sAAAAJ&citation_for_view=JhXjm_sAAAAJ:u5HHmVD_uO8C',
      citations: 3,
      selected: true,
      tldr: 'Automated stance detection across Swiss official voting booklets reveals subtle linguistic slant across German, French, and Italian.',
      topics: ['NLP & Bias Detection', 'Political AI'],
      codeUrl: 'https://github.com/ZurichNLP/voting-booklet-bias',
      description:
        'In this study, we use recent stance detection methods to study the stance (for, against or neutral) of statements in official information booklets for voters. Our main goal is to answer the fundamental question: are topics to be voted on presented in a neutral way? To this end, we first train and compare several models for stance detection on a large dataset about Swiss politics. We find that fine-tuning an M-BERT model leads to the best accuracy. We then use our best model to analyze the stance of utterances extracted from the Swiss federal voting booklet concerning the Swiss popular votes of September 2022, which is the main goal of this project. We evaluated the models in both a multilingual as well as a monolingual context for German, French, and Italian. Our analysis shows that some issues are heavily favored while others are more balanced, and that the results are largely consistent across languages. Our findings have implications for the editorial process of future voting booklets and the design of better automated systems for analyzing political discourse. The data and code accompanying this paper are available at https://github.com/ZurichNLP/voting-booklet-bias.',
      year: '2023',
      imageUrl: '/img/dist_all.png',
      bibtex: `@inproceedings{egli2023voting,
  title={{Voting Booklet Bias: Stance Detection in Swiss Federal Communication}},
  author={Egli, Eric and Mami{\\'e}, Noah and Dolev, Eyal Liron and M{\\"u}ller, Mathias},
  booktitle={Proceedings of the 8th edition of the Swiss Text Analytics Conference},
  pages={},
  note={received best poster award},
  year={2023},
  organization={ACL Anthology},
  url={https://arxiv.org/pdf/2306.08999}
}`,
      laymanSummary:
        'We used AI models to analyze official Swiss voting information booklets. Our model automatically classified statements as being "for", "against", or "neutral" towards a vote. We discovered that some topics were presented with a clear bias, showing that automated tools can help monitor neutrality in political discourse.',
      authorLinks: {
        'Eric Egli': 'https://github.com/ericegli',
        'Mathias Müller': 'https://www.cl.uzh.ch/en/people/team/mueller.html',
        'Eyal Liron Dolev': 'https://github.com/eyaldolev',
      },
      journalAward: 'Best Poster Award 🏆',
    },
  ],
  news: [
    {
      title:
        'New paper at BlackboxNLP @ EMNLP 2026 🎉: Reproducing Transparent and Scrutable Recommendations',
      date: 'September 2026',
      link: 'https://aclanthology.org/2026.blackboxnlp-1.74/',
      description:
        'Our reproducibility study on natural-language user profiles for transparent and scrutable recommendations, with a mechanistic interpretability analysis of open-weight models, appears in the Proceedings of the 9th BlackboxNLP Workshop at EMNLP 2026.',
    },
    {
      title:
        'Awarded UZH.ai Fellowship & Accepted into DSI Excellence Program 🎉',
      date: 'September 2026',
      link: 'https://www.ai.uzh.ch/en/research/UZH.ai-Fellowship-Program-2026.html',
      description:
        'Honored to receive the prestigious UZH.ai Fellowship and be admitted into the Digital Society Initiative (DSI) Excellence Program at the University of Zurich starting September 1, 2026. Looking forward to deep interdisciplinary collaboration on AI and digital transformation!',
    },
    {
      title:
        'Invited guest lecture on personalized recommender systems and the Informfully ecosystem in the "Recommender Systems" course at HSLU, Lucerne',
      date: 'August 2026',
      link: 'https://www.hslu.ch/en/lucerne-school-of-business/degree-programmes/master/applied-information-and-data-science/',
      description:
        'I was invited to give a guest lecture on personalized recommender systems and the Informfully ecosystem in the "Recommender Systems" master\'s level course at the Lucerne University of Applied Sciences and Arts (HSLU).',
    },
    {
      title:
        'Invited system demonstration of Informfully at the Recommenders in News Media NAMS 2026 Side event',
      date: 'May 2026',
      link: 'https://sites.google.com/view/recommenders-in-news-media/recommenders-in-news-media',
      description:
        'We were invited to present our research platform Informfully at the Recommenders in News Media NAMS 2026 Side event, where I demonstrated the brand new interface and features of the platform and interacted with the community.',
    },
    {
      title: 'New paper published 🎉: The Society of HiveMind',
      date: 'October 2025',
      link: 'https://nmamie.medium.com/beyond-scaling-unlocking-collective-swarm-intelligence-with-the-society-of-hivemind-9683b75163fd',
      description:
        'We presented our work at the 16th International Conference on Swarm Intelligence (ICSI 2025) in Yokohama, Japan, and are excited to share our findings with the community.',
    },
    {
      title: 'Starting PhD at University of Zurich!',
      date: 'September 2025',
      link: 'https://www.ifi.uzh.ch/en/ddis/people/nmamie.html',
      description:
        'I am excited to start my PhD journey at the University of Zurich, focusing on the potential of GenAI in the Context of Personalized Recommender Systems.',
    },
    {
      title: 'New paper on arXiv: The Society of HiveMind',
      date: 'March 2025',
      link: 'https://arxiv.org/abs/2503.05473',
      description:
        'Our latest research on foundation model swarms is now available on arXiv.',
    },
  ],
  talks: [
    {
      title: 'Personalized Recommender Systems & The Informfully Ecosystem',
      date: 'HSLU Lucerne — August 2026',
      link: 'https://www.hslu.ch/en/lucerne-school-of-business/degree-programmes/master/applied-information-and-data-science/',
      description:
        'Invited guest lecture in the "Recommender Systems" Master of Science course at Lucerne University of Applied Sciences and Arts (HSLU), covering personalized news delivery, behavioral logging, and empirical study design using Informfully.',
    },
    {
      title:
        'Informfully System Demonstration at Recommenders in News Media (NAMS 2026)',
      date: 'Zurich — May 2026',
      link: 'https://sites.google.com/view/recommenders-in-news-media/recommenders-in-news-media',
      description:
        'Demonstrated the Informfully mobile app and web orchestration dashboard at the NAMS 2026 workshop, detailing how empirical researchers run real-time personalized news studies with in-app behavioral tracking.',
    },
    {
      title:
        'The Society of HiveMind: Multi-Agent Optimization of Foundation Model Swarms',
      date: 'ICSI 2025 • Yokohama, Japan — October 2025',
      link: 'https://link.springer.com/chapter/10.1007/978-981-95-0982-9_20',
      description:
        'Oral conference presentation at the 16th International Conference on Swarm Intelligence (ICSI 2025), exploring how multi-agent foundation model swarms exhibit emergent collective reasoning and self-improvement.',
    },
  ],
  // Display articles from your medium or dev account. (Optional)
  blog: {
    source: 'medium', // medium | dev
    username: 'nmamie', // to hide blog section, keep it empty
    limit: 4, // How many articles to display. Max is 10.
  },
  // Comments on native blog posts (src/posts/*.md).
  // Guest comments + reactions (no account needed): create a free project at
  // https://supabase.com, run supabase/comments.sql in its SQL editor, then paste
  // the Project URL and the public anon key below. While those are empty, the
  // site falls back to giscus (GitHub Discussions) using the ids further down.
  comments: {
    supabaseUrl: 'https://ybfyvhjaiieuhjpqfuvr.supabase.co',
    supabaseAnonKey: 'sb_publishable_KHp5yR29a4fHHhTJvEJ8Yg_8Pa7Qbdv',
    repo: 'nmamie/nmamie.github.io',
    repoId: 'R_kgDOP1pRuA',
    category: 'Announcements',
    categoryId: 'DIC_kwDOP1pRuM4DKdMb',
  },
  googleAnalytics: {
    id: '', // GA3 tracking id/GA4 tag id UA-XXXXXXXXX-X | G-XXXXXXXXXX
  },
  // Track visitor interaction and behavior. https://www.hotjar.com
  hotjar: { id: '', snippetVersion: 6 },
  themeConfig: {
    defaultTheme: 'scholar-light',

    // Hides the switch in the navbar
    // Useful if you want to support a single color mode
    disableSwitch: false,

    // Should use the prefers-color-scheme media-query,
    // using user system preferences, instead of the hardcoded defaultTheme
    respectPrefersColorScheme: true,

    // Display the ring in Profile picture
    displayAvatarRing: true,

    // Available themes. To remove any theme, exclude from here.
    themes: ['scholar-light', 'scholar-dark'],
  },

  // Optional Footer. Supports plain text or HTML.
  footer: `Made with ❤️ in Switzerland. © Copyright 2026 Noah Mamié.`,

  enablePWA: true,
};

export default CONFIG;
