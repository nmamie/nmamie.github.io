/**
 * Build-time SEO for a client-rendered single page:
 * - JSON-LD (Person, ProfilePage, WebSite, ScholarlyArticle) in <head>
 * - crawlable static HTML inside #root (replaced by React on load), so search engines,
 *   link previews and AI crawlers see the content without running JavaScript
 * - sitemap.xml with the build date
 * - a page per native blog post at /blog/<slug>/ with its own title, description, link
 *   preview, JSON-LD and readable article HTML (the app opens the post from that path)
 * - the personal page at /personal/ and its posts at /personal/<slug>/, built the same way
 * - the interactive paper page at /research/user-profiles/
 * Content comes from gitprofile.config.ts; the bio mirrors src/components/site/intro.tsx.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';
import CONFIG from './gitprofile.config';
import {
  buildPosts,
  postPath,
  type LocalPost,
  type PostSection,
} from './src/utils/post-meta';
import { renderPost } from './src/utils/post-render';
import { racketlon } from './src/personal/racketlon';
import {
  USER_PROFILES_PATH,
  example,
  page as userProfiles,
  rankers,
  states,
} from './src/research/user-profiles';

export const SITE = 'https://xn--mami-epa.ch';

const NAME = 'Noah Mamié';
const TAGLINE =
  'Generative AI that recommends news: personal, but still diverse, transparent and good for public debate.';
const BIO = [
  'I am a doctoral researcher in the DDIS group at the University of Zurich, a UZH.ai Fellow and a scholar in the DSI Excellence Program. My PhD asks how generative AI can personalize news without narrowing what people see, and I test the answers with real readers in field studies on Informfully.',
  'I came to AI the long way around: business administration in St. Gallen, private equity, applied economics research at ETH Zurich, then an MSc in AI at UZH. That path is why I work where computer science meets communication and social science. Out of personal interest, I also explore collective intelligence: whether swarms of foundation models reason better together than alone.',
];

const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
const plain = (s = '') =>
  s.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]\uFE0F?/gu, '').trim();
const authorsOf = (a = '') =>
  a
    .split(/,\s*|\s+and\s+/)
    .map((n) => n.trim())
    .filter(Boolean);

type Pub = (typeof CONFIG.publications)[number] & { doi?: string };
const doiOf = (p: Pub) => p.bibtex?.match(/doi\s*=\s*\{([^}]+)\}/i)?.[1];
const venueOf = (p: Pub) => p.conferenceName || p.journalName || '';

const sameAs = () => {
  const s = CONFIG.social;
  return [
    s.scholar,
    s.linkedin && `https://www.linkedin.com/in/${s.linkedin}`,
    `https://github.com/${CONFIG.github.username}`,
    s.medium && `https://medium.com/@${s.medium}`,
    s.bluesky && `https://bsky.app/profile/${s.bluesky}`,
    s.substack && `https://${s.substack}.substack.com`,
    s.lesswrong && `https://www.lesswrong.com/users/${s.lesswrong}`,
    'https://www.ifi.uzh.ch/en/ddis/people/nmamie.html',
  ].filter(Boolean) as string[];
};

const jsonLd = () => {
  const person = {
    '@type': 'Person',
    '@id': `${SITE}/#person`,
    name: NAME,
    alternateName: ['Noah Mamie'],
    givenName: 'Noah',
    familyName: 'Mamié',
    url: `${SITE}/`,
    image: `${SITE}/img/portrait.jpg`,
    email: `mailto:${CONFIG.social.email}`,
    jobTitle: 'Doctoral Researcher & UZH.ai Fellow',
    description: CONFIG.seo.description,
    affiliation: {
      '@type': 'CollegeOrUniversity',
      name: 'University of Zurich',
      url: 'https://www.uzh.ch',
      department: {
        '@type': 'Organization',
        name: 'Dynamic and Distributed Information Systems Group (DDIS), Department of Informatics',
        url: 'https://www.ifi.uzh.ch/en/ddis.html',
      },
    },
    alumniOf: [...new Set(CONFIG.educations.map((e) => e.institution))].map(
      (name) => ({
        '@type': 'CollegeOrUniversity',
        name,
      }),
    ),
    knowsAbout: CONFIG.researchInterests,
    sameAs: sameAs(),
  };

  const articles = CONFIG.publications.map((p: Pub) => {
    const doi = doiOf(p);
    return {
      '@type': 'ScholarlyArticle',
      headline: p.title.slice(0, 110),
      name: p.title,
      author: authorsOf(p.authors).map((n) =>
        /Mami[ée]/.test(n)
          ? { '@id': `${SITE}/#person` }
          : { '@type': 'Person', name: n },
      ),
      datePublished: p.year,
      url: p.link,
      ...(doi ? { sameAs: `https://doi.org/${doi}` } : {}),
      isPartOf: { '@type': 'CreativeWork', name: venueOf(p) },
      abstract: p.description,
      keywords: (p.topics || []).join(', '),
      ...(p.imageUrl ? { image: `${SITE}${p.imageUrl}` } : {}),
    };
  });

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE}/#website`,
        url: `${SITE}/`,
        name: NAME,
        inLanguage: 'en',
        publisher: { '@id': `${SITE}/#person` },
      },
      {
        '@type': 'ProfilePage',
        '@id': `${SITE}/#profile`,
        url: `${SITE}/`,
        name: CONFIG.seo.title,
        isPartOf: { '@id': `${SITE}/#website` },
        mainEntity: { '@id': `${SITE}/#person` },
        dateModified: new Date().toISOString().slice(0, 10),
      },
      person,
      ...articles,
    ],
  };
};

/** Plain, semantic version of the page; React replaces it as soon as the app mounts. */
const staticHtml = () => {
  const pubs = CONFIG.publications
    .map(
      (p: Pub) => `<li><h3><a href="${esc(p.link)}">${esc(p.title)}</a></h3>
<p>${esc(p.authors)}. <em>${esc(venueOf(p))}</em>${p.year && !venueOf(p).includes(p.year) ? `, ${esc(p.year)}` : ''}${p.journalAward ? ` · ${esc(plain(p.journalAward))}` : ''}</p>
${p.tldr ? `<p>${esc(p.tldr)}</p>` : ''}</li>`,
    )
    .join('\n');
  const projects = CONFIG.projects.external.projects
    .map(
      (p) =>
        `<li><h3><a href="${esc(p.link)}">${esc(p.title)}</a></h3><p>${esc(plain(p.description))}</p></li>`,
    )
    .join('\n');
  const news = CONFIG.news
    .slice(0, 6)
    .map((n) => `<li><time>${esc(n.date)}</time> ${esc(plain(n.title))}</li>`)
    .join('\n');
  const links = sameAs()
    .map(
      (u) =>
        `<a href="${esc(u)}" rel="me">${esc(u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0])}</a>`,
    )
    .join(' · ');

  return `<div id="prerender" style="max-width:56rem;margin:0 auto;padding:3rem 1.25rem;font-family:Georgia,serif;line-height:1.6">
<header>
<h1>${NAME}</h1>
<p><em>${esc(TAGLINE)}</em></p>
<p>Doctoral researcher &amp; UZH.ai Fellow, University of Zurich · Research: ${esc(CONFIG.researchInterests.join(', '))}</p>
</header>
<section id="about-static">${BIO.map((b) => `<p>${esc(b)}</p>`).join('')}</section>
<section><h2>Publications</h2><ul>${pubs}</ul></section>
<section><h2>Projects</h2><ul>${projects}</ul></section>
<section><h2>News</h2><ul>${news}</ul></section>
<footer><p>Contact: <a href="mailto:${esc(CONFIG.social.email)}">${esc(CONFIG.social.email)}</a> · ${links} · <a href="/${esc(CONFIG.resume.fileUrl)}">CV (PDF)</a></p></footer>
</div>`;
};

/* ---------- native blog posts ---------- */

const POSTS_DIR = fileURLToPath(new URL('./src/posts', import.meta.url));
const readPosts = (dir: string, section: PostSection): LocalPost[] =>
  buildPosts(
    Object.fromEntries(
      readdirSync(dir)
        .filter((f) => f.endsWith('.md'))
        .map((f) => [f, readFileSync(join(dir, f), 'utf8')]),
    ),
    section,
  );
/** research posts and personal posts */
const posts = (): LocalPost[] => [
  ...readPosts(POSTS_DIR, 'blog'),
  ...readPosts(join(POSTS_DIR, 'personal'), 'personal'),
];
const PROFILE_MD = fileURLToPath(
  new URL('./src/personal/profile.md', import.meta.url),
);
const isoDate = (d: Date) => d.toISOString().slice(0, 10);
const absolute = (u: string) =>
  /^https?:/.test(u) ? u : `${SITE}${u.startsWith('/') ? '' : '/'}${u}`;

/** Set the content of <meta name|property|itemprop="key">; the tag must exist. */
const setMeta = (html: string, key: string, value: string) => {
  const re = new RegExp(
    `(<meta (?:name|property|itemprop)="${key}" content=")[^"]*(")`,
    'g',
  );
  if (!re.test(html))
    throw new Error(`seo: no <meta> for ${key} in index.html`);
  return html.replace(re, `$1${esc(value)}$2`);
};
const dropMeta = (html: string, key: string) =>
  html.replace(
    new RegExp(`<meta property="${key}" content="[^"]*"\\s*/?>`, 'g'),
    '',
  );

const postJsonLd = (p: LocalPost, url: string, image: string) => {
  const graph = jsonLd()['@graph'] as Array<Record<string, unknown>>;
  const keep = graph.filter(
    (n) => n['@type'] === 'WebSite' || n['@type'] === 'Person',
  );
  const tags = p.categories.filter((c) => c !== 'Blog' && c !== 'Personal');
  const parent =
    p.section === 'personal'
      ? { name: 'Personal', item: `${SITE}/personal/` }
      : { name: 'Writing', item: `${SITE}/#blog` };
  return {
    '@context': 'https://schema.org',
    '@graph': [
      ...keep,
      {
        '@type': 'BlogPosting',
        '@id': `${url}#post`,
        url,
        mainEntityOfPage: url,
        headline: p.title.slice(0, 110),
        description: p.description,
        datePublished: isoDate(p.publishedAt),
        author: { '@id': `${SITE}/#person` },
        publisher: { '@id': `${SITE}/#person` },
        isPartOf: { '@id': `${SITE}/#website` },
        image,
        inLanguage: 'en',
        ...(tags.length ? { keywords: tags.join(', ') } : {}),
        ...(p.dateline
          ? { locationCreated: { '@type': 'Place', name: p.dateline } }
          : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: NAME, item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, ...parent },
          { '@type': 'ListItem', position: 3, name: p.title, item: url },
        ],
      },
    ],
  };
};

/** The built index.html with its own title, canonical URL, JSON-LD and preview metadata. */
const relabel = (
  indexHtml: string,
  page: {
    url: string;
    title: string;
    heading: string;
    description: string;
    image: string;
    type: string;
    ld: unknown;
  },
) => {
  let html = indexHtml
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(page.title)}</title>`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${page.url}$2`)
    .replace(
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script type="application/ld+json">${JSON.stringify(page.ld).replace(/</g, '\\u003c')}</script>`,
    );
  for (const [key, value] of [
    ['description', page.description],
    ['name', page.title],
    ['image', page.image],
    ['og:type', page.type],
    ['og:url', page.url],
    ['og:title', page.heading],
    ['og:description', page.description],
    ['og:image', page.image],
    ['og:image:secure_url', page.image],
    ['og:image:alt', page.heading],
    ['twitter:card', 'summary_large_image'],
    ['twitter:title', page.heading],
    ['twitter:description', page.description],
    ['twitter:image', page.image],
  ])
    html = setMeta(html, key, value);
  return html;
};

/** Replace the crawlable HTML inside #root. */
const withRoot = (html: string, content: string) => {
  if (!/<div id="root"><div id="prerender"/.test(html))
    throw new Error('seo: #root not found in index.html');
  return html.replace(
    /<div id="root">[\s\S]*<\/div>(?=\s*<\/body>)/,
    `<div id="root">${content}</div>`,
  );
};

/** The built index.html, re-labelled for one post: crawlers and link previews see the post. */
const postPage = (indexHtml: string, p: LocalPost) => {
  const url = `${SITE}${postPath(p.slug, p.section)}`;
  const title = `${p.title} | ${NAME}`;
  const image = absolute(p.thumbnail || CONFIG.seo.imageURL);
  const tags = p.categories.filter((c) => c !== 'Blog' && c !== 'Personal');
  const { html: body } = renderPost(p.body);

  let html = relabel(indexHtml, {
    url,
    title,
    heading: p.title,
    description: p.description,
    image,
    type: 'article',
    ld: postJsonLd(p, url, image),
  });
  for (const key of [
    'profile:first_name',
    'profile:last_name',
    'og:image:width',
    'og:image:height',
  ])
    html = dropMeta(html, key);
  html = html.replace(
    /(<meta property="og:type" content="article"\s*\/?>)/,
    `$1<meta property="article:published_time" content="${isoDate(p.publishedAt)}"/>` +
      `<meta property="article:author" content="${SITE}/"/>` +
      tags
        .map((t) => `<meta property="article:tag" content="${esc(t)}"/>`)
        .join(''),
  );

  const article = `<div id="prerender" style="max-width:42rem;margin:0 auto;padding:3rem 1.25rem;font-family:Georgia,serif;line-height:1.6">
<nav><a href="/">${NAME}</a> · ${p.section === 'personal' ? '<a href="/personal/">Personal</a>' : '<a href="/#blog">Writing</a>'}</nav>
<article>
<h1>${esc(p.title)}</h1>
<p><time datetime="${isoDate(p.publishedAt)}">${esc(p.publishedAt.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }))}</time> · ${NAME}${p.dateline ? ` · ${esc(p.dateline)}` : ''}</p>
${body}
</article>
</div>`;
  return withRoot(html, article);
};

/* ---------- personal page ---------- */

const PERSONAL_DESCRIPTION =
  'Noah Mamié outside research: Swiss racketlon champion 2023 and national team player (table tennis, badminton, squash and tennis in one match), and personal posts.';

/** /personal/: the profile, the racketlon section and the list of personal posts. */
const personalPage = (indexHtml: string) => {
  const url = `${SITE}/personal/`;
  const title = `Off the Clock | ${NAME}`;
  const image = absolute(racketlon.me.portrait.src);
  const list = posts().filter((p) => p.section === 'personal');
  const graph = jsonLd()['@graph'] as Array<Record<string, unknown>>;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      ...graph.filter(
        (n) => n['@type'] === 'WebSite' || n['@type'] === 'Person',
      ),
      {
        '@type': 'AboutPage',
        '@id': `${url}#page`,
        url,
        name: title,
        description: PERSONAL_DESCRIPTION,
        isPartOf: { '@id': `${SITE}/#website` },
        about: { '@id': `${SITE}/#person` },
      },
    ],
  };
  const { me, sports, rules, federation, links } = racketlon;
  const content = `<div id="prerender" style="max-width:56rem;margin:0 auto;padding:3rem 1.25rem;font-family:Georgia,serif;line-height:1.6">
<nav><a href="/">${NAME}</a> · Personal</nav>
<h1>Off the Clock</h1>
${renderPost(readFileSync(PROFILE_MD, 'utf8')).html}
<section><h2>Racketlon</h2>
<ol>${sports.map((s) => `<li><strong>${esc(s.name)}</strong>: ${esc(s.note)}</li>`).join('')}</ol>
<ul>${rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
${me.story ? `<p>${esc(me.story)}</p>` : ''}
${me.facts.length ? `<dl>${me.facts.map((f) => `<dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd>`).join('')}</dl>` : ''}
${me.highlights.length ? `<h3>Results</h3><ul>${me.highlights.map((h) => `<li>${esc(h.date)}: ${esc(h.title)}</li>`).join('')}</ul>` : ''}
<h3>Racketlon in Switzerland</h3><ul>${federation.map((f) => `<li>${esc(f.year)}: ${esc(f.text)}</li>`).join('')}</ul>
<p>${links.map((l) => `<a href="${esc(l.href)}">${esc(l.label)}</a>`).join(' · ')}</p>
</section>
${list.length ? `<section><h2>Notes</h2><ul>${list.map((p) => `<li><a href="${postPath(p.slug, p.section)}">${esc(p.title)}</a>: ${esc(p.description)}</li>`).join('')}</ul></section>` : ''}
</div>`;
  return withRoot(
    relabel(indexHtml, {
      url,
      title,
      heading: 'Off the Clock',
      description: PERSONAL_DESCRIPTION,
      image,
      type: 'website',
      ld,
    }),
    content,
  );
};

/* ---------- interactive paper page ---------- */

/** /research/user-profiles/: the findings as text; the figures need JavaScript. */
const userProfilesPage = (indexHtml: string) => {
  const url = `${SITE}${USER_PROFILES_PATH}`;
  const title = `${userProfiles.title} | ${NAME}`;
  const image = `${SITE}/img/user-profiles-preview.png`;
  const pub = CONFIG.publications.find((p) => p.demoUrl === USER_PROFILES_PATH);
  const graph = jsonLd()['@graph'] as Array<Record<string, unknown>>;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      ...graph.filter(
        (n) =>
          n['@type'] === 'WebSite' ||
          n['@type'] === 'Person' ||
          (pub && n.name === pub.title),
      ),
      {
        '@type': 'WebPage',
        '@id': `${url}#page`,
        url,
        name: title,
        description: userProfiles.description,
        isPartOf: { '@id': `${SITE}/#website` },
        author: { '@id': `${SITE}/#person` },
        about: { '@type': 'ScholarlyArticle', url: userProfiles.paper },
      },
    ],
  };
  const content = `<div id="prerender" style="max-width:56rem;margin:0 auto;padding:3rem 1.25rem;font-family:Georgia,serif;line-height:1.6">
<nav><a href="/">${NAME}</a> · <a href="/#publications">Publications</a></nav>
<h1>${esc(userProfiles.title)}</h1>
<p><em>${esc(userProfiles.dek)}</em></p>
<p>${esc(userProfiles.finding)}</p>
<h2>A generated profile</h2><blockquote>${esc(example.profile.map((p) => p.text).join(''))}</blockquote>
<h2>Average place of crime films among 330, by profile</h2>
<ul>${states.map((s) => `<li>${esc(s.text.map(([t]) => t).join(''))} ${s.rank.crime.toFixed(1)}</li>`).join('')}</ul>
<h2>Share of 99 unseen films ranked below one the reader chose</h2>
<ul>${rankers.map((r) => `<li>${esc(r.name)}: ${(r.percentile * 100).toFixed(1)}%</li>`).join('')}</ul>
<p><a href="${esc(userProfiles.paper)}">Paper</a> · <a href="${esc(userProfiles.code)}">Code</a> · <a href="${esc(userProfiles.poster)}">Poster</a></p>
</div>`;
  let html = relabel(indexHtml, {
    url,
    title,
    heading: userProfiles.title,
    description: userProfiles.description,
    image,
    type: 'article',
    ld,
  });
  for (const key of [
    'profile:first_name',
    'profile:last_name',
    'og:image:width',
    'og:image:height',
  ])
    html = dropMeta(html, key);
  return withRoot(html, content);
};

const sitemap = () => {
  const today = new Date().toISOString().slice(0, 10);
  const urls: {
    loc: string;
    priority: string;
    changefreq: string;
    lastmod?: string;
  }[] = [
    { loc: `${SITE}/`, priority: '1.0', changefreq: 'weekly' },
    ...(CONFIG.resume.fileUrl
      ? [
          {
            loc: `${SITE}/${CONFIG.resume.fileUrl}`,
            priority: '0.5',
            changefreq: 'monthly',
          },
        ]
      : []),
    { loc: `${SITE}/personal/`, priority: '0.6', changefreq: 'monthly' },
    {
      loc: `${SITE}${USER_PROFILES_PATH}`,
      priority: '0.8',
      changefreq: 'monthly',
    },
    ...posts().map((p) => ({
      loc: `${SITE}${postPath(p.slug, p.section)}`,
      priority: '0.8',
      changefreq: 'monthly',
      lastmod: isoDate(p.publishedAt),
    })),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod || today}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`,
  )
  .join('\n')}
</urlset>
`;
};

export const seoPlugin = (): Plugin => ({
  name: 'site-seo',
  transformIndexHtml: {
    order: 'post',
    handler: (html) =>
      html
        .replace(
          '</head>',
          `    <script type="application/ld+json">${JSON.stringify(jsonLd()).replace(/</g, '\\u003c')}</script>\n  </head>`,
        )
        .replace(
          '<div id="root"></div>',
          `<div id="root">${staticHtml()}</div>`,
        ),
  },
  generateBundle() {
    this.emitFile({
      type: 'asset',
      fileName: 'sitemap.xml',
      source: sitemap(),
    });
  },
  // index.html is final only once written, so the post pages are made from it afterwards
  writeBundle(options) {
    const outDir = options.dir!;
    const indexHtml = readFileSync(join(outDir, 'index.html'), 'utf8');
    mkdirSync(join(outDir, 'personal'), { recursive: true });
    writeFileSync(
      join(outDir, 'personal', 'index.html'),
      personalPage(indexHtml),
    );
    const demoDir = join(outDir, USER_PROFILES_PATH);
    mkdirSync(demoDir, { recursive: true });
    writeFileSync(join(demoDir, 'index.html'), userProfilesPage(indexHtml));
    for (const p of posts()) {
      const dir = join(outDir, p.section, p.slug);
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, 'index.html'), postPage(indexHtml, p));
    }
  },
});
