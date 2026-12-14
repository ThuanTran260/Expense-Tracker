import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

export { gsap, useGSAP };

export const MOTION_EASE_OUT = 'power3.out';
export const MOTION_EASE_IN_OUT = 'power3.inOut';
export const FULL_MOTION_QUERY = '(prefers-reduced-motion: no-preference)';
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export const APP_ROUTE_ORDER: readonly string[] = [
  '/dashboard',
  '/transactions',
  '/budgets',
  '/exchange-rates',
  '/settings',
];

export function normalizePath(path: string): string {
  return path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
}

export function isAppWorkspacePath(path: string): boolean {
  return APP_ROUTE_ORDER.includes(normalizePath(path));
}

export function getRouteDirection(prevPath: string, nextPath: string): -1 | 0 | 1 {
  const prevIdx = APP_ROUTE_ORDER.indexOf(normalizePath(prevPath));
  const nextIdx = APP_ROUTE_ORDER.indexOf(normalizePath(nextPath));
  if (prevIdx === -1 || nextIdx === -1 || prevIdx === nextIdx) return 0;
  return nextIdx > prevIdx ? 1 : -1;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}
