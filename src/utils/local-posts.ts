import { buildPosts } from './post-meta';

export type { LocalPost, PostHeading, PostProvenance } from './post-meta';
export { postPath } from './post-meta';

/** Native blog posts: see post-meta.ts for the file format. */
const files = import.meta.glob('../posts/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export const localPosts = buildPosts(files);

export const findLocalPost = (slug: string) =>
  localPosts.find((p) => p.slug === slug);
