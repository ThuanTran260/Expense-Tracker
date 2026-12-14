import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ArrowLeftRight,
  PiggyBank,
  Coins,
  Settings,
  LogOut,
  Moon,
  Sun,
  Wallet,
} from 'lucide-react';
import Sidebar from './Sidebar';
import RouteTransitionStage from './motion/RouteTransitionStage';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../hooks/useTranslation';

export default function Layout() {
  const navigate = useNavigate();
  const { user, logout, theme, toggleTheme, updateSettings } = useAuth();
  const { t } = useTranslation();

  const currentCurrency = (user?.settings?.currency ?? 'VND') as 'VND' | 'USD';

  const navItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: t('nav.dashboard') },
    { to: '/transactions', icon: ArrowLeftRight, label: t('nav.transactions') },
    { to: '/budgets', icon: PiggyBank, label: t('nav.budgets') },
    { to: '/exchange-rates', icon: Coins, label: t('nav.exchangeRates') },
    { to: '/settings', icon: Settings, label: t('nav.settings') },
  ];

  const handleCurrencyToggle = async () => {
    const next = currentCurrency === 'VND' ? 'USD' : 'VND';
    try {
      await updateSettings({ currency: next });
    } catch {
      // Ignore transient failure
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        {/* Compact Mobile Top Bar (visible <= 768px) */}
        <header className="mobile-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 800, fontSize: '1rem', color: 'var(--color-text-primary)' }}>
            <Wallet size={18} aria-hidden="true" />
            <span>{t('nav.appName')}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm icon-action-btn"
              onClick={handleCurrencyToggle}
              aria-label={t('settings.currencyTitle')}
              style={{ padding: '0.35rem 0.65rem', fontVariantNumeric: 'tabular-nums' }}
            >
              <span>{currentCurrency}</span>
            </button>

            <button
              type="button"
              className="btn btn-ghost btn-sm icon-action-btn"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? t('settings.themeLight') : t('settings.themeDark')}
              style={{ padding: '0.4rem' }}
            >
              {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
            </button>

            <button
              type="button"
              className="btn btn-ghost btn-sm icon-action-btn"
              onClick={handleLogout}
              aria-label={t('nav.logout')}
              style={{ padding: '0.4rem' }}
            >
              <LogOut size={16} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="page-container">
          <RouteTransitionStage />
        </div>
      </main>

      {/* Mobile Bottom Tab Bar (visible <= 768px, 1-thumb primary navigation) */}
      <nav className="mobile-bottom-nav" aria-label={t('nav.appName')}>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `mobile-tab-item${isActive ? ' active' : ''}`}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
