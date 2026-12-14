import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wallet, ArrowRight, Sun, Moon } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useExchangeRate } from '../hooks/useExchangeRate';
import { useTranslation } from '../hooks/useTranslation';
import { gsap, useGSAP, MOTION_EASE_OUT, FULL_MOTION_QUERY } from '../lib/motion';

type OrbitKey = 'flow' | 'budget' | 'rate';

export default function LandingPage() {
  const { isAuthenticated, theme, toggleTheme } = useAuth();
  const { usdToVnd, isError: fxError } = useExchangeRate();
  const { t } = useTranslation();
  const [activeOrbit, setActiveOrbit] = useState<OrbitKey>('flow');
  const heroSectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL_MOTION_QUERY, () => {
        gsap.fromTo(
          '.hero-arch-dome',
          { scale: 0.985, opacity: 0.96 },
          {
            scale: 1,
            opacity: 1,
            transformOrigin: '50% 100%',
            duration: 0.34,
            ease: MOTION_EASE_OUT,
            clearProps: 'transform,willChange',
          }
        );

        const cards = heroSectionRef.current?.querySelectorAll('.orbit-mini-card');
        if (cards && cards.length > 0) {
          gsap.fromTo(
            cards,
            { y: 8 },
            {
              y: 0,
              duration: 0.28,
              stagger: 0.04,
              delay: 0.05,
              ease: MOTION_EASE_OUT,
              clearProps: 'transform,willChange',
            }
          );
        }
      });
    },
    { scope: heroSectionRef }
  );

  const authNavDestinations = [
    { to: '/dashboard', label: t('nav.dashboard') },
    { to: '/transactions', label: t('nav.transactions') },
    { to: '/budgets', label: t('nav.budgets') },
    { to: '/exchange-rates', label: t('nav.exchangeRates') },
    { to: '/settings', label: t('nav.settings') },
  ];

  const guestAnchors = [
    { href: '#hero', label: t('landing.navOverview') },
    { href: '#quy-dao', label: t('landing.navOrbits') },
    { href: '#thong-tin', label: t('landing.navModules') },
  ];

  const orbitHighlights: Record<OrbitKey, string> = {
    flow: t('landing.orbitDescFlow'),
    budget: t('landing.orbitDescBudget'),
    rate: t('landing.orbitDescRate'),
  };

  const formattedLiveRate = `${Math.round(usdToVnd).toLocaleString('vi-VN')} ₫`;

  const orbitCards: Array<{ key: OrbitKey; label: string; metric: string; badge: string }> = [
    { key: 'flow', label: t('landing.chipCashflow'), metric: '+14.25M ₫', badge: t('common.sampleLabel') },
    { key: 'budget', label: t('landing.chipBudget'), metric: t('landing.budgetSafeMetric'), badge: t('common.sampleLabel') },
    {
      key: 'rate',
      label: t('landing.chipExchange'),
      metric: formattedLiveRate,
      badge: fxError ? t('common.sampleLabel') : t('landing.rateLiveTag'),
    },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--color-bg)', color: 'var(--color-text-primary)' }}>
      {/* Top Navigation Bar */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          background: 'color-mix(in srgb, var(--color-bg-card) 88%, transparent)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            padding: '0.75rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          {/* Brand */}
          <a
            href="#hero"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.55rem',
              textDecoration: 'none',
              color: 'var(--color-text-primary)',
              fontWeight: 700,
              fontSize: '1.05rem',
              flexShrink: 0,
            }}
          >
            <span
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: 'var(--color-primary)',
                color: 'var(--color-primary-contrast)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Wallet size={17} aria-hidden="true" />
            </span>
            <span>{t('nav.appName')}</span>
          </a>

          {/* Center Navigation: Authenticated sees app routes; guests see honest in-page anchors */}
          <nav aria-label={t('landing.navOverview')} className="landing-nav-pills">
            {isAuthenticated
              ? authNavDestinations.map((item) => (
                  <Link key={item.to} to={item.to} className="landing-nav-pill">
                    {item.label}
                  </Link>
                ))
              : guestAnchors.map((item) => (
                  <a key={item.href} href={item.href} className="landing-nav-pill">
                    {item.label}
                  </a>
                ))}
          </nav>

          {/* Right Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
            <button
              type="button"
              className="btn btn-ghost icon-action-btn"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? t('settings.themeLight') : t('settings.themeDark')}
              style={{ width: 40, height: 40, padding: 0, borderRadius: '50%' }}
            >
              {theme === 'dark' ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
            </button>

            {isAuthenticated ? (
              <Link to="/dashboard" className="btn btn-primary" style={{ minHeight: 40, padding: '0.5rem 1.15rem', whiteSpace: 'nowrap' }}>
                <span>{t('landing.openDashboard')}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost landing-header-login" style={{ minHeight: 40, padding: '0.45rem 0.95rem', whiteSpace: 'nowrap' }}>
                  {t('landing.loginBtn')}
                </Link>
                <Link to="/register" className="btn btn-primary" style={{ minHeight: 40, padding: '0.45rem 1.05rem', whiteSpace: 'nowrap' }}>
                  <span>{t('landing.registerBtn')}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section: Astral Paper & Deep Celestial Indigo Backdrop + Arch Portal */}
      <section
        id="hero"
        ref={heroSectionRef}
        className="landing-hero"
      >
        <svg
          viewBox="0 0 800 800"
          aria-hidden="true"
          className="landing-hero-orbit"
        >
          <g className="orbit-ring-slow">
            <circle cx="400" cy="400" r="350" fill="none" stroke="currentColor" strokeWidth="0.9" strokeDasharray="5 11" />
            <circle cx="400" cy="50" r="4.5" fill="var(--color-accent)" />
            <circle cx="400" cy="400" r="275" fill="none" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 9" />
            <circle cx="675" cy="400" r="3.5" fill="currentColor" />
          </g>
        </svg>

        <div
          style={{
            position: 'relative',
            zIndex: 10,
            maxWidth: 1200,
            margin: '0 auto',
            padding: '2.5rem 1.25rem 0',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          {/* Frosted-Blur Arch / Dome */}
          <div className="hero-arch-dome">
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '0.28rem 0.9rem',
                borderRadius: '999px',
                border: '1px solid var(--color-border)',
                background: 'var(--color-bg-card)',
                color: 'var(--color-text-secondary)',
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              {t('landing.heroEyebrow')}
            </span>

            <h1
              style={{
                margin: 0,
                fontSize: 'clamp(2.05rem, 4vw, 2.75rem)',
                fontWeight: 800,
                lineHeight: 1.15,
                color: 'var(--color-text-primary)',
              }}
            >
              {t('nav.appName')}
            </h1>

            <p
              style={{
                margin: 0,
                maxWidth: 440,
                fontSize: '0.96rem',
                lineHeight: 1.6,
                color: 'var(--color-text-secondary)',
              }}
            >
              {t('landing.heroSubtitle')}
            </p>

            {/* Primary & Secondary Hero Actions */}
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.65rem', paddingTop: '0.25rem' }}>
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" className="btn btn-primary" style={{ minHeight: 42, padding: '0.6rem 1.5rem' }}>
                    <span>{t('landing.openDashboard')}</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  <a
                    href="#thong-tin"
                    className="btn btn-ghost"
                    style={{ minHeight: 42, padding: '0.6rem 1.35rem', background: 'var(--color-bg-card)' }}
                  >
                    {t('landing.exploreFeatures')}
                  </a>
                </>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary" style={{ minHeight: 42, padding: '0.6rem 1.45rem' }}>
                    <span>{t('landing.ctaCreateFree')}</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  <Link
                    to="/login"
                    className="btn btn-ghost"
                    style={{ minHeight: 42, padding: '0.6rem 1.35rem', background: 'var(--color-bg-card)' }}
                  >
                    {t('landing.loginBtn')}
                  </Link>
                </>
              )}
            </div>

            {/* 3 Orbital Summary Mini-Cards */}
            <div id="quy-dao" className="orbit-mini-grid">
              {orbitCards.map((item) => {
                const isActive = activeOrbit === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveOrbit(item.key)}
                    className={`orbit-mini-card${isActive ? ' active' : ''}`}
                  >
                    <span
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.35rem',
                        fontSize: '0.75rem',
                        color: 'var(--color-text-secondary)',
                        marginBottom: '0.2rem',
                      }}
                    >
                      <span>{item.label}</span>
                      <span
                        style={{
                          fontSize: '0.66rem',
                          fontWeight: 600,
                          color: 'var(--color-text-muted)',
                        }}
                      >
                        {item.badge}
                      </span>
                    </span>
                    <span
                      style={{
                        display: 'block',
                        fontSize: '0.98rem',
                        fontWeight: 700,
                        color: 'var(--color-text-primary)',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {item.metric}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Info & Feature Cards Section */}
      <section id="thong-tin" style={{ flex: 1, padding: '3rem 1.25rem' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '1rem' }}>
            <div>
              <span
                style={{
                  display: 'block',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: 'var(--color-text-muted)',
                  marginBottom: '0.35rem',
                }}
              >
                {t('landing.featuresEyebrow')}
              </span>
              <h2 style={{ margin: 0, fontSize: '1.7rem', fontWeight: 800 }}>
                {t('landing.featuresTitle')}
              </h2>
            </div>

            <p style={{ margin: 0, maxWidth: 440, fontSize: '0.94rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
              {orbitHighlights[activeOrbit]}
            </p>
          </div>

          <div className="grid-2" style={{ gap: '1.5rem' }}>
            <Link
              to="/budgets"
              className="card interactive-card"
              style={{ textDecoration: 'none', color: 'inherit', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
            >
              <div className="image-frame-outline" style={{ height: 220, overflow: 'hidden', background: '#0F1420' }}>
                <img
                  src="/images/cosmos-budget.jpg"
                  alt={t('landing.featureBudgetTitle')}
                  width={640}
                  height={400}
                  loading="lazy"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>
              <div className="card-body" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.75rem' }}>
                <div>
                  <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.08rem', fontWeight: 700 }}>
                    {t('landing.featureBudgetTitle')}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                    {t('landing.featureBudgetDesc')}
                  </p>
                </div>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                  <span>{t('landing.viewBudgets')}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </span>
              </div>
            </Link>

            <Link
              to="/exchange-rates"
              className="card interactive-card"
              style={{ textDecoration: 'none', color: 'inherit', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
            >
              <div className="image-frame-outline" style={{ height: 220, overflow: 'hidden', background: '#0F1420' }}>
                <img
                  src="/images/cosmos-currency.jpg"
                  alt={t('landing.featureExchangeTitle')}
                  width={640}
                  height={400}
                  loading="lazy"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>
              <div className="card-body" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.75rem' }}>
                <div>
                  <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.08rem', fontWeight: 700 }}>
                    {t('landing.featureExchangeTitle')}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                    {t('landing.featureExchangeDesc')}
                  </p>
                </div>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                  <span>{t('landing.viewExchange')}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          background: 'var(--color-bg-card)',
          borderTop: '1px solid var(--color-border)',
          padding: '1.25rem 1.25rem',
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            fontSize: '0.84rem',
            color: 'var(--color-text-muted)',
          }}
        >
          <span>{t('landing.footerTagline')}</span>
          <div style={{ display: 'flex', gap: '1.25rem' }}>
            <Link to="/login" style={{ color: 'var(--color-text-primary)', textDecoration: 'none', fontWeight: 600 }}>
              {t('landing.loginBtn')}
            </Link>
            <Link to="/register" style={{ color: 'var(--color-text-primary)', textDecoration: 'none', fontWeight: 600 }}>
              {t('landing.registerBtn')}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
