import { useEffect, useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { TrendingUp, TrendingDown, Wallet, AlertTriangle, AlertCircle, Calendar, ChevronDown, Plus } from 'lucide-react';
import { statsApi, transactionApi, budgetApi } from '../services/api.service';
import { useAuth } from '../hooks/useAuth';
import { useExchangeRate } from '../hooks/useExchangeRate';
import { useTranslation } from '../hooks/useTranslation';
import { useWorkspaceIntro } from '../hooks/useWorkspaceIntro';
import { getMonthRangeIso } from '../lib/dateAndCurrency';
import AnimatedNumber from '../components/Dashboard/AnimatedNumber';
import MonthYearPickerModal from '../components/Dashboard/MonthYearPickerModal';
import QueryErrorState from '../components/ui/QueryErrorState';
import CategoryIcon from '../components/ui/CategoryIcon';

const CHART_COLORS = ['#1D2B53', '#059669', '#C99A3B', '#DC2626', '#3B82F6', '#0D9488', '#8A96A8'];

export default function DashboardPage() {
  const { user } = useAuth();
  const { t, language: activeLang } = useTranslation();
  const { markWorkspaceReady } = useWorkspaceIntro();
  const { formatWithCurrency } = useExchangeRate();
  const [searchParams, setSearchParams] = useSearchParams();
  const currency = (user?.settings?.currency ?? 'VND') as 'USD' | 'VND';
  const fmt = (n: number) => formatWithCurrency(n, currency);

  const now = useMemo(() => new Date(), []);
  const selectedMonth = useMemo(() => {
    const raw = Number(searchParams.get('month'));
    return Number.isInteger(raw) && raw >= 1 && raw <= 12 ? raw : now.getMonth() + 1;
  }, [searchParams, now]);

  const selectedYear = useMemo(() => {
    const raw = Number(searchParams.get('year'));
    return Number.isInteger(raw) && raw >= 2000 && raw <= 2100 ? raw : now.getFullYear();
  }, [searchParams, now]);

  const recentFilter = useMemo(() => {
    const raw = searchParams.get('type');
    return raw === 'INCOME' || raw === 'EXPENSE' ? raw : '';
  }, [searchParams]);

  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const updatePeriodParams = (m: number, y: number) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('month', String(m));
      next.set('year', String(y));
      return next;
    });
  };

  const updateFilterParam = (nextType: '' | 'INCOME' | 'EXPENSE') => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (nextType) next.set('type', nextType);
      else next.delete('type');
      return next;
    });
  };

  // Compute local-timezone ISO From (00:00:00.000) and To (23:59:59.999) boundaries
  const { from, to } = useMemo(
    () => getMonthRangeIso(selectedYear, selectedMonth),
    [selectedYear, selectedMonth]
  );

  const {
    data: summary,
    isLoading: loadingSummary,
    isError: summaryError,
    refetch: refetchSummary,
  } = useQuery({
    queryKey: ['stats', 'summary', from, to],
    queryFn: () => statsApi.getSummary({ from, to }),
  });

  useEffect(() => {
    if (!loadingSummary) {
      markWorkspaceReady(true);
    }
  }, [loadingSummary, markWorkspaceReady]);

  const {
    data: byCategory,
    isLoading: loadingByCategory,
    isError: byCategoryError,
    refetch: refetchByCategory,
  } = useQuery({
    queryKey: ['stats', 'by-category', from, to],
    queryFn: () => statsApi.getByCategory({ from, to, type: 'EXPENSE' }),
  });

  const {
    data: timeline,
    isLoading: loadingTimeline,
    isError: timelineError,
    refetch: refetchTimeline,
  } = useQuery({
    queryKey: ['stats', 'timeline', from, to],
    queryFn: () => statsApi.getTimeline({ from, to, interval: 'month' }),
  });

  const {
    data: recentTx,
    isLoading: loadingRecent,
    isError: recentError,
    refetch: refetchRecent,
  } = useQuery({
    queryKey: ['transactions', 'recent', recentFilter],
    queryFn: () => transactionApi.getAll({
      limit: 5,
      page: 1,
      ...(recentFilter ? { type: recentFilter } : {}),
    }),
  });

  const { data: budgetData } = useQuery({
    queryKey: ['budgets', selectedMonth, selectedYear],
    queryFn: () => budgetApi.getAll({ month: selectedMonth, year: selectedYear }),
  });

  const alertThreshold = user?.settings?.alertThreshold ?? 0.8;

  const budgetAlerts = useMemo(() => {
    const all = budgetData?.data ?? [];
    const over = all.filter((b: any) => b.percent >= 100);
    const near = all.filter((b: any) => b.percent >= alertThreshold * 100 && b.percent < 100);
    return [...over, ...near];
  }, [budgetData, alertThreshold]);

  const pieData = useMemo(() =>
    (byCategory?.data ?? []).slice(0, 7).map((item: any) => ({
      name: item.category?.name ?? t('dashboard.other'),
      value: item.total,
      percentage: item.percentage,
    })),
    [byCategory, t]
  );

  // Month Display String
  const monthNamesEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const monthDisplay = activeLang === 'en'
    ? `${monthNamesEn[selectedMonth - 1]} ${selectedYear}`
    : `${t('dashboard.month')} ${selectedMonth}/${selectedYear}`;

  return (
    <div>
      {/* Month/Year Picker Dialog */}
      <MonthYearPickerModal
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        selectedMonth={selectedMonth}
        selectedYear={selectedYear}
        onChange={updatePeriodParams}
      />

      {/* Budget Alerts */}
      {budgetAlerts.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
          {budgetAlerts.map((b: any) => {
            const isOver = b.percent >= 100;
            return (
              <div
                key={b.id}
                className="budget-alert"
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.75rem',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  border: `1px solid ${isOver ? 'rgba(220,38,38,0.3)' : 'rgba(217,119,6,0.3)'}`,
                  backgroundColor: isOver ? 'var(--color-expense-soft)' : 'var(--color-warning-soft)',
                }}
              >
                <span className="category-icon-chip" style={{ background: 'var(--color-bg-card)' }}>
                  <CategoryIcon icon={b.category?.icon} categoryName={b.category?.name} size={16} />
                </span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                    {isOver
                      ? <AlertCircle size={14} style={{ color: 'var(--color-danger)', flexShrink: 0 }} aria-hidden="true" />
                      : <AlertTriangle size={14} style={{ color: 'var(--color-warning)', flexShrink: 0 }} aria-hidden="true" />
                    }
                    <span style={{
                      fontSize: '0.85rem', fontWeight: 700,
                      color: isOver ? 'var(--color-danger)' : 'var(--color-warning)',
                    }}>
                      {isOver ? t('dashboard.budgetOverLimit') : t('dashboard.budgetNearLimit')}
                    </span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                      {b.category?.name} — {b.percent}%
                    </span>
                  </div>
                  <div style={{ height: 4, backgroundColor: 'var(--color-border)', borderRadius: 99 }}>
                    <div style={{
                      height: '100%',
                      width: `${Math.min(b.percent, 100)}%`,
                      borderRadius: 99,
                      backgroundColor: isOver ? 'var(--color-danger)' : 'var(--color-warning)',
                      transition: 'width 0.6s ease',
                    }} />
                  </div>
                </div>
                <span style={{
                  fontSize: '0.8rem', fontWeight: 700, whiteSpace: 'nowrap',
                  fontVariantNumeric: 'tabular-nums',
                  color: isOver ? 'var(--color-danger)' : 'var(--color-warning)',
                }}>
                  {fmt(b.spent)} / {fmt(b.monthlyLimit)}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Header with Date Picker & Quick Add CTA */}
      <div className="flex items-center justify-between mb-8" style={{ flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800 }}>{t('dashboard.title')}</h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
            {t('nav.appSubtitle')}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setIsPickerOpen(true)}
            className="btn btn-ghost btn-sm"
            style={{
              background: 'var(--color-bg-card)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-primary)',
              fontWeight: 700,
              padding: '0.52rem 1rem',
            }}
            id="date-picker-trigger"
          >
            <Calendar size={15} style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
            <span>{monthDisplay}</span>
            <ChevronDown size={14} style={{ color: 'var(--color-text-muted)' }} aria-hidden="true" />
          </button>

          <Link to="/transactions?new=1" className="btn btn-primary btn-sm" id="dashboard-add-tx">
            <Plus size={15} aria-hidden="true" />
            <span>{t('tx.addTx')}</span>
          </Link>
        </div>
      </div>

      {/* Stats Cards with Honest Error State */}
      {summaryError ? (
        <div className="mb-6">
          <QueryErrorState onRetry={() => refetchSummary()} />
        </div>
      ) : (
        <div className="grid-3 mb-6">
          <div className="stat-card interactive-card" data-motion="stagger">
            <span className="label">{t('dashboard.totalIncome')}</span>
            <span className="amount income">
              {loadingSummary ? '—' : <AnimatedNumber value={summary?.totalIncome ?? 0} formatter={fmt} />}
            </span>
            <div className="flex items-center gap-2" style={{ fontSize: '0.8rem', color: 'var(--color-success)' }}>
              <TrendingUp size={14} aria-hidden="true" /> {t('dashboard.incomeThisMonth')}
            </div>
          </div>

          <div className="stat-card interactive-card" data-motion="stagger">
            <span className="label">{t('dashboard.totalExpense')}</span>
            <span className="amount expense">
              {loadingSummary ? '—' : <AnimatedNumber value={summary?.totalExpense ?? 0} formatter={fmt} />}
            </span>
            <div className="flex items-center gap-2" style={{ fontSize: '0.8rem', color: 'var(--color-danger)' }}>
              <TrendingDown size={14} aria-hidden="true" /> {t('dashboard.expenseThisMonth')}
            </div>
          </div>

          <div className="stat-card interactive-card" data-motion="stagger">
            <span className="label">{t('dashboard.balance')}</span>
            <span className="amount" style={{
              color: (summary?.balance ?? 0) >= 0 ? 'var(--color-success)' : 'var(--color-danger)'
            }}>
              {loadingSummary ? '—' : <AnimatedNumber value={summary?.balance ?? 0} formatter={fmt} />}
            </span>
            <div className="flex items-center gap-2" style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
              <Wallet size={14} aria-hidden="true" /> {t('dashboard.incomeMinusExpense')}
            </div>
          </div>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid-2 mb-6">
        {/* Pie Chart */}
        <div className="card" data-motion="stagger">
          <div className="card-body">
            <h3 style={{ margin: '0 0 1rem', fontSize: '1rem', fontWeight: 700 }}>
              {t('dashboard.expenseByCategory')}
            </h3>
            {byCategoryError ? (
              <QueryErrorState compact onRetry={() => refetchByCategory()} />
            ) : loadingByCategory ? (
              <div style={{ padding: '2rem 0', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div className="skeleton-row" style={{ width: '80%' }} />
                <div className="skeleton-row" style={{ width: '65%' }} />
                <div className="skeleton-row" style={{ width: '75%' }} />
              </div>
            ) : pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100}
                    dataKey="value" paddingAngle={2}>
                    {pieData.map((_: any, i: number) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: any) => fmt(Number(value ?? 0))} />
                  <Legend formatter={(value) => <span style={{ fontSize: '0.8rem' }}>{value}</span>} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state" style={{ padding: '3rem 1rem' }}>
                <p style={{ margin: 0 }}>{t('dashboard.noExpenseData')}</p>
              </div>
            )}
          </div>
        </div>

        {/* Bar Chart */}
        <div className="card" data-motion="stagger">
          <div className="card-body">
            <h3 style={{ margin: '0 0 1rem', fontSize: '1rem', fontWeight: 700 }}>
              {t('dashboard.incomeVsExpenseTrend')}
            </h3>
            {timelineError ? (
              <QueryErrorState compact onRetry={() => refetchTimeline()} />
            ) : loadingTimeline ? (
              <div style={{ padding: '2rem 0', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div className="skeleton-row" style={{ width: '85%' }} />
                <div className="skeleton-row" style={{ width: '70%' }} />
                <div className="skeleton-row" style={{ width: '60%' }} />
              </div>
            ) : (timeline?.data?.length ?? 0) > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={timeline?.data ?? []} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="period" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : `${v}`} />
                  <Tooltip formatter={(value: any) => fmt(Number(value ?? 0))} />
                  <Legend />
                  <Bar dataKey="income" name={t('dashboard.incomeLabel')} fill="#059669" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense" name={t('dashboard.expenseLabel')} fill="#DC2626" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state" style={{ padding: '3rem 1rem' }}>
                <p style={{ margin: 0 }}>{t('dashboard.noData')}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Transactions with Quick Filter Pills */}
      <div className="card" data-motion="stagger">
        <div className="card-body">
          <div className="flex items-center justify-between mb-4" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>{t('dashboard.recentTransactions')}</h3>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <div className="filter-pill-group" role="group" aria-label={t('tx.type')}>
                {(
                  [
                    { key: '', label: t('tx.all') },
                    { key: 'INCOME', label: t('tx.income') },
                    { key: 'EXPENSE', label: t('tx.expense') },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key || 'all'}
                    type="button"
                    aria-pressed={recentFilter === item.key}
                    className={`filter-pill${recentFilter === item.key ? ' active' : ''}`}
                    onClick={() => updateFilterParam(item.key)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <Link to="/transactions" style={{ color: 'var(--color-primary)', fontSize: '0.875rem', textDecoration: 'none', fontWeight: 600 }}>
                {t('dashboard.viewAll')}
              </Link>
            </div>
          </div>

          {recentError ? (
            <QueryErrorState compact onRetry={() => refetchRecent()} />
          ) : loadingRecent ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="skeleton-row" style={{ width: idx % 2 === 0 ? '92%' : '78%' }} />
              ))}
            </div>
          ) : (recentTx?.data?.length ?? 0) === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <p style={{ margin: 0 }}>{t('dashboard.noTransactions')}</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {recentTx?.data?.map((tx: any) => (
                <div key={tx.id} className="transaction-row" style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '0.75rem 0.5rem', borderBottom: '1px solid var(--color-border)',
                  gap: '0.75rem',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                    <span className="category-icon-chip">
                      <CategoryIcon icon={tx.category?.icon} categoryName={tx.category?.name} size={16} />
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: '0.9rem' }}>{tx.category?.name}</p>
                      <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--color-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {new Date(tx.date).toLocaleDateString(activeLang === 'en' ? 'en-US' : 'vi-VN')}
                        {tx.note ? ` · ${tx.note}` : ''}
                      </p>
                    </div>
                  </div>
                  <span style={{
                    fontWeight: 700, fontSize: '0.95rem', fontVariantNumeric: 'tabular-nums', flexShrink: 0,
                    color: tx.type === 'INCOME' ? 'var(--color-success)' : 'var(--color-danger)',
                  }}>
                    {tx.type === 'INCOME' ? '+' : '-'}{fmt(tx.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
