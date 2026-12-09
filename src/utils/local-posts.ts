import { marked } from 'marked';
import { Article } from '../interfaces/article';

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
 * The filename (without .md) becomes the URL slug: /#blog/<slug>.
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

export interface LocalPost extends Article {
  slug: string;
  html: string;
  headings: PostHeading[];
  dateline: string;
  readingMinutes: number;
  provenance?: PostProvenance;
}

const files = import.meta.glob('../posts/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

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

const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/<[^>]*>/g, '')
    .replace(/&[a-z]+;/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/** Give every <h2> an id so the contents list can link to it. */
const anchorHeadings = (html: string) => {
  const headings: PostHeading[] = [];
  const used = new Set<string>();
  const out = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_m, inner: string) => {
    const text = inner.replace(/<[^>]*>/g, '').trim();
    let id = slugify(text) || 'section';
    for (let i = 2; used.has(id); i++) id = `${slugify(text)}-${i}`;
    used.add(id);
    headings.push({ id, text });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  return { html: out, headings };
};

/* ---------- sidenotes ---------- */

/**
 * `[^id]` → a numbered marker plus the note itself, placed right after the marker so it can
 * float into the margin (Tufte-style) or unfold inline. Built after markdown parsing, through
 * placeholders, so the note's own HTML is never parsed twice.
 */
const renderMarkdown = (source: string) => {
  // Obsidian-style notes (drafts): embedded photos become a quiet marker (the photos
  // themselves aren't published), [[links]] become plain terms
  const md = source
    .replace(
      /!\[\[([^\]|]+?)(?:\|[^\]]*)?\]\]/g,
      (_m, f: string) =>
        `<span class="pv-photo" title="${f.replace(/"/g, '')}"></span>`,
    )
    .replace(
      /\[\[([^\]|]+?)(?:\|([^\]]*))?\]\]/g,
      (_m, t: string, alias) => (alias as string | undefined) || t,
    );
  const defs = new Map<string, string>();
  const withoutDefs = md.replace(
    /^\[\^([^\]\s]+)\]:[ \t]*(.+)$/gm,
    (_m, id: string, text: string) => {
      defs.set(id, text.trim());
      return '';
    },
  );
  const notes: string[] = [];
  const withMarks = withoutDefs.replace(
    /\[\^([^\]\s]+)\](?!:)/g,
    (m, id: string) => {
      const text = defs.get(id);
      if (text === undefined) return m;
      const n = notes.length + 1;
      const key = `sn-${slugify(id) || n}`;
      notes.push(
        `<label for="${key}" class="sn-ref" title="Note ${n}">${n}</label>` +
          `<input type="checkbox" id="${key}" class="sn-toggle" />` +
          `<span class="sidenote" role="note"><span class="sn-num">${n}</span> ${
            marked.parseInline(text, { async: false }) as string
          }</span>`,
      );
      return `@@SIDENOTE${n}@@`;
    },
  );
  return (marked.parse(withMarks, { async: false }) as string).replace(
    /@@SIDENOTE(\d+)@@/g,
    (_m, n: string) => notes[+n - 1],
  );
};

/* ---------- provenance diff ---------- */

const TAG = /(<[^>]+>)/;
/** compare words, not punctuation or case, so a moved comma doesn't count as an edit */
const keyOf = (w: string) =>
  w.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '') || w;
const textWords = (html: string) =>
  html
    .split(TAG)
    .filter((_, i) => i % 2 === 0)
    .join(' ')
    .split(/\s+/)
    .filter(Boolean);

/** Wrap the words flagged in `flags` (in reading order) in `open`…`close`, never splitting a tag. */
const wrapWords = (
  html: string,
  flags: boolean[],
  open: string,
  close: string,
) => {
  let k = 0;
  return html
    .split(TAG)
    .map((seg, s) => {
      if (s % 2 === 1) return seg; // a tag: markup, links and attributes stay intact
      let out = '';
      let inside = false;
      let space = '';
      seg.split(/(\s+)/).forEach((tok) => {
        if (!tok) return;
        if (/^\s+$/.test(tok)) {
          space += tok;
          return;
        }
        const on = flags[k++];
        if (inside && !on) {
          out += close;
          inside = false;
        }
        out += space;
        space = '';
        if (on && !inside) {
          out += open;
          inside = true;
        }
        out += tok;
      });
      return out + (inside ? close : '') + space;
    })
    .join('');
};

/** A phrase is shared when MIN_PHRASE words in a row appear in both texts, in any position. */
const MIN_PHRASE = 3;
const gramsOf = (keys: string[]) => {
  const grams = new Set<string>();
  for (let s = 0; s + MIN_PHRASE <= keys.length; s++) {
    const g = keys.slice(s, s + MIN_PHRASE);
    // ignore runs of short function words ("is in the"), which any two texts share
    if (g.some((w) => w.length >= 4)) grams.add(g.join(' '));
  }
  return grams;
};
const coveredBy = (keys: string[], grams: Set<string>) => {
  const covered = new Array<boolean>(keys.length).fill(false);
  for (let s = 0; s + MIN_PHRASE <= keys.length; s++)
    if (grams.has(keys.slice(s, s + MIN_PHRASE).join(' ')))
      for (let t = s; t < s + MIN_PHRASE; t++) covered[t] = true;
  return covered;
};

/**
 * Provenance by shared phrases rather than a positional diff: a post rewritten from notes
 * reorders everything, so what matters is which phrases came from the draft, wherever they ended
 * up. Words of the published text not covered by a shared phrase are marked as added; in the
 * draft, the phrases that made it into the post are marked.
 */
const provenanceOf = (draftHtml: string, finalHtml: string) => {
  const dk = textWords(draftHtml).map(keyOf);
  const fk = textWords(finalHtml).map(keyOf);
  const mineInFinal = coveredBy(fk, gramsOf(dk));
  const usedInDraft = coveredBy(dk, gramsOf(fk));
  const kept = mineInFinal.filter(Boolean).length;
  return {
    changesHtml: wrapWords(
      finalHtml,
      mineInFinal.map((m) => !m),
      '<ins class="pv-add">',
      '</ins>',
    ),
    draftHtml: wrapWords(
      draftHtml,
      usedInDraft,
      '<mark class="pv-used">',
      '</mark>',
    ),
    kept,
    added: fk.length - kept,
    unused: usedInDraft.filter((u) => !u).length,
  };
};

const prepareBody = (raw: string) => {
  const { meta, body } = parseFrontmatter(raw);
  // the view renders the title itself, so drop a leading duplicate H1
  return { meta, body: body.replace(/^\s*#\s+[^\n]*\n/, '') };
};

const ORIGINAL = /\.original\.md$/;
const slugOf = (file: string) =>
  file.split('/').pop()!.replace(ORIGINAL, '').replace(/\.md$/, '');

const drafts = new Map(
  Object.entries(files)
    .filter(([file]) => ORIGINAL.test(file))
    .map(([file, raw]) => [slugOf(file), raw]),
);

export const localPosts: LocalPost[] = Object.entries(files)
  .filter(([file]) => !ORIGINAL.test(file))
  .map(([file, raw]) => {
    const slug = slugOf(file);
    const { meta, body } = prepareBody(raw);
    const { html, headings } = anchorHeadings(renderMarkdown(body));
    const draft = drafts.get(slug);
    let provenance: PostProvenance | undefined;
    if (draft) {
      const draftHtml = anchorHeadings(
        renderMarkdown(prepareBody(draft).body),
      ).html;
      provenance = provenanceOf(draftHtml, html);
    }
    const text = toText(body);
    const tags = Array.isArray(meta.tags)
      ? meta.tags
      : meta.tags
        ? [meta.tags]
        : [];
    return {
      slug,
      draft: meta.draft === 'true',
      title: (meta.title as string) || slug,
      publishedAt: new Date((meta.date as string) || 0),
      description:
        (meta.description as string) ||
        (text.length > 180 ? `${text.slice(0, 180).trim()}...` : text),
      thumbnail: (meta.thumbnail as string) || '',
      link: `#blog/${slug}`,
      categories: [...tags, 'Blog'],
      html,
      headings,
      dateline: (meta.dateline as string) || '',
      readingMinutes: Math.max(1, Math.round(text.split(' ').length / 220)),
      provenance,
    };
  })
  .filter((p) => !p.draft)
  .map(({ draft: _draft, ...p }) => p)
  .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());

export const findLocalPost = (slug: string) =>
  localPosts.find((p) => p.slug === slug);
