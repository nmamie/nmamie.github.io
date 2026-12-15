import type { MouseEvent } from 'react';

/** Fired after client-side navigation; the app's router listens for it. */
export const NAVIGATE_EVENT = 'app:navigate';

/** Go to a post page or a home-page section without reloading the page. */
export const navigate = (url: string) => {
  window.history.pushState(null, '', url);
  window.dispatchEvent(new Event(NAVIGATE_EVENT));
};

/** onClick for internal links: plain clicks navigate in place; ctrl/cmd/middle clicks open a tab. */
export const navigateOnClick = (url: string) => (e: MouseEvent) => {
  if (e.defaultPrevented || e.button !== 0) return;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  navigate(url);
};
