import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ArrowLeftRight,
  PiggyBank,
  Coins,
  Settings,
  LogOut,
  Wallet,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../hooks/useTranslation';

export default function Sidebar() {
  const { user, logout, theme, toggleTheme, updateSettings } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const currentCurrency = (user?.settings?.currency ?? 'VND') as 'VND' | 'USD';

  const navItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: t('nav.dashboard') },
    { to: '/transactions', icon: ArrowLeftRight, label: t('nav.transactions') },
    { to: '/budgets', icon: PiggyBank, label: t('nav.budgets') },
    { to: '/exchange-rates', icon: Coins, label: t('nav.exchangeRates') },
    { to: '/settings', icon: Settings, label: t('nav.settings') },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleCurrencyToggle = async () => {
    const next = currentCurrency === 'VND' ? 'USD' : 'VND';
    try {
      await updateSettings({ currency: next });
    } catch {
      // Ignore transient failure
    }
  };

  return (
    <aside className="sidebar" aria-label="Main navigation">
      {/* Logo */}
      <div className="sidebar-logo">
        <h1>
          <Wallet size={20} aria-hidden="true" />
          {t('nav.appName')}
        </h1>
        <p className="sidebar-subtitle">{t('nav.appSubtitle')}</p>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <Icon size={18} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Quick toggles + User info + Logout */}
      <div className="sidebar-footer">
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.9rem' }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={toggleTheme}
            style={{ flex: 1, fontSize: '0.75rem', padding: '0.4rem 0.6rem' }}
            aria-label={theme === 'dark' ? t('settings.themeLight') : t('settings.themeDark')}
          >
            {theme === 'dark' ? <Sun size={14} aria-hidden="true" /> : <Moon size={14} aria-hidden="true" />}
            <span>{theme === 'dark' ? t('settings.themeLight') : t('settings.themeDark')}</span>
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={handleCurrencyToggle}
            style={{ flex: 1, fontSize: '0.75rem', padding: '0.4rem 0.6rem', fontVariantNumeric: 'tabular-nums' }}
            aria-label={t('settings.currencyTitle')}
          >
            <span>{currentCurrency === 'VND' ? 'VND ₫' : 'USD $'}</span>
          </button>
        </div>

        <div className="sidebar-user">
          <div className="sidebar-avatar" aria-hidden="true">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <p className="sidebar-user-name">{user?.name}</p>
            <p className="sidebar-user-email">{user?.email}</p>
          </div>
        </div>
        <button type="button" className="nav-item" onClick={handleLogout} style={{ margin: '0.25rem 0 0', width: '100%' }}>
          <LogOut size={16} aria-hidden="true" />
          {t('nav.logout')}
        </button>
      </div>
    </aside>
  );
}
