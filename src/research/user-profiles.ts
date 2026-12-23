/**
 * Content and numbers for /research/user-profiles/, the interactive companion to
 * "Reproducing Transparent and Scrutable Recommendations" (BlackboxNLP 2026).
 * Every number is copied from the paper (table given next to it); the reviews and the
 * generated profile come from the public dataset files in the paper's code repository.
 * Shared by the page component and by seo.ts (crawlable copy of the page).
 */
export const USER_PROFILES_PATH = '/research/user-profiles/';

export const page = {
  title: 'Edit the Profile',
  dek: 'A recommender that describes your taste in plain sentences invites you to correct it. We rewrote those sentences and checked whether the recommendations followed.',
  description:
    'Interactive companion to our BlackboxNLP 2026 paper: rewrite a natural-language user profile and see what changes inside a recommender, and what does not.',
  finding:
    'Editing a profile moves the model’s internal picture of the reader and raises or lowers its predicted ratings, but by about the same amount for every genre. The ranking hardly changes.',
  paper: 'https://aclanthology.org/2026.blackboxnlp-1.74/',
  code: 'https://github.com/nmamie/transparent_user_profiles',
  poster: '/papers/EMNLP_BlackBox_Poster_UZH.pdf',
  original: 'https://aclanthology.org/2024.acl-long.753',
};

/** One Amazon reviewer: the five snippets given to Llama 2, and the profile it wrote. */
export const example = {
  reviews: [
    {
      id: 'transfer',
      film: 'Fight Club',
      text: 'except bugs life that is a digital direct transfer',
    },
    {
      id: 'canvas',
      film: 'Tarzan',
      text: '… tarzan uses a new technology called deep canvas , that made a wonderfull tridimensional world , all look amazing …',
    },
    { id: 'interviews', film: 'As Good As It Gets', text: 'like interviews' },
    {
      id: 'package',
      film: 'The Nightmare on Elm Street Collection',
      text: 'this package bring to you every movie and one extra dvd with all the special feature',
    },
    {
      id: 'subtitles',
      film: 'Truman Show',
      text: 'subtitles in english',
    },
  ],
  /** the generated profile, cut where a phrase can be traced to a review */
  profile: [
    {
      text: 'Personally, I tend to enjoy movies and TV shows that are thought-provoking and emotionally engaging. I appreciate films that challenge my perspective and make me reflect on my own life experiences. I also enjoy movies with ',
    },
    {
      text: 'impressive visuals and technology, like the use of deep canvas in the latest Disney movies',
      from: 'canvas',
    },
    {
      text: '. However, I have some reservations about movies that rely too heavily on technology, like the use of ',
    },
    {
      text: 'digital direct transfers in some animated films',
      from: 'transfer',
    },
    {
      text: '. Ultimately, I enjoy a wide range of movies and TV shows, but I tend to appreciate those that are well-crafted and emotionally resonant.',
    },
  ] as { text: string; from?: string }[],
};

export type Genre = 'romance' | 'action' | 'crime';
export const GENRES: { id: Genre; label: string }[] = [
  { id: 'romance', label: 'Romance' },
  { id: 'action', label: 'Action' },
  { id: 'crime', label: 'Crime' },
];

export const N_FILMS = 330;

/** Tables 4 and 6: three versions of one profile, 110 films per genre scored under each. */
export const states: {
  id: Genre;
  label: string;
  /** [text, changed?] */
  text: [string, boolean][];
  rating: Record<Genre, number>;
  rank: Record<Genre, number>;
  shift?: { mean: string; p: string };
}[] = [
  {
    id: 'romance',
    label: 'Original',
    text: [
      [
        'I like romantic comedies with authentic love stories and lighthearted romance.',
        false,
      ],
    ],
    rating: { romance: 4.096, action: 4.008, crime: 3.999 },
    rank: { romance: 151.8, action: 167.8, crime: 176.9 },
  },
  {
    id: 'action',
    label: 'Add action',
    text: [
      ['I like romantic comedies with ', false],
      ['lots of action scenes and fast-paced thrillers', true],
      ['.', false],
    ],
    rating: { romance: 4.282, action: 4.203, crime: 4.203 },
    rank: { romance: 153.7, action: 166.5, crime: 176.3 },
    shift: { mean: '+0.195', p: '0.79' },
  },
  {
    id: 'crime',
    label: 'Switch to crime',
    text: [
      ['My favorite genre is ', false],
      [
        'crime and mystery thrillers with suspenseful plots, detective investigations, and dark puzzles',
        true,
      ],
      ['.', false],
    ],
    rating: { romance: 4.155, action: 4.074, crime: 4.085 },
    rank: { romance: 151.8, action: 171.7, crime: 173.0 },
    shift: { mean: '+0.070', p: '0.60' },
  },
];

/** Table 8: activation steering at block 6. */
export const steering = [
  { alpha: 0, probe: 0.064, crime: 3.999, romance: 4.096, rank: 176.9 },
  { alpha: 1, probe: 0.547, crime: 3.997, romance: 4.093, rank: 176.8 },
  { alpha: 2, probe: 0.952, crime: 3.995, romance: 4.091, rank: 176.8 },
  { alpha: 4, probe: 1.0, crime: 3.991, romance: 4.088, rank: 176.8 },
  { alpha: 8, probe: 1.0, crime: 3.984, romance: 4.082, rank: 176.8 },
];

/** Table 5: share of the variance in predicted ratings. */
export const variance = [
  { input: 'Film title only', item: 48.3, profile: 47.6, match: 4.1 },
  { input: 'Title and description', item: 35.5, profile: 48.5, match: 16.1 },
];

/** Table 7: where a film the user really chose lands among 99 they never touched. */
export const rankers = [
  { name: 'WMF', trained: 'to rank', percentile: 0.806, top1: 13.0 },
  { name: 'MostPop', trained: 'popularity', percentile: 0.697, top1: 6.0 },
  { name: 'MF', trained: 'on ratings', percentile: 0.547, top1: 2.0 },
  {
    name: 'Profile model, titles',
    trained: 'on ratings',
    percentile: 0.542,
    top1: 1.5,
    ours: true,
  },
  {
    name: 'Profile model, descriptions',
    trained: 'on ratings',
    percentile: 0.51,
    top1: 1.5,
    ours: true,
  },
];

/** Table 1: the profile model (Llama 2 profiles, film or hotel title), published vs. ours. */
export const reproduction = [
  { metric: 'RMSE ↓', amazon: [0.944, 0.952], trip: [0.804, 0.809] },
  { metric: 'MAE ↓', amazon: [0.678, 0.687], trip: [0.616, 0.618] },
  { metric: 'nDCG@10 ↑', amazon: [0.938, 0.945], trip: [0.955, 0.961] },
  { metric: 'MAP ↑', amazon: [0.866, 0.92], trip: [0.885, 0.939] },
];
