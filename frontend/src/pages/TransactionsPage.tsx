import { useState, Fragment, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Edit2, Trash2, Download, Search, Check, ChevronDown, Loader2, CheckCircle2 } from 'lucide-react';
import { Listbox, Transition } from '@headlessui/react';
import { transactionApi, categoryApi } from '../services/api.service';
import { useAuth } from '../hooks/useAuth';
import { useExchangeRate } from '../hooks/useExchangeRate';
import { useTranslation } from '../hooks/useTranslation';
import { useWorkspaceIntro } from '../hooks/useWorkspaceIntro';
import { gsap, useGSAP, MOTION_EASE_OUT, FULL_MOTION_QUERY, prefersReducedMotion } from '../lib/motion';
import {
  formatAmountForInput,
  isoToLocalDateInput,
  localDateInputToIso,
  sanitizeCurrencyInput,
  toCanonicalVnd,
} from '../lib/dateAndCurrency';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import ModalDialog from '../components/ui/ModalDialog';
import QueryErrorState from '../components/ui/QueryErrorState';
import CategoryIcon from '../components/ui/CategoryIcon';

const txSchema = z.object({
  amount: z.number().positive('Số tiền phải lớn hơn 0'),
  type: z.enum(['INCOME', 'EXPENSE']),
  categoryId: z.string().min(1, 'Vui lòng chọn danh mục'),
  note: z.string().max(500).optional(),
  date: z.string().min(1, 'Vui lòng chọn ngày'),
});

type TxForm = z.infer<typeof txSchema>;

export default function TransactionsPage() {
  const { user } = useAuth();
  const { t, language: activeLang } = useTranslation();
  const { usdToVnd, formatWithCurrency } = useExchangeRate();
  const { phase: introPhase } = useWorkspaceIntro();
  const qc = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const [showModal, setShowModal] = useState(() => searchParams.get('new') === '1');
  const [editTx, setEditTx] = useState<any>(null);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'loading' | 'success'>('idle');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [newTxId, setNewTxId] = useState<string | null>(null);
  const [amountInput, setAmountInput] = useState('');
  const [amountModified, setAmountModified] = useState(false);

  const indicatorRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);
  const toastRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<number | undefined>(undefined);

  const filters = useMemo(() => {
    const rawType = searchParams.get('type');
    const type = rawType === 'INCOME' || rawType === 'EXPENSE' ? rawType : '';
    const categoryId = searchParams.get('category') ?? '';
    const search = searchParams.get('q') ?? '';
    const rawPage = Number(searchParams.get('page'));
    const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
    return { type, categoryId, search, page };
  }, [searchParams]);

  const updateFilters = (
    patch: Partial<{ type: string; categoryId: string; search: string; page: number }>,
    replace = false
  ) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (patch.type !== undefined) {
          if (patch.type) next.set('type', patch.type);
          else next.delete('type');
        }
        if (patch.categoryId !== undefined) {
          if (patch.categoryId) next.set('category', patch.categoryId);
          else next.delete('category');
        }
        if (patch.search !== undefined) {
          if (patch.search) next.set('q', patch.search);
          else next.delete('q');
        }
        if (patch.page !== undefined) {
          if (patch.page > 1) next.set('page', String(patch.page));
          else next.delete('page');
        }
        return next;
      },
      { replace }
    );
  };

  const currency = (user?.settings?.currency ?? 'VND') as 'USD' | 'VND';
  const fmt = (n: number) => formatWithCurrency(n, currency);

  // Clean up ?new=1 param without affecting browser back history
  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.delete('new');
          return next;
        },
        { replace: true }
      );
    }
  }, [searchParams, setSearchParams]);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== undefined) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = undefined;
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== undefined) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['transactions', filters],
    queryFn: () => transactionApi.getAll({
      ...filters,
      type: filters.type || undefined,
      categoryId: filters.categoryId || undefined,
      search: filters.search || undefined,
      limit: 15,
    }),
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: categoryApi.getAll,
  });
  const categories = useMemo(() => categoriesData?.data ?? [], [categoriesData]);

  const { register, handleSubmit, reset, setValue, control, formState: { errors } } =
    useForm<TxForm>({
      resolver: zodResolver(txSchema),
      defaultValues: { type: 'EXPENSE', categoryId: '', date: isoToLocalDateInput() },
    });

  const currentType = useWatch({ control, name: 'type' });
  const currentCategory = useWatch({ control, name: 'categoryId' });
  const currentAmount = useWatch({ control, name: 'amount' });

  const filteredCategories = useMemo(
    () => categories.filter((c: any) => c.type === currentType),
    [categories, currentType]
  );

  // Keep selected category valid when categories load or transaction type switches
  useEffect(() => {
    if (filteredCategories.length > 0) {
      const exists = filteredCategories.some((c: any) => c.id === currentCategory);
      if (!exists) {
        setValue('categoryId', filteredCategories[0].id);
      }
    }
  }, [currentType, filteredCategories, currentCategory, setValue]);

  const isDialogOpen = showModal && introPhase === 'idle';

  // Animate segmented pill indicator inside modal without touching CSS color interpolation
  useGSAP(
    () => {
      const el = indicatorRef.current;
      if (!el) return;
      const targetX = currentType === 'INCOME' ? 100 : 0;

      if (!isDialogOpen || !wasOpenRef.current || prefersReducedMotion()) {
        gsap.set(el, { xPercent: targetX });
      } else {
        gsap.to(el, {
          xPercent: targetX,
          duration: 0.22,
          ease: MOTION_EASE_OUT,
          overwrite: 'auto',
        });
      }
      wasOpenRef.current = isDialogOpen;
    },
    { dependencies: [currentType, isDialogOpen] }
  );

  // Toast entrance
  useGSAP(
    () => {
      const el = toastRef.current;
      if (!toastMessage || !el) return;
      const mm = gsap.matchMedia();
      mm.add(FULL_MOTION_QUERY, () => {
        gsap.fromTo(
          el,
          { y: 16, scale: 0.96, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.22, ease: MOTION_EASE_OUT, overwrite: 'auto', clearProps: 'transform,willChange' }
        );
      });
    },
    { dependencies: [toastMessage] }
  );

  const closeModal = () => {
    setShowModal(false);
    setEditTx(null);
    setSubmitStatus('idle');
    setAmountInput('');
    setAmountModified(false);
    reset({ type: 'EXPENSE', categoryId: '', date: isoToLocalDateInput() });
  };

  const createMutation = useMutation({
    mutationFn: (payload: TxForm) =>
      transactionApi.create({ ...payload, date: localDateInputToIso(payload.date) }),
    onSuccess: (res: any) => {
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['stats'] });
      qc.invalidateQueries({ queryKey: ['budgets'] });
      setNewTxId(res.transaction?.id ?? null);
      setSubmitStatus('success');
      triggerToast(t('tx.successAdd'));
      setTimeout(() => {
        closeModal();
      }, 450);
      setTimeout(() => setNewTxId(null), 2500);
    },
    onError: (error: any) => {
      setSubmitStatus('idle');
      setSubmitError(error.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại.');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data: payload }: { id: string; data: Partial<TxForm> }) =>
      transactionApi.update(id, {
        ...payload,
        ...(payload.date && { date: localDateInputToIso(payload.date) }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['stats'] });
      qc.invalidateQueries({ queryKey: ['budgets'] });
      setSubmitStatus('success');
      triggerToast(t('tx.successUpdate'));
      setTimeout(() => {
        closeModal();
      }, 450);
    },
    onError: (error: any) => {
      setSubmitStatus('idle');
      setSubmitError(error.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: transactionApi.delete,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['stats'] });
      qc.invalidateQueries({ queryKey: ['budgets'] });
      setDeleteTarget(null);
      triggerToast(t('tx.successDelete'));
    },
  });

  const openCreate = () => {
    setSubmitError(null);
    setSubmitStatus('idle');
    setEditTx(null);
    setAmountInput('');
    setAmountModified(false);
    const defaultCat = categories.find((c: any) => c.type === 'EXPENSE')?.id ?? '';
    reset({ type: 'EXPENSE', categoryId: defaultCat, date: isoToLocalDateInput() });
    setShowModal(true);
  };

  const openEdit = (tx: any) => {
    setSubmitError(null);
    setSubmitStatus('idle');
    setEditTx(tx);
    const initialDisplay = formatAmountForInput(tx.amount, currency, usdToVnd);
    const initialNumeric = currency === 'USD'
      ? Number((tx.amount / usdToVnd).toFixed(2))
      : tx.amount;
    setAmountInput(initialDisplay);
    setAmountModified(false);
    reset({
      amount: initialNumeric,
      type: tx.type,
      categoryId: tx.categoryId,
      note: tx.note ?? '',
      date: isoToLocalDateInput(tx.date),
    });
    setShowModal(true);
  };

  const onSubmit = (formData: TxForm) => {
    setSubmitStatus('loading');
    setSubmitError(null);

    const timeoutTimer = setTimeout(() => {
      setSubmitStatus((curr) => {
        if (curr === 'loading') {
          setSubmitError(t('tx.slowNetwork'));
          return 'idle';
        }
        return curr;
      });
    }, 8000);

    const canonicalVnd = toCanonicalVnd(
      formData.amount,
      currency,
      usdToVnd,
      editTx?.amount,
      amountModified
    );

    const normalizedPayload: TxForm = {
      ...formData,
      amount: canonicalVnd,
    };

    if (editTx) {
      updateMutation.mutate({ id: editTx.id, data: normalizedPayload }, { onSettled: () => clearTimeout(timeoutTimer) });
    } else {
      createMutation.mutate(normalizedPayload, { onSettled: () => clearTimeout(timeoutTimer) });
    }
  };

  const handleExport = async () => {
    try {
      const blob = await transactionApi.exportCSV({
        type: filters.type || undefined,
        categoryId: filters.categoryId || undefined,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `transactions-${Date.now()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      triggerToast(t('common.loadErrorTitle'));
    }
  };

  const transactions = data?.data ?? [];
  const meta = data?.meta;
  const selectedFilterCategory = categories.find((c: any) => c.id === filters.categoryId);

  return (
    <div>
      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        open={!!deleteTarget}
        title={t('tx.confirmDelete')}
        description={t('dialog.deleteTxDesc')}
        confirmLabel={t('dialog.deleteBtn')}
        cancelLabel={t('dialog.keepBtn')}
        isPending={deleteMutation.isPending}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          ref={toastRef}
          role="status"
          aria-live="polite"
          className="glass-toast"
        >
          <CheckCircle2 size={18} style={{ color: 'var(--color-success)' }} aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6" data-motion="stagger" style={{ flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 id="tx-page-title" style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800 }}>{t('tx.title')}</h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--color-text-secondary)', fontSize: '0.9rem', fontVariantNumeric: 'tabular-nums' }}>
            {isError ? '—' : `${meta?.total ?? 0} ${t('tx.count')}`}
          </p>
        </div>
        <div className="flex gap-3">
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleExport} id="export-csv-btn">
            <Download size={16} aria-hidden="true" /> {t('tx.exportCsv')}
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={openCreate} id="add-transaction-btn">
            <Plus size={16} aria-hidden="true" /> {t('tx.addTx')}
          </button>
        </div>
      </div>

      {/* Filters (Pill group + Headless UI Listbox — synced to URL) */}
      <div className="card mb-4" data-motion="stagger">
        <div className="card-body" style={{ padding: '1rem 1.25rem' }}>
          <div className="flex gap-3 items-center" style={{ flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: '1 1 220px' }}>
              <Search size={16} aria-hidden="true" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
              <input
                className="form-input"
                style={{ paddingLeft: '2.25rem' }}
                placeholder={t('tx.searchPlaceholder')}
                aria-label={t('tx.searchPlaceholder')}
                value={filters.search}
                onChange={(e) => updateFilters({ search: e.target.value, page: 1 }, true)}
                id="transaction-search"
              />
            </div>

            <div className="filter-pill-group" role="group" aria-label={t('tx.type')} id="filter-type">
              {[
                { val: '', label: t('tx.all') },
                { val: 'INCOME', label: t('tx.income') },
                { val: 'EXPENSE', label: t('tx.expense') },
              ].map((opt) => (
                <button
                  key={opt.val || 'all'}
                  type="button"
                  aria-pressed={filters.type === opt.val}
                  className={`filter-pill${filters.type === opt.val ? ' active' : ''}`}
                  onClick={() => updateFilters({ type: opt.val, page: 1 })}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div style={{ minWidth: 200, position: 'relative' }}>
              <Listbox
                value={filters.categoryId}
                onChange={(val) => updateFilters({ categoryId: val, page: 1 })}
              >
                <div style={{ position: 'relative' }}>
                  <Listbox.Button className="form-input flex justify-between items-center" id="filter-category">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {selectedFilterCategory ? (
                        <>
                          <CategoryIcon icon={selectedFilterCategory.icon} categoryName={selectedFilterCategory.name} size={15} />
                          <span>{selectedFilterCategory.name}</span>
                        </>
                      ) : (
                        t('tx.allCategories')
                      )}
                    </span>
                    <ChevronDown size={15} style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} aria-hidden="true" />
                  </Listbox.Button>
                  <Transition as={Fragment} leave="transition ease-in duration-100" leaveFrom="opacity-100" leaveTo="opacity-0" enter="listbox-enter">
                    <Listbox.Options className="listbox-options">
                      <Listbox.Option
                        value=""
                        className={({ active, selected }) => `listbox-option ${active ? 'active' : ''} ${selected ? 'selected' : ''}`}
                      >
                        {({ selected }) => (
                          <>
                            <span style={{ flex: 1 }}>{t('tx.allCategories')}</span>
                            {selected && <Check size={15} aria-hidden="true" />}
                          </>
                        )}
                      </Listbox.Option>
                      {categories.map((c: any) => (
                        <Listbox.Option
                          key={c.id}
                          value={c.id}
                          className={({ active, selected }) => `listbox-option ${active ? 'active' : ''} ${selected ? 'selected' : ''}`}
                        >
                          {({ selected }) => (
                            <>
                              <span style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <CategoryIcon icon={c.icon} categoryName={c.name} size={15} />
                                <span>{c.name}</span>
                              </span>
                              {selected && <Check size={15} aria-hidden="true" />}
                            </>
                          )}
                        </Listbox.Option>
                      ))}
                    </Listbox.Options>
                  </Transition>
                </div>
              </Listbox>
            </div>
          </div>
        </div>
      </div>

      {/* Container-Query Responsive Table */}
      <div className="card" data-motion="stagger">
        <div className="table-container" tabIndex={0} role="region" aria-labelledby="tx-page-title">
          <table className="data-table tx-responsive-table" id="transactions-table">
            <caption className="sr-only">{t('tx.title')}</caption>
            <thead>
              <tr>
                <th>{t('tx.date')}</th>
                <th>{t('tx.category')}</th>
                <th>{t('tx.type')}</th>
                <th>{t('tx.note')}</th>
                <th style={{ textAlign: 'right' }}>{t('tx.amount')}</th>
                <th style={{ textAlign: 'center' }}>{t('tx.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {isError ? (
                <tr className="table-state-row">
                  <td colSpan={6} style={{ padding: '1.25rem' }}>
                    <QueryErrorState onRetry={() => refetch()} />
                  </td>
                </tr>
              ) : isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="table-state-row">
                    <td colSpan={6} style={{ padding: '0.85rem 1rem' }}>
                      <div className="skeleton-row" style={{ width: i % 2 === 0 ? '90%' : '75%' }} />
                    </td>
                  </tr>
                ))
              ) : transactions.length === 0 ? (
                <tr className="table-state-row">
                  <td colSpan={6}>
                    <div className="empty-state"><p>{t('tx.notFound')}</p></div>
                  </td>
                </tr>
              ) : (
                transactions.map((tx: any) => (
                  <tr key={tx.id} className={tx.id === newTxId ? 'highlight-new' : ''}>
                    <td data-label={t('tx.date')} style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                      {new Date(tx.date).toLocaleDateString(activeLang === 'en' ? 'en-US' : 'vi-VN')}
                    </td>
                    <td data-label={t('tx.category')}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}>
                        <CategoryIcon icon={tx.category?.icon} categoryName={tx.category?.name} size={16} />
                        <span>{tx.category?.name}</span>
                      </span>
                    </td>
                    <td data-label={t('tx.type')}>
                      <span className={`badge ${tx.type === 'INCOME' ? 'badge-income' : 'badge-expense'}`}>
                        {tx.type === 'INCOME' ? t('tx.income') : t('tx.expense')}
                      </span>
                    </td>
                    <td data-label={t('tx.note')} style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>
                      {tx.note || '—'}
                    </td>
                    <td
                      data-label={t('tx.amount')}
                      style={{
                        textAlign: 'right', fontWeight: 700, fontVariantNumeric: 'tabular-nums',
                        color: tx.type === 'INCOME' ? 'var(--color-success)' : 'var(--color-danger)',
                      }}
                    >
                      {tx.type === 'INCOME' ? '+' : '-'}{fmt(tx.amount)}
                    </td>
                    <td data-label={t('tx.actions')} style={{ textAlign: 'center' }}>
                      <div className="flex gap-2 items-center" style={{ justifyContent: 'center' }}>
                        <button type="button" className="btn btn-ghost btn-sm icon-action-btn" onClick={() => openEdit(tx)} aria-label={t('tx.editTx')}>
                          <Edit2 size={14} aria-hidden="true" />
                        </button>
                        <button type="button" className="btn btn-danger btn-sm icon-action-btn" onClick={() => setDeleteTarget(tx)} aria-label={t('dialog.deleteBtn')}>
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {meta && meta.totalPages > 1 && !isError && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', padding: '1rem', borderTop: '1px solid var(--color-border)', flexWrap: 'wrap' }}>
            {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                aria-current={p === filters.page ? 'page' : undefined}
                className={`btn btn-sm ${p === filters.page ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => updateFilters({ page: p })}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Native Create / Edit Modal Dialog (Bottom sheet on mobile; waits for introPhase === 'idle' on ?new=1) */}
      <ModalDialog
        open={isDialogOpen}
        onClose={closeModal}
        title={editTx ? t('tx.editTx') : t('tx.newTxTitle')}
        closeDisabled={submitStatus === 'loading'}
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="modal-body">
            {submitError && (
              <div role="alert" style={{ padding: '0.75rem', backgroundColor: 'var(--color-expense-soft)', color: 'var(--color-danger)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}>
                {submitError}
              </div>
            )}

            {/* Segmented Control */}
            <div className="form-group">
              <label className="form-label">{t('tx.type')}</label>
              <div style={{ position: 'relative', display: 'flex', padding: 4, background: 'var(--color-bg)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                <div
                  ref={indicatorRef}
                  aria-hidden="true"
                  className={`tx-type-indicator ${currentType === 'INCOME' ? 'is-income' : 'is-expense'}`}
                />
                <button
                  type="button"
                  aria-pressed={currentType === 'EXPENSE'}
                  onClick={() => setValue('type', 'EXPENSE')}
                  style={{
                    flex: 1, position: 'relative', zIndex: 2, padding: '0.65rem 1rem',
                    border: 'none', background: 'transparent', cursor: 'pointer',
                    fontWeight: 700, fontSize: '0.9rem',
                    color: currentType === 'EXPENSE' ? '#ffffff' : 'var(--color-text-secondary)',
                    transition: 'color 0.2s ease',
                  }}
                  id="tx-type-expense"
                >
                  {t('tx.expense')}
                </button>

                <button
                  type="button"
                  aria-pressed={currentType === 'INCOME'}
                  onClick={() => setValue('type', 'INCOME')}
                  style={{
                    flex: 1, position: 'relative', zIndex: 2, padding: '0.65rem 1rem',
                    border: 'none', background: 'transparent', cursor: 'pointer',
                    fontWeight: 700, fontSize: '0.9rem',
                    color: currentType === 'INCOME' ? '#ffffff' : 'var(--color-text-secondary)',
                    transition: 'color 0.2s ease',
                  }}
                  id="tx-type-income"
                >
                  {t('tx.income')}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="tx-amount">{t('tx.amount')} ({currency})</label>
              <Controller
                name="amount"
                control={control}
                render={({ field: { onChange } }) => (
                  <input
                    type="text"
                    inputMode={currency === 'USD' ? 'decimal' : 'numeric'}
                    className={`form-input${errors.amount ? ' error' : ''}`}
                    placeholder={currency === 'USD' ? '0.00' : '0'}
                    id="tx-amount"
                    value={amountInput}
                    onChange={(e) => {
                      const { display, numeric } = sanitizeCurrencyInput(e.target.value, currency);
                      setAmountInput(display);
                      setAmountModified(true);
                      onChange(numeric);
                    }}
                  />
                )}
              />
              {currency === 'USD' && currentAmount > 0 && (
                <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--color-text-secondary)', fontVariantNumeric: 'tabular-nums' }}>
                  {t('common.usdEquivHint')}{' '}
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(
                    toCanonicalVnd(currentAmount, currency, usdToVnd, editTx?.amount, amountModified)
                  )}{' '}
                  (1 USD = {Math.round(usdToVnd).toLocaleString('vi-VN')} ₫)
                </p>
              )}
              {errors.amount && <span className="form-error">{errors.amount.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="tx-category">{t('tx.category')} ({currentType === 'EXPENSE' ? t('tx.expense') : t('tx.income')})</label>
              <Controller
                control={control}
                name="categoryId"
                render={({ field: { value, onChange } }) => (
                  <Listbox value={value} onChange={onChange}>
                    <div style={{ position: 'relative' }}>
                      <Listbox.Button className={`form-input flex justify-between items-center${errors.categoryId ? ' error' : ''}`} id="tx-category">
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
                        <ChevronDown size={16} style={{ color: 'var(--color-text-muted)' }} aria-hidden="true" />
                      </Listbox.Button>
                      <Transition as={Fragment} leave="transition ease-in duration-100" leaveFrom="opacity-100" leaveTo="opacity-0" enter="listbox-enter">
                        <Listbox.Options className="listbox-options">
                          {filteredCategories.map((c: any) => (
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
                    </div>
                  </Listbox>
                )}
              />
              {errors.categoryId && <span className="form-error">{errors.categoryId.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="tx-date">{t('tx.date')}</label>
              <input {...register('date')} type="date" className={`form-input${errors.date ? ' error' : ''}`} id="tx-date" />
              {errors.date && <span className="form-error">{errors.date.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="tx-note">{t('tx.optionalNote')}</label>
              <input {...register('note')} className="form-input" placeholder={t('tx.note')} id="tx-note" />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={closeModal} disabled={submitStatus === 'loading'}>
              {t('tx.cancel')}
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitStatus !== 'idle'}
              id="tx-submit"
              style={{ minWidth: 120 }}
            >
              {submitStatus === 'idle' && <span>{editTx ? t('tx.update') : t('tx.save')}</span>}
              {submitStatus === 'loading' && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Loader2 className="animate-spin" size={16} aria-hidden="true" /> {t('tx.saving')}
                </span>
              )}
              {submitStatus === 'success' && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle2 size={16} aria-hidden="true" /> {t('tx.saved')}
                </span>
              )}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
