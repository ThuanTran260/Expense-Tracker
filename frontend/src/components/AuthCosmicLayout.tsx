import { useRef } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ArrowLeft, Moon, Sun } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../hooks/useTranslation';
import { gsap, useGSAP, MOTION_EASE_OUT, FULL_MOTION_QUERY } from '../lib/motion';

export default function AuthCosmicLayout() {
  const { theme, toggleTheme } = useAuth();
  const { t } = useTranslation();
  const location = useLocation();
  const slotRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const slot = slotRef.current;
      if (!slot) return;
      const mm = gsap.matchMedia();
      mm.add(FULL_MOTION_QUERY, () => {
        gsap.fromTo(
          slot,
          { y: 12, scale: 0.99, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.28,
            ease: MOTION_EASE_OUT,
            overwrite: 'auto',
            clearProps: 'transform,willChange',
          }
        );
      });
    },
    { dependencies: [location.pathname], scope: slotRef }
  );

  return (
    <div style={{ position: 'relative', minHeight: '100dvh', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflowX: 'hidden', background: '#0F1420' }}>
      {/* Fixed Cosmic Backdrop — stays rock solid when switching /login <-> /register */}
      <img
        src="/images/universe-hero.jpg"
        alt=""
        aria-hidden="true"
        width={1280}
        height={720}
        fetchPriority="high"
        loading="eager"
        style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none', zIndex: 0 }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1,
          background: theme === 'dark' ? 'rgba(15, 20, 32, 0.56)' : 'rgba(29, 43, 83, 0.24)',
        }}
      />

      {/* Subtle SVG Orbit Ring */}
      <svg
        viewBox="0 0 800 800"
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          width: 780,
          height: 780,
          opacity: 0.28,
          pointerEvents: 'none',
          zIndex: 2,
        }}
      >
        <g className="orbit-ring-slow">
          <circle cx="400" cy="400" r="320" fill="none" stroke="#E8EEF8" strokeWidth="1" strokeDasharray="6 10" />
          <circle cx="400" cy="80" r="6" fill="#C99A3B" />
          <circle cx="400" cy="400" r="240" fill="none" stroke="#E8EEF8" strokeWidth="1" strokeDasharray="3 8" />
          <circle cx="640" cy="400" r="4" fill="#E8EEF8" />
        </g>
      </svg>

      {/* Top Utility Bar */}
      <header
        style={{
          position: 'relative',
          zIndex: 10,
          maxWidth: 1200,
          width: '100%',
          margin: '0 auto',
          padding: '1.25rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        <Link
          to="/"
          className="btn btn-ghost"
          style={{
            minHeight: 40,
            padding: '0.45rem 1rem',
            background: 'color-mix(in srgb, var(--color-bg-card) 86%, transparent)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            color: 'var(--color-text-primary)',
          }}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{t('landing.backToIntro')}</span>
        </Link>

        <button
          type="button"
          className="btn btn-ghost icon-action-btn"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? t('settings.themeLight') : t('settings.themeDark')}
          style={{
            width: 40,
            height: 40,
            padding: 0,
            borderRadius: '50%',
            background: 'color-mix(in srgb, var(--color-bg-card) 86%, transparent)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            color: 'var(--color-text-primary)',
          }}
        >
          {theme === 'dark' ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
        </button>
      </header>

      {/* Centered Frosted Card Slot */}
      <main style={{ position: 'relative', zIndex: 10, flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem 1.25rem 3rem' }}>
        <div ref={slotRef} style={{ width: '100%', maxWidth: 440 }}>
          <Outlet />
        </div>
      </main>

      <div style={{ position: 'relative', zIndex: 10 }} />
    </div>
  );
}
