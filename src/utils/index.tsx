import React from 'react';
import { hotjar } from 'react-hotjar';
import { LOCAL_STORAGE_KEY_NAME } from '../constants';

import { DEFAULT_THEMES } from '../constants/default-themes';
import colors from '../data/colors.json';
import citationsData from '../data/citations.json';
import {
  SanitizedConfig,
  SanitizedHotjar,
  SanitizedThemeConfig,
} from '../interfaces/sanitized-config';

export const isDarkishTheme = (appliedTheme: string): boolean => {
  return [
    'dark',
    'scholar-dark',
    'halloween',
    'forest',
    'black',
    'luxury',
    'dracula',
  ].includes(appliedTheme);
};

type EventParams = {
  [key: string]: string;
};

type Colors = {
  [key: string]: { color: string | null; url: string };
};

export const getSanitizedConfig = (
  config: Config,
): SanitizedConfig | Record<string, never> => {
  try {
    return {
      github: {
        username: config.github.username,
      },
      projects: {
        github: {
          display: config?.projects?.github?.display ?? true,
          header: config?.projects?.github?.header || 'Github Projects',
          mode: config?.projects?.github?.mode || 'automatic',
          automatic: {
            sortBy: config?.projects?.github?.automatic?.sortBy || 'stars',
            limit: config?.projects?.github?.automatic?.limit || 8,
            exclude: {
              forks:
                config?.projects?.github?.automatic?.exclude?.forks || false,
              projects:
                config?.projects?.github?.automatic?.exclude?.projects || [],
            },
          },
          manual: {
            projects: config?.projects?.github?.manual?.projects || [],
          },
        },
        external: {
          header: config?.projects?.external?.header || 'My Projects',
          projects:
            config?.projects?.external?.projects?.map(
              (
                item: NonNullable<ExternalProjects['projects']>[number] & {
                  imageURL?: string;
                },
              ) => ({
                ...item,
                imageUrl: item.imageUrl || item.imageURL || '',
                tags: item.tags || [],
                platforms: item.platforms || [],
              }),
            ) || [],
        },
      },
      seo: {
        title: config?.seo?.title,
        description: config?.seo?.description,
        imageURL: config?.seo?.imageURL,
      },
      social: {
        linkedin: config?.social?.linkedin,
        x: config?.social?.x,
        mastodon: config?.social?.mastodon,
        facebook: config?.social?.facebook,
        instagram: config?.social?.instagram,
        reddit: config?.social?.reddit,
        threads: config?.social?.threads,
        youtube: config?.social?.youtube,
        udemy: config?.social?.udemy,
        dribbble: config?.social?.dribbble,
        behance: config?.social?.behance,
        medium: config?.social?.medium,
        dev: config?.social?.dev,
        stackoverflow: config?.social?.stackoverflow,
        scholar: config?.social?.scholar,
        scholarName: config?.social?.scholarName || '',
        phone: config?.social?.phone,
        email: config?.social?.email,
        telegram: config?.social?.telegram,
        researchGate: config?.social?.researchGate,
        discord: config?.social?.discord,
        bluesky: config?.social?.bluesky,
        substack: config?.social?.substack,
        lesswrong: config?.social?.lesswrong,
      },
      resume: {
        fileUrl: config?.resume?.fileUrl || '',
      },
      skills: config?.skills || [],
      experiences:
        config?.experiences?.filter(
          (experience) =>
            experience.company ||
            experience.position ||
            experience.from ||
            experience.to,
        ) || [],
      certifications:
        config?.certifications?.filter(
          (certification) =>
            certification.year || certification.name || certification.body,
        ) || [],
      educations:
        config?.educations?.filter(
          (item) => item.institution || item.degree || item.from || item.to,
        ) || [],
      publications:
        config?.publications
          ?.filter((item) => item.title)
          .map((item) => ({
            ...item,
            year: item.year || '',
            imageUrl: item.imageUrl || '',
            bibtex: item.bibtex || '',
            laymanSummary: item.laymanSummary || '',
            tldr: item.tldr || '',
            topics: item.topics || [],
            codeUrl: item.codeUrl || '',
            demoUrl: item.demoUrl || '',
            slidesUrl: item.slidesUrl || '',
            authorLinks: item.authorLinks || {},
            journalStatus: item.journalStatus || '',
            journalAward: item.journalAward || '',
            googleScholarLink: item.googleScholarLink || '',
            selected: item.selected ?? false,
            citations: (() => {
              const configCount = item.citations ?? 0;
              if (item.googleScholarLink) {
                const match = /citation_for_view=[^:]+:([a-zA-Z0-9_-]+)/.exec(
                  item.googleScholarLink,
                );
                const cached = match
                  ? (citationsData as Record<string, unknown>)[match[1]]
                  : undefined;
                if (typeof cached === 'number') {
                  return Math.max(configCount, cached);
                }
              }
              return configCount;
            })(),
          })) || [],
      news: config?.news?.filter((item) => item.title && item.date) || [],
      teaching:
        config?.teaching?.filter(
          (t) => t.course || t.role || t.institution || t.year,
        ) || [],
      talks: config?.talks?.filter((t) => t.title && t.date) || [],
      researchInterests: config?.researchInterests || [],
      enableSwarmDemo: config?.enableSwarmDemo ?? false,
      googleAnalytics: {
        id: config?.googleAnalytics?.id,
      },
      hotjar: {
        id: config?.hotjar?.id,
        snippetVersion: config?.hotjar?.snippetVersion || 6,
      },
      blog: {
        username: config?.blog?.username || '',
        source: config?.blog?.source || 'dev',
        limit: config?.blog?.limit || 5,
        display: !!config?.blog?.username && !!config?.blog?.source,
      },
      comments: (() => {
        const c = config?.comments;
        const supabaseUrl = (c?.supabaseUrl || '').replace(/\/+$/, '');
        const supabaseAnonKey = c?.supabaseAnonKey || '';
        const native = !!supabaseUrl && !!supabaseAnonKey;
        const giscus = !!c?.repo && !!c?.repoId && !!c?.categoryId;
        return {
          repo: c?.repo || '',
          repoId: c?.repoId || '',
          category: c?.category || '',
          categoryId: c?.categoryId || '',
          supabaseUrl,
          supabaseAnonKey,
          provider: native ? ('native' as const) : ('giscus' as const),
          display: native || giscus,
        };
      })(),
      themeConfig: {
        defaultTheme: config?.themeConfig?.defaultTheme || DEFAULT_THEMES[0],
        disableSwitch: config?.themeConfig?.disableSwitch || false,
        respectPrefersColorScheme:
          config?.themeConfig?.respectPrefersColorScheme || false,
        displayAvatarRing: config?.themeConfig?.displayAvatarRing ?? true,
        themes: config?.themeConfig?.themes || DEFAULT_THEMES,
      },
      footer: config?.footer,
      enablePWA: config?.enablePWA ?? true,
    };
  } catch (error) {
    return {};
  }
};

export const getInitialTheme = (themeConfig: SanitizedThemeConfig): string => {
  if (themeConfig.disableSwitch) {
    return themeConfig.defaultTheme;
  }

  if (
    typeof window !== 'undefined' &&
    !(localStorage.getItem(LOCAL_STORAGE_KEY_NAME) === null)
  ) {
    const savedTheme = localStorage.getItem(LOCAL_STORAGE_KEY_NAME);

    if (savedTheme && themeConfig.themes.includes(savedTheme)) {
      return savedTheme;
    }
  }

  if (themeConfig.respectPrefersColorScheme && !themeConfig.disableSwitch) {
    return typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
      ? themeConfig.themes.find((t) => isDarkishTheme(t)) || 'dark'
      : themeConfig.defaultTheme;
  }

  return themeConfig.defaultTheme;
};

export const skeleton = ({
  widthCls = null,
  heightCls = null,
  style = {} as React.CSSProperties,
  shape = 'rounded-full',
  className = null,
}: {
  widthCls?: string | null;
  heightCls?: string | null;
  style?: React.CSSProperties;
  shape?: string;
  className?: string | null;
}): React.JSX.Element => {
  const classNames = ['bg-base-300', 'animate-pulse', shape];
  if (className) {
    classNames.push(className);
  }
  if (widthCls) {
    classNames.push(widthCls);
  }
  if (heightCls) {
    classNames.push(heightCls);
  }

  return <div className={classNames.join(' ')} style={style} />;
};

export const setupHotjar = (hotjarConfig: SanitizedHotjar): void => {
  if (hotjarConfig?.id) {
    const snippetVersion = hotjarConfig?.snippetVersion || 6;
    hotjar.initialize({ id: parseInt(hotjarConfig.id), sv: snippetVersion });
  }
};

export const ga = {
  event(action: string, params: EventParams): void {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any)?.gtag('event', action, params);
    } catch (error) {
      console.error(error);
    }
  },
};

export const getLanguageColor = (language: string): string => {
  const languageColors: Colors = colors;
  if (typeof languageColors[language] !== 'undefined') {
    return languageColors[language].color || 'gray';
  } else {
    return 'gray';
  }
};
