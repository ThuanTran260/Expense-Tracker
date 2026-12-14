import { Suspense, useEffect, useRef, type MutableRefObject } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useWorkspaceIntro } from '../../hooks/useWorkspaceIntro';
import { gsap, useGSAP, getRouteDirection, MOTION_EASE_OUT, FULL_MOTION_QUERY } from '../../lib/motion';

function StageFallback() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', paddingTop: '0.5rem' }} aria-busy="true">
      <div className="skeleton-row" style={{ width: '36%', height: 28 }} />
      <div className="grid-3">
        <div className="skeleton-row" style={{ height: 112 }} />
        <div className="skeleton-row" style={{ height: 112 }} />
        <div className="skeleton-row" style={{ height: 112 }} />
      </div>
      <div className="skeleton-row" style={{ height: 220 }} />
    </div>
  );
}

interface RouteContentAnimatorProps {
  pathname: string;
  prevPathRef: MutableRefObject<string>;
  lastFocusedPathRef: MutableRefObject<string>;
}

function RouteContentAnimator({
  pathname,
  prevPathRef,
  lastFocusedPathRef,
}: RouteContentAnimatorProps) {
  const { phase: introPhase, revealTick, markWorkspaceReady } = useWorkspaceIntro();
  const contentRef = useRef<HTMLDivElement>(null);

  // Sub-pages outside /dashboard report ready immediately when their lazy chunk finishes mounting
  useEffect(() => {
    if (pathname !== '/dashboard') {
      markWorkspaceReady(true);
    }
  }, [pathname, markWorkspaceReady]);

  // 60fps directional enter (0ms exit delay) + coordinated post-intro stagger
  useGSAP(
    () => {
      const container = contentRef.current;
      if (!container) return;

      const prevPath = prevPathRef.current;
      const dir = getRouteDirection(prevPath, pathname);
      prevPathRef.current = pathname;

      if (introPhase === 'active') return;

      const mm = gsap.matchMedia();
      mm.add(FULL_MOTION_QUERY, () => {
        const isReveal = introPhase === 'revealing' || prevPath === pathname;
        const enterX = isReveal || dir === 0 ? 0 : dir * 18;
        const enterY = isReveal || dir === 0 ? 10 : 0;

        gsap.fromTo(
          container,
          { x: enterX, y: enterY, opacity: 0 },
          {
            x: 0,
            y: 0,
            opacity: 1,
            duration: isReveal ? 0.34 : 0.26,
            ease: MOTION_EASE_OUT,
            overwrite: 'auto',
            clearProps: 'transform,willChange',
          }
        );

        const staggerItems = container.querySelectorAll('[data-motion="stagger"]');
        if (staggerItems.length > 0) {
          gsap.fromTo(
            staggerItems,
            { y: 12, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.28,
              stagger: 0.045,
              delay: 0.03,
              ease: MOTION_EASE_OUT,
              overwrite: 'auto',
              clearProps: 'transform,willChange',
            }
          );
        }
      });
    },
    { dependencies: [pathname, revealTick], scope: contentRef }
  );

  // Programmatic focus routing strictly on internal route transitions once intro is idle
  useEffect(() => {
    if (introPhase !== 'idle') return;
    if (lastFocusedPathRef.current === pathname) return;

    lastFocusedPathRef.current = pathname;
    const heading = contentRef.current?.querySelector('h1');
    if (heading instanceof HTMLElement) {
      if (!heading.hasAttribute('tabindex')) {
        heading.setAttribute('tabindex', '-1');
      }
      heading.focus({ preventScroll: true });
    }
  }, [pathname, introPhase, lastFocusedPathRef]);

  return (
    <div ref={contentRef} className="route-transition-stage">
      <Outlet />
    </div>
  );
}

export default function RouteTransitionStage() {
  const location = useLocation();
  const prevPathRef = useRef<string>(location.pathname);
  const lastFocusedPathRef = useRef<string>(location.pathname);

  return (
    <Suspense fallback={<StageFallback />}>
      <RouteContentAnimator
        key={location.pathname}
        pathname={location.pathname}
        prevPathRef={prevPathRef}
        lastFocusedPathRef={lastFocusedPathRef}
      />
    </Suspense>
  );
}
