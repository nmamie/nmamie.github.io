import { buildPosts } from './post-meta';

export type {
  LocalPost,
  PostHeading,
  PostProvenance,
  PostSection,
} from './post-meta';
export { postPath } from './post-meta';

/** Native blog posts: see post-meta.ts for the file format. */
const files = import.meta.glob('../posts/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

/** Personal posts (src/posts/personal/*.md), served at /personal/<slug>/. */
const personalFiles = import.meta.glob('../posts/personal/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export const localPosts = buildPosts(files);
export const personalPosts = buildPosts(personalFiles, 'personal');

export const findLocalPost = (slug: string) =>
  localPosts.find((p) => p.slug === slug);

export const findPersonalPost = (slug: string) =>
  personalPosts.find((p) => p.slug === slug);
