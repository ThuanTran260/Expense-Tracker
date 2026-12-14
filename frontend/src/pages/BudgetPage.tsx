import { useState, Fragment, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2, Edit2, AlertTriangle, Check, ChevronDown, Calendar } from 'lucide-react';
import { Listbox, Transition } from '@headlessui/react';
import { budgetApi, categoryApi } from '../services/api.service';
import { useAuth } from '../hooks/useAuth';
import { useExchangeRate } from '../hooks/useExchangeRate';
import { useTranslation } from '../hooks/useTranslation';
import {
  formatAmountForInput,
  sanitizeCurrencyInput,
  toCanonicalVnd,
} from '../lib/dateAndCurrency';
import MonthYearPickerModal from '../components/Dashboard/MonthYearPickerModal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import ModalDialog from '../components/ui/ModalDialog';
import QueryErrorState from '../components/ui/QueryErrorState';
import CategoryIcon from '../components/ui/CategoryIcon';

const budgetSchema = z.object({
  categoryId: z.string().min(1, 'Vui lòng chọn danh mục'),
  monthlyLimit: z.number().positive('Hạn mức phải lớn hơn 0'),
  month: z.number().int().min(1).max(12),
  year: z.number().int(),
});
type BudgetForm = z.infer<typeof budgetSchema>;

export default function BudgetPage() {
  const { user } = useAuth();
  const { t, language: activeLang } = useTranslation();
  const { usdToVnd, formatWithCurrency } = useExchangeRate();
  const qc = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const [showModal, setShowModal] = useState(false);
  const [editBudget, setEditBudget] = useState<any>(null);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [newBudgetId, setNewBudgetId] = useState<string | null>(null);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [limitInput, setLimitInput] = useState('');
  const [limitModified, setLimitModified] = useState(false);

  const currency = (user?.settings?.currency ?? 'VND') as 'USD' | 'VND';
  const alertThreshold = user?.settings?.alertThreshold ?? 0.8;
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

  const updatePeriodParams = (m: number, y: number) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('month', String(m));
      next.set('year', String(y));
      return next;
    });
  };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['budgets', selectedMonth, selectedYear],
    queryFn: () => budgetApi.getAll({ month: selectedMonth, year: selectedYear }),
  });

  const { data: catData } = useQuery({
    queryKey: ['categories'],
    queryFn: categoryApi.getAll,
  });
  const categories = useMemo(
    () => (catData?.data ?? []).filter((c: any) => c.type === 'EXPENSE'),
    [catData]
  );

  const { handleSubmit, reset, control, formState: { errors, isSubmitting } } =
    useForm<BudgetForm>({
      resolver: zodResolver(budgetSchema),
      defaultValues: { month: selectedMonth, year: selectedYear, categoryId: '', monthlyLimit: 0 },
    });

  const watchedLimit = useWatch({ control, name: 'monthlyLimit' });

  const closeModal = () => {
    setShowModal(false);
    setEditBudget(null);
    setLimitInput('');
    setLimitModified(false);
    reset({ month: selectedMonth, year: selectedYear, categoryId: '', monthlyLimit: 0 });
  };

  const openCreateModal = () => {
    setSubmitError(null);
    setEditBudget(null);
    setLimitInput('');
    setLimitModified(false);
    reset({ month: selectedMonth, year: selectedYear, categoryId: '', monthlyLimit: 0 });
    setShowModal(true);
  };

  const openEditModal = (budget: any) => {
    setSubmitError(null);
    setEditBudget(budget);
    const initialDisplay = formatAmountForInput(budget.monthlyLimit, currency, usdToVnd);
    const initialNumeric = currency === 'USD'
      ? Number((budget.monthlyLimit / usdToVnd).toFixed(2))
      : budget.monthlyLimit;
    setLimitInput(initialDisplay);
    setLimitModified(false);
    reset({
      categoryId: budget.categoryId,
      monthlyLimit: initialNumeric,
      month: budget.month ?? selectedMonth,
      year: budget.year ?? selectedYear,
    });
    setShowModal(true);
  };

  const createMutation = useMutation({
    mutationFn: budgetApi.create,
    onSuccess: (res: any) => {
      qc.invalidateQueries({ queryKey: ['budgets'] });
      setNewBudgetId(res.budget?.id ?? null);
      closeModal();
      setTimeout(() => setNewBudgetId(null), 2500);
    },
    onError: (error: any) => {
      setSubmitError(error.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại.');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, monthlyLimit }: { id: string; monthlyLimit: number }) =>
      budgetApi.update(id, { monthlyLimit }),
    onSuccess: (res: any) => {
      qc.invalidateQueries({ queryKey: ['budgets'] });
      setNewBudgetId(res.budget?.id ?? editBudget?.id ?? null);
      closeModal();
      setTimeout(() => setNewBudgetId(null), 2500);
    },
    onError: (error: any) => {
      setSubmitError(error.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => budgetApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['budgets'] });
      setDeleteTarget(null);
    },
  });

  const budgets = useMemo(() => data?.data ?? [], [data]);

  const summary = useMemo(() => {
    const totalLimit = budgets.reduce((sum: number, b: any) => sum + Number(b.monthlyLimit || 0), 0);
    const totalSpent = budgets.reduce((sum: number, b: any) => sum + Number(b.spent || 0), 0);
    const percent = totalLimit > 0 ? Math.round((totalSpent / totalLimit) * 100) : 0;
    return { totalLimit, totalSpent, remaining: Math.max(0, totalLimit - totalSpent), percent };
  }, [budgets]);

  const getProgressClass = (percent: number) => {
    if (percent >= 100) return 'danger';
    if (percent >= alertThreshold * 100) return 'warning';
    return 'safe';
  };

  const monthNamesEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const monthDisplay = activeLang === 'en'
    ? `${monthNamesEn[selectedMonth - 1]} ${selectedYear}`
    : `${t('dashboard.month')} ${selectedMonth}/${selectedYear}`;

  const yearOptions = [2024, 2025, 2026, 2027, 2028];

  const onFormSubmit = (formData: BudgetForm) => {
    const canonicalLimitVnd = toCanonicalVnd(
      formData.monthlyLimit,
      currency,
      usdToVnd,
      editBudget?.monthlyLimit,
      limitModified
    );

    if (editBudget) {
      updateMutation.mutate({ id: editBudget.id, monthlyLimit: canonicalLimitVnd });
    } else {
      createMutation.mutate({ ...formData, monthlyLimit: canonicalLimitVnd });
    }
  };

  const isMutating = isSubmitting || createMutation.isPending || updateMutation.isPending;

  return (
    <div>
      <MonthYearPickerModal
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        selectedMonth={selectedMonth}
        selectedYear={selectedYear}
        onChange={updatePeriodParams}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title={t('budget.confirmDelete')}
        description={t('dialog.deleteBudgetDesc')}
        confirmLabel={t('dialog.deleteBtn')}
        cancelLabel={t('dialog.keepBtn')}
        isPending={deleteMutation.isPending}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Header */}
      <div className="flex items-center justify-between mb-6" data-motion="stagger" style={{ flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800 }}>{t('budget.title')}</h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
            {t('budget.subtitle')}
          </p>
        </div>
        <div className="flex gap-3 items-center" style={{ flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setIsPickerOpen(true)}
            style={{ background: 'var(--color-bg-card)', color: 'var(--color-text-primary)', fontWeight: 700 }}
            id="budget-period-picker"
          >
            <Calendar size={15} aria-hidden="true" />
            <span>{monthDisplay}</span>
            <ChevronDown size={14} style={{ color: 'var(--color-text-muted)' }} aria-hidden="true" />
          </button>

          <button type="button" className="btn btn-primary btn-sm" onClick={openCreateModal} id="add-budget-btn">
            <Plus size={16} aria-hidden="true" /> {t('budget.addBudget')}
          </button>
        </div>
      </div>

      {/* Monthly Overview Card */}
      {budgets.length > 0 && !isError && (
        <div className="card mb-6" data-motion="stagger">
          <div className="card-body">
            <div className="grid-3 mb-4">
              <div>
                <span style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-text-secondary)' }}>
                  {t('budget.totalSpent')}
                </span>
                <p style={{ margin: '0.35rem 0 0', fontSize: '1.45rem', fontWeight: 800, fontVariantNumeric: 'tabular-nums', color: 'var(--color-text-primary)' }}>
                  {fmt(summary.totalSpent)}
                </p>
              </div>
              <div>
                <span style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-text-secondary)' }}>
                  {t('budget.totalLimit')}
                </span>
                <p style={{ margin: '0.35rem 0 0', fontSize: '1.45rem', fontWeight: 800, fontVariantNumeric: 'tabular-nums', color: 'var(--color-primary)' }}>
                  {fmt(summary.totalLimit)}
                </p>
              </div>
              <div>
                <span style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-text-secondary)' }}>
                  {t('budget.overallUsage')}
                </span>
                <p style={{
                  margin: '0.35rem 0 0',
                  fontSize: '1.45rem',
                  fontWeight: 800,
                  fontVariantNumeric: 'tabular-nums',
                  color: getProgressClass(summary.percent) === 'danger'
                    ? 'var(--color-danger)'
                    : getProgressClass(summary.percent) === 'warning'
                    ? 'var(--color-warning)'
                    : 'var(--color-success)',
                }}>
                  {summary.percent}%
                </p>
              </div>
            </div>
            <div className="progress-bar">
              <div
                className={`progress-fill ${getProgressClass(summary.percent)}`}
                style={{ width: `${Math.min(summary.percent, 100)}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Budget Cards */}
      {isError ? (
        <QueryErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="spinner" style={{ margin: '0 auto' }} />
        </div>
      ) : budgets.length === 0 ? (
        <div className="empty-state">
          <p>{t('budget.noBudgets')}</p>
          <button type="button" className="btn btn-primary mt-4" onClick={openCreateModal}>
            <Plus size={16} aria-hidden="true" /> {t('budget.addBudget')}
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {budgets.map((budget: any) => {
            const progressClass = getProgressClass(budget.percent);
            const isOver = budget.percent >= 100;
            const isWarning = budget.percent >= alertThreshold * 100 && !isOver;

            return (
              <div key={budget.id} className={`card ${budget.id === newBudgetId ? 'highlight-new' : ''}`}>
                <div className="card-body">
                  <div className="flex items-center justify-between mb-3" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
                    <div className="flex items-center gap-3" style={{ flexWrap: 'wrap' }}>
                      <span className="category-icon-chip">
                        <CategoryIcon icon={budget.category?.icon} categoryName={budget.category?.name} size={17} />
                      </span>
                      <div>
                        <p style={{ margin: 0, fontWeight: 700 }}>{budget.category?.name}</p>
                        <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--color-text-muted)', fontVariantNumeric: 'tabular-nums' }}>
                          {t('budget.spent')}: {fmt(budget.spent)} / {fmt(budget.monthlyLimit)}
                        </p>
                      </div>
                      {(isOver || isWarning) && (
                        <div style={{
                          display: 'flex', alignItems: 'center', gap: '0.25rem',
                          color: isOver ? 'var(--color-danger)' : 'var(--color-warning)',
                          fontSize: '0.8rem', fontWeight: 600,
                        }}>
                          <AlertTriangle size={14} aria-hidden="true" />
                          {isOver ? t('budget.overLimit') : `${t('budget.nearThreshold')} (${budget.percent}%)`}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span style={{
                        fontSize: '1.1rem', fontWeight: 800, fontVariantNumeric: 'tabular-nums',
                        color: progressClass === 'danger' ? 'var(--color-danger)' :
                          progressClass === 'warning' ? 'var(--color-warning)' : 'var(--color-success)',
                      }}>
                        {budget.percent}%
                      </span>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm icon-action-btn"
                        onClick={() => openEditModal(budget)}
                        aria-label={t('budget.editBudget')}
                      >
                        <Edit2 size={14} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm icon-action-btn"
                        onClick={() => setDeleteTarget(budget)}
                        aria-label={t('dialog.deleteBtn')}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="progress-bar">
                    <div
                      className={`progress-fill ${progressClass}`}
                      style={{ width: `${Math.min(budget.percent, 100)}%` }}
                    />
                  </div>

                  <div className="flex justify-between mt-2" style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', fontVariantNumeric: 'tabular-nums' }}>
                    <span>{t('budget.remaining')}: {budget.remaining > 0 ? fmt(budget.remaining) : '0'}</span>
                    <span>{t('budget.monthlyLimit')}: {fmt(budget.monthlyLimit)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Native Dialog Modal */}
      <ModalDialog
        open={showModal}
        onClose={closeModal}
        title={editBudget ? t('budget.editBudget') : t('budget.addBudget')}
        closeDisabled={isMutating}
      >
        <form onSubmit={handleSubmit(onFormSubmit)}>
          <div className="modal-body">
            {submitError && (
              <div role="alert" style={{ padding: '0.75rem', backgroundColor: 'var(--color-expense-soft)', color: 'var(--color-danger)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}>
                {submitError}
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="budget-category">{t('budget.selectCategory')}</label>
              <Controller
                control={control}
                name="categoryId"
                render={({ field: { value, onChange } }) => (
                  <Listbox value={value} onChange={onChange} disabled={!!editBudget}>
                    <div style={{ position: 'relative' }}>
                      <Listbox.Button
                        className={`form-input flex justify-between items-center${errors.categoryId ? ' error' : ''}`}
                        id="budget-category"
                        style={editBudget ? { opacity: 0.75, cursor: 'not-allowed' } : undefined}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: value ? 'inherit' : 'var(--color-text-muted)' }}>
                          {value ? (
                            <>
                              <CategoryIcon
                                icon={categories.find((c: any) => c.id === value)?.icon}
                                categoryName={categories.find((c: any) => c.id === value)?.name}
                                size={15}
                              />
                              <span>{categories.find((c: any) => c.id === value)?.name ?? ''}</span>
                            </>
                          ) : (
                            t('tx.selectCategory')
                          )}
                        </span>
                        {!editBudget && <ChevronDown size={16} style={{ color: 'var(--color-text-muted)' }} aria-hidden="true" />}
                      </Listbox.Button>
                      {!editBudget && (
                        <Transition as={Fragment} leave="transition ease-in duration-100" leaveFrom="opacity-100" leaveTo="opacity-0" enter="listbox-enter">
                          <Listbox.Options className="listbox-options">
                            {categories.map((c: any) => (
                              <Listbox.Option key={c.id} value={c.id} className={({ active, selected }) => `listbox-option ${active ? 'active' : ''} ${selected ? 'selected' : ''}`}>
                                {({ selected }) => (
                                  <>
                                    <span style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                      <CategoryIcon icon={c.icon} categoryName={c.name} size={15} />
                                      <span>{c.name}</span>
                                    </span>
                                    {selected && <Check size={16} aria-hidden="true" />}
                                  </>
                                )}
                              </Listbox.Option>
                            ))}
                          </Listbox.Options>
                        </Transition>
                      )}
                    </div>
                  </Listbox>
                )}
              />
              {errors.categoryId && <span className="form-error">{errors.categoryId.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="budget-limit">{t('budget.monthlyLimit')} ({currency})</label>
              <Controller
                name="monthlyLimit"
                control={control}
                render={({ field: { onChange } }) => (
                  <input
                    type="text"
                    inputMode={currency === 'USD' ? 'decimal' : 'numeric'}
                    className={`form-input${errors.monthlyLimit ? ' error' : ''}`}
                    placeholder={currency === 'USD' ? '0.00' : '0'}
                    id="budget-limit"
                    value={limitInput}
                    onChange={(e) => {
                      const { display, numeric } = sanitizeCurrencyInput(e.target.value, currency);
                      setLimitInput(display);
                      setLimitModified(true);
                      onChange(numeric);
                    }}
                  />
                )}
              />
              {currency === 'USD' && watchedLimit > 0 && (
                <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--color-text-secondary)', fontVariantNumeric: 'tabular-nums' }}>
                  {t('common.usdEquivHint')}{' '}
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(
                    toCanonicalVnd(watchedLimit, currency, usdToVnd, editBudget?.monthlyLimit, limitModified)
                  )}{' '}
                  (1 USD = {Math.round(usdToVnd).toLocaleString('vi-VN')} ₫)
                </p>
              )}
              {errors.monthlyLimit && <span className="form-error">{errors.monthlyLimit.message}</span>}
            </div>

            {!editBudget && (
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">{t('dashboard.month')}</label>
                  <Controller
                    control={control}
                    name="month"
                    render={({ field: { value, onChange } }) => (
                      <Listbox value={value} onChange={onChange}>
                        <div style={{ position: 'relative' }}>
                          <Listbox.Button className="form-input flex justify-between items-center">
                            <span>{t('dashboard.month')} {value}</span>
                            <ChevronDown size={15} style={{ color: 'var(--color-text-muted)' }} aria-hidden="true" />
                          </Listbox.Button>
                          <Transition as={Fragment} leave="transition ease-in duration-100" leaveFrom="opacity-100" leaveTo="opacity-0" enter="listbox-enter">
                            <Listbox.Options className="listbox-options">
                              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                                <Listbox.Option key={m} value={m} className={({ active, selected }) => `listbox-option ${active ? 'active' : ''} ${selected ? 'selected' : ''}`}>
                                  {({ selected }) => (
                                    <>
                                      <span style={{ flex: 1 }}>{t('dashboard.month')} {m}</span>
                                      {selected && <Check size={15} aria-hidden="true" />}
                                    </>
                                  )}
                                </Listbox.Option>
                              ))}
                            </Listbox.Options>
                          </Transition>
                        </div>
                      </Listbox>
                    )}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('budget.monthYear')}</label>
                  <Controller
                    control={control}
                    name="year"
                    render={({ field: { value, onChange } }) => (
                      <Listbox value={value} onChange={onChange}>
                        <div style={{ position: 'relative' }}>
                          <Listbox.Button className="form-input flex justify-between items-center">
                            <span>{value}</span>
                            <ChevronDown size={15} style={{ color: 'var(--color-text-muted)' }} aria-hidden="true" />
                          </Listbox.Button>
                          <Transition as={Fragment} leave="transition ease-in duration-100" leaveFrom="opacity-100" leaveTo="opacity-0" enter="listbox-enter">
                            <Listbox.Options className="listbox-options">
                              {yearOptions.map((y) => (
                                <Listbox.Option key={y} value={y} className={({ active, selected }) => `listbox-option ${active ? 'active' : ''} ${selected ? 'selected' : ''}`}>
                                  {({ selected }) => (
                                    <>
                                      <span style={{ flex: 1 }}>{y}</span>
                                      {selected && <Check size={15} aria-hidden="true" />}
                                    </>
                                  )}
                                </Listbox.Option>
                              ))}
                            </Listbox.Options>
                          </Transition>
                        </div>
                      </Listbox>
                    )}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={closeModal} disabled={isMutating}>
              {t('tx.cancel')}
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isMutating}
              id="budget-submit"
            >
              {isMutating
                ? t('tx.saving')
                : editBudget
                  ? t('budget.updateBudget')
                  : t('budget.addBudget')}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
