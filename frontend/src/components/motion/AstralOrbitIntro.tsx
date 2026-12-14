import { useEffect, useRef } from 'react';
import { Wallet } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useTranslation } from '../../hooks/useTranslation';
import { useWorkspaceIntro } from '../../hooks/useWorkspaceIntro';
import {
  gsap,
  useGSAP,
  MOTION_EASE_OUT,
  MOTION_EASE_IN_OUT,
  FULL_MOTION_QUERY,
  REDUCED_MOTION_QUERY,
} from '../../lib/motion';

export default function AstralOrbitIntro() {
  const { isLoading: authLoading } = useAuth();
  const { t } = useTranslation();
  const { isIntroVisible, phase, workspaceReady, skipIntro } = useWorkspaceIntro();

  const overlayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const outerRingRef = useRef<SVGCircleElement>(null);
  const innerRingRef = useRef<SVGCircleElement>(null);
  const orbitGroupRef = useRef<SVGGElement>(null);

  useEffect(() => {
    if (!isIntroVisible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        skipIntro();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isIntroVisible, skipIntro]);

  useGSAP(
    () => {
      const overlay = overlayRef.current;
      const stage = stageRef.current;
      if (!overlay || !stage || phase === 'idle') return;

      const mm = gsap.matchMedia();

      mm.add(FULL_MOTION_QUERY, () => {
        if (phase === 'active') {
          gsap.set(overlay, {
            clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)',
            opacity: 1,
          });
          gsap.fromTo(
            stage,
            { y: 10, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.34, ease: MOTION_EASE_OUT, overwrite: 'auto' }
          );

          const rings = [outerRingRef.current, innerRingRef.current].filter(
            (el): el is SVGCircleElement => el !== null
          );
          for (const circle of rings) {
            const r = Number(circle.getAttribute('r') ?? 56);
            const circumference = 2 * Math.PI * r;
            gsap.set(circle, {
              strokeDasharray: `${circumference}`,
              strokeDashoffset: circumference,
            });
            gsap.to(circle, {
              strokeDashoffset: 0,
              duration: 0.7,
              ease: MOTION_EASE_OUT,
            });
          }

          if (orbitGroupRef.current) {
            gsap.to(orbitGroupRef.current, {
              rotation: 22,
              duration: 2.2,
              ease: 'none',
              transformOrigin: '50% 50%',
            });
          }
        } else if (phase === 'revealing') {
          gsap.to(stage, {
            scale: 0.94,
            opacity: 0,
            duration: 0.22,
            ease: MOTION_EASE_OUT,
            overwrite: 'auto',
          });
          gsap.fromTo(
            overlay,
            { clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)' },
            {
              clipPath: 'inset(0% 0% 100% 0% round 0px 0px 36px 36px)',
              duration: 0.42,
              ease: MOTION_EASE_IN_OUT,
              overwrite: 'auto',
            }
          );
        }
      });

      mm.add(REDUCED_MOTION_QUERY, () => {
        if (phase === 'active') {
          gsap.set(overlay, { opacity: 1, clipPath: 'none' });
          gsap.set(stage, { opacity: 1, scale: 1, y: 0 });
        } else if (phase === 'revealing') {
          gsap.to(overlay, {
            opacity: 0,
            duration: 0.15,
            ease: 'power1.out',
            overwrite: 'auto',
          });
        }
      });
    },
    { dependencies: [phase], scope: overlayRef }
  );

  if (!isIntroVisible) return null;

  const statusText = authLoading
    ? t('intro.restoringSession')
    : !workspaceReady
      ? t('intro.loadingWorkspace')
      : t('intro.preparingView');

  return (
    <div
      ref={overlayRef}
      role="status"
      aria-live="polite"
      aria-label={t('intro.ariaLabel')}
      className="astral-intro-overlay"
      style={{ pointerEvents: phase === 'revealing' ? 'none' : 'auto' }}
    >
      <div ref={stageRef} className="astral-intro-stage">
        <div className="astral-intro-orbit-wrap">
          <svg
            viewBox="0 0 160 160"
            width={148}
            height={148}
            aria-hidden="true"
            style={{ position: 'absolute', inset: 0 }}
          >
            <g ref={orbitGroupRef}>
              <circle
                ref={outerRingRef}
                cx="80"
                cy="80"
                r="66"
                fill="none"
                stroke="var(--color-primary)"
                strokeOpacity="0.24"
                strokeWidth="1.25"
              />
              <circle
                ref={innerRingRef}
                cx="80"
                cy="80"
                r="48"
                fill="none"
                stroke="var(--color-accent)"
                strokeOpacity="0.72"
                strokeWidth="1.25"
              />
              <circle cx="80" cy="14" r="3.5" fill="var(--color-accent)" />
            </g>
          </svg>

          <div className="astral-intro-emblem" aria-hidden="true">
            <Wallet size={24} />
          </div>
        </div>

        <p style={{ margin: 0, fontSize: '1.35rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--color-text-primary)' }}>
          {t('nav.appName')}
        </p>

        <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--color-text-secondary)', minHeight: '1.4em' }}>
          {statusText}
        </p>

        <button
          type="button"
          className="btn btn-ghost btn-sm astral-intro-skip"
          onClick={skipIntro}
        >
          {t('intro.skipEsc')}
        </button>
      </div>
    </div>
  );
}
