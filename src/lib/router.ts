import { useSyncExternalStore } from 'react';

export const ROUTES = ['home', 'upgrader', 'battle', 'dice', 'crash', 'quests', 'giveaways', 'faq', 'bonuses'] as const;

export type Route = (typeof ROUTES)[number];

function parse(): Route {
  const path = window.location.hash.replace(/^#\/?/, '');
  return (ROUTES as readonly string[]).includes(path) ? (path as Route) : 'home';
}

function subscribe(cb: () => void) {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
}

export function useRoute(): Route {
  return useSyncExternalStore(subscribe, parse, () => 'home');
}

export function routeHref(route: Route): string {
  return route === 'home' ? '#/' : `#/${route}`;
}

export function navigate(route: Route) {
  window.location.hash = routeHref(route);
}
