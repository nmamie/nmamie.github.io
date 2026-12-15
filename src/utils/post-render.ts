import { marked } from 'marked';
import type { PostHeading, PostProvenance } from './post-meta';

/**
 * Markdown -> HTML for native posts (sidenotes, heading anchors, provenance diff).
 * Kept out of the main bundle: only the post view (loaded when a post opens) and the
 * build-time page generator in seo.ts import it.
 */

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

export interface RenderedPost {
  html: string;
  headings: PostHeading[];
  provenance?: PostProvenance;
}

export const renderPost = (body: string, draftBody?: string): RenderedPost => {
  const { html, headings } = anchorHeadings(renderMarkdown(body));
  if (draftBody === undefined) return { html, headings };
  const draftHtml = anchorHeadings(renderMarkdown(draftBody)).html;
  return { html, headings, provenance: provenanceOf(draftHtml, html) };
};
