import type { Article } from '../interfaces/article';

/**
 * Native blog posts written as Markdown in `src/posts/*.md`.
 *
 * Each file starts with a frontmatter block:
 *
 *   ---
 *   title: My post
 *   date: 2026-11-05
 *   description: One-line teaser (optional, defaults to the first paragraph)
 *   thumbnail: /img/cover.png   (optional, file in /public)
 *   tags: [Swarm Intelligence, LLMs]   (optional)
 *   dateline: Budapest          (optional, newspaper-style dateline)
 *   draft: true                 (optional, hides the post)
 *   ---
 *
 * The filename (without .md) becomes the URL slug: /blog/<slug>/ (old /#blog/<slug> links still work).
 * Personal posts live in `src/posts/personal/*.md`, same format, and are served at /personal/<slug>/.
 *
 * Footnotes use `[^id]` in the text and `[^id]: note` on a line of its own; they render as
 * sidenotes in the margin (inline, tap to open, on narrow screens).
 *
 * Provenance: keep your own draft next to the post as `<slug>.original.md`. The post then offers
 * "As published / Edits / My draft" views: which phrases of the published text come from your
 * draft, and which words were added (e.g. by AI) on the way.
 */
export interface PostHeading {
  id: string;
  text: string;
}

export interface PostProvenance {
  /** the author's own draft, with the phrases that made it into the post marked */
  draftHtml: string;
  /** the published text with words not from the draft marked as added */
  changesHtml: string;
  /** published words from the draft / added; draft words not used */
  kept: number;
  added: number;
  unused: number;
}

/** Which blog a post belongs to: the research writing or the personal page. */
export type PostSection = 'blog' | 'personal';

export interface LocalPost extends Article {
  slug: string;
  section: PostSection;
  /** key of the post's comment thread: the slug, or personal/<slug> for personal posts */
  threadKey: string;
  /** Markdown body (frontmatter and leading H1 removed); render with post-render.ts */
  body: string;
  /** the author's own draft body, when `<slug>.original.md` exists */
  draftBody?: string;
  dateline: string;
  readingMinutes: number;
}

const parseFrontmatter = (raw: string) => {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
  if (!match)
    return { meta: {} as Record<string, string | string[]>, body: raw };
  const meta: Record<string, string | string[]> = {};
  match[1].split(/\r?\n/).forEach((line) => {
    const kv = /^([\w-]+):\s*(.*)$/.exec(line);
    if (!kv) return;
    const value = kv[2].trim();
    meta[kv[1]] = /^\[.*\]$/.test(value)
      ? value
          .slice(1, -1)
          .split(',')
          .map((v) => v.trim().replace(/^['"]|['"]$/g, ''))
          .filter(Boolean)
      : value.replace(/^['"]|['"]$/g, '');
  });
  return { meta, body: match[2] };
};

const toText = (md: string) =>
  md
    .replace(/```[\s\S]*?```/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const prepareBody = (raw: string) => {
  const { meta, body } = parseFrontmatter(raw);
  // the view renders the title itself, so drop a leading duplicate H1
  return { meta, body: body.replace(/^\s*#\s+[^\n]*\n/, '') };
};

const ORIGINAL = /\.original\.md$/;
const slugOf = (file: string) =>
  file.split('/').pop()!.replace(ORIGINAL, '').replace(/\.md$/, '');

/** Path of the page a post is served at (also its share URL). */
export const postPath = (slug: string, section: PostSection = 'blog') =>
  `/${section}/${slug}/`;

/** Build the post list from raw files keyed by path (Vite glob in the app, fs in seo.ts). */
export const buildPosts = (
  files: Record<string, string>,
  section: PostSection = 'blog',
): LocalPost[] => {
  const drafts = new Map(
    Object.entries(files)
      .filter(([file]) => ORIGINAL.test(file))
      .map(([file, raw]) => [slugOf(file), prepareBody(raw).body]),
  );
  return Object.entries(files)
    .filter(([file]) => !ORIGINAL.test(file))
    .map(([file, raw]) => {
      const slug = slugOf(file);
      const { meta, body } = prepareBody(raw);
      const text = toText(body);
      const tags = Array.isArray(meta.tags)
        ? meta.tags
        : meta.tags
          ? [meta.tags]
          : [];
      return {
        slug,
        section,
        threadKey: section === 'blog' ? slug : `${section}/${slug}`,
        draft: meta.draft === 'true',
        title: (meta.title as string) || slug,
        publishedAt: new Date((meta.date as string) || 0),
        description:
          (meta.description as string) ||
          (text.length > 180 ? `${text.slice(0, 180).trim()}...` : text),
        thumbnail: (meta.thumbnail as string) || '',
        link: postPath(slug, section),
        categories: [...tags, section === 'blog' ? 'Blog' : 'Personal'],
        body,
        draftBody: drafts.get(slug),
        dateline: (meta.dateline as string) || '',
        readingMinutes: Math.max(1, Math.round(text.split(' ').length / 220)),
      };
    })
    .flatMap(({ draft, ...p }) => (draft ? [] : [p]))
    .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());
};
