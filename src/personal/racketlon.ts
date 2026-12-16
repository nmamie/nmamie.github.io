/**
 * The racketlon section of /personal/.
 *
 * `me` is about me; every empty field is simply not shown.
 * `sports`, `rules` and `federation` explain the game to visitors.
 * Sources: racketlon.ch (Swiss Racketlon Federation): rules, history, honour roll,
 * Swiss Championships, Interclub and national team pages.
 */

export interface RacketlonFact {
  label: string;
  value: string;
  /** optional link, e.g. to a ranking or results page */
  href?: string;
}

export interface RacketlonHighlight {
  /** e.g. '2026' or 'Mar 2026' */
  date: string;
  title: string;
  href?: string;
}

export interface RacketlonPhoto {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

const SRF = 'https://racketlon.ch/en';

export const racketlon = {
  me: {
    /** a short paragraph about me and the sport */
    story:
      'I play for RC Zürichsee and for the Swiss national team, and I won the Swiss Championships in 2023. My younger brother Léon plays too, which makes for some memorable family matches: in the 2025 Swiss final we met each other, and he won. Off court, I sit on the board of the Swiss Racketlon Federation, where I look after the website.',
    /** key facts shown as a small table */
    facts: [
      { label: 'Club', value: 'RC Zürichsee' },
      {
        label: 'National team',
        value: 'Switzerland, Elite (Team World Championships 2022–2024)',
        href: `${SRF}/national_team`,
      },
      {
        label: 'Federation',
        value: 'Board member, Swiss Racketlon Federation (website)',
        href: `${SRF}/board`,
      },
      {
        label: 'Swiss ranking',
        value: 'racketlon.ch',
        href: `${SRF}/ranking`,
      },
    ] as RacketlonFact[],
    /** results worth mentioning, newest first */
    highlights: [
      {
        date: '2026',
        title:
          'Interclub champions, National League A, with RC Zürichsee 1 (title defended)',
        href: `${SRF}/interclub/2026`,
      },
      {
        date: '2025',
        title:
          'Swiss Championships, Men: silver, after a final against my brother Léon',
        href: `${SRF}/sm/2025`,
      },
      {
        date: '2025',
        title:
          'Interclub champions, National League A, with RC Zürichsee 1 (the club’s first title)',
        href: `${SRF}/interclub/2025`,
      },
      {
        date: '2024',
        title:
          'Team World Championships, Rotterdam: World Cup with the Swiss Elite team',
        href: `${SRF}/national_team`,
      },
      {
        date: '2023',
        title: 'Swiss Champion, Men',
        href: `${SRF}/sm/2023`,
      },
      {
        date: '2023',
        title: 'Team World Championships, Rotterdam: Swiss Elite team',
        href: `${SRF}/national_team`,
      },
      {
        date: '2022',
        title:
          'Team World Championships, Vienna and Graz: Swiss Elite team, 7th',
        href: `${SRF}/national_team`,
      },
    ] as RacketlonHighlight[],
    portrait: {
      src: '/img/racketlon/portrait.webp',
      alt: 'Noah Mamié in the red Swiss Racketlon shirt, holding a table tennis bat',
      caption: 'In the Swiss Racketlon kit',
      width: 600,
      height: 600,
    } as RacketlonPhoto,
    team: {
      src: '/img/racketlon/team-2023.webp',
      alt: 'The Swiss Elite team at the 2023 Team World Championships in Rotterdam',
      caption:
        'Swiss Elite team, Team World Championships 2023 in Rotterdam. From left: Nicolas Champod, Nicolas Lenggenhager, Adeline Kilchenmann, Léon Mamié, Noah Mamié. Photo: Swiss Racketlon Federation.',
      width: 519,
      height: 389,
    } as RacketlonPhoto,
  },

  /** the four sports, in the order they are played: smallest racket to largest */
  sports: [
    {
      name: 'Table tennis',
      note: 'Fast hands, spin and touch, played first while everyone is fresh.',
    },
    {
      name: 'Badminton',
      note: 'Footwork and explosive movement; the shuttle rewards deception.',
    },
    {
      name: 'Squash',
      note: 'The fitness test: long rallies in a closed court.',
    },
    {
      name: 'Tennis',
      note: 'The finale, often played with the match already on the line.',
    },
  ],

  /** the racketlon-specific rules, from the Swiss Racketlon Federation */
  rules: [
    'Four sets to 21 points, one in each sport. At 20:20 the set goes on until someone leads by two.',
    'Every point counts, whoever serves, and the server always serves twice in a row.',
    'Only the total counts: whoever wins the most points over all four sets wins, even after losing three sets. The match stops as soon as the lead can no longer be caught.',
    'If the total is tied after the tennis, one deciding tennis point settles it: the gummiarm ("rubber arm"). A draw decides who serves, and there is no second serve.',
  ],

  /** the Swiss Racketlon Federation in a few dates */
  federation: [
    {
      year: '2007',
      text: 'Swiss Racketlon Federation founded; first Swiss Open',
    },
    { year: '2008', text: 'National tournament series starts' },
    {
      year: '2010',
      text: 'First Swiss Championships and Interclub championship',
    },
  ],

  links: [
    { label: 'Swiss Racketlon Federation', href: 'https://racketlon.ch/' },
    { label: 'Full rules', href: `${SRF}/rules` },
    {
      label: 'FIR, Federation of International Racketlon',
      href: 'https://www.racketlon.net/',
    },
  ],
};
