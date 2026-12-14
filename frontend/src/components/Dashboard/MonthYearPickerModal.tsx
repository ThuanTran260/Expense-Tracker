import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { gsap, useGSAP, MOTION_EASE_OUT, FULL_MOTION_QUERY } from '../../lib/motion';
import ModalDialog from '../ui/ModalDialog';

interface MonthYearPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedMonth: number; // 1-12
  selectedYear: number;
  onChange: (month: number, year: number) => void;
}

function MonthYearPickerBody({
  onClose,
  selectedMonth,
  selectedYear,
  onChange,
}: Omit<MonthYearPickerModalProps, 'isOpen'>) {
  const { t, tList, language } = useTranslation();
  const [tempYear, setTempYear] = useState(selectedYear);
  const [slideDirection, setSlideDirection] = useState<'left' | 'right'>('right');
  const yearDisplayRef = useRef<HTMLSpanElement>(null);
  const isFirstMountRef = useRef(true);

  useGSAP(
    () => {
      const el = yearDisplayRef.current;
      if (!el) return;
      if (isFirstMountRef.current) {
        isFirstMountRef.current = false;
        return;
      }

      const mm = gsap.matchMedia();
      mm.add(FULL_MOTION_QUERY, () => {
        gsap.fromTo(
          el,
          { x: slideDirection === 'right' ? 16 : -16, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.18, ease: MOTION_EASE_OUT, overwrite: 'auto', clearProps: 'transform,willChange' }
        );
      });
    },
    { dependencies: [tempYear] }
  );

  const now = new Date();
  const currentMonthNum = now.getMonth() + 1;
  const currentYearNum = now.getFullYear();

  const handlePrevYear = () => {
    setSlideDirection('left');
    setTempYear((prev) => prev - 1);
  };

  const handleNextYear = () => {
    setSlideDirection('right');
    setTempYear((prev) => prev + 1);
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (Math.abs(e.deltaY) < 4) return;
    if (e.deltaY > 0) handleNextYear();
    else handlePrevYear();
  };

  const handleSelectMonth = (monthIndex: number) => {
    onChange(monthIndex + 1, tempYear);
    onClose();
  };

  const handleResetToCurrent = () => {
    onChange(currentMonthNum, currentYearNum);
    onClose();
  };

  const rawMonths = tList('dashboard.shortMonths');
  const monthNames =
    rawMonths.length === 12
      ? rawMonths
      : language === 'en'
        ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        : ['Thg 1', 'Thg 2', 'Thg 3', 'Thg 4', 'Thg 5', 'Thg 6', 'Thg 7', 'Thg 8', 'Thg 9', 'Thg 10', 'Thg 11', 'Thg 12'];

  return (
    <div className="modal-body" onWheel={handleWheel}>
      {/* Year Navigator */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.5rem 0.75rem',
          borderRadius: 'var(--radius-md)',
          backgroundColor: 'var(--color-bg)',
          border: '1px solid var(--color-border)',
        }}
      >
        <button
          type="button"
          className="btn btn-ghost btn-sm icon-action-btn"
          onClick={handlePrevYear}
          aria-label={t('dashboard.selectYear')}
          style={{ color: 'var(--color-text-secondary)' }}
        >
          <ChevronLeft size={20} aria-hidden="true" />
        </button>

        <span
          ref={yearDisplayRef}
          style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--color-text-primary)', fontVariantNumeric: 'tabular-nums' }}
        >
          {tempYear}
        </span>

        <button
          type="button"
          className="btn btn-ghost btn-sm icon-action-btn"
          onClick={handleNextYear}
          aria-label={t('dashboard.selectYear')}
          style={{ color: 'var(--color-text-secondary)' }}
        >
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </div>

      {/* Month Grid (3x4) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.6rem' }}>
        {monthNames.map((monthName, idx) => {
          const mNum = idx + 1;
          const isSelected = mNum === selectedMonth && tempYear === selectedYear;
          const isCurrentMonth = mNum === currentMonthNum && tempYear === currentYearNum;

          return (
            <button
              key={idx}
              type="button"
              className="month-picker-cell"
              onClick={() => handleSelectMonth(idx)}
              aria-pressed={isSelected}
              style={{
                padding: '0.7rem 0.25rem',
                borderRadius: 'var(--radius-md)',
                border: isSelected
                  ? '1.5px solid var(--color-primary)'
                  : isCurrentMonth
                    ? '1.5px solid var(--color-accent)'
                    : '1px solid var(--color-border)',
                background: isSelected
                  ? 'var(--color-primary)'
                  : isCurrentMonth
                    ? 'var(--color-primary-light)'
                    : 'transparent',
                color: isSelected ? 'var(--color-primary-contrast)' : 'var(--color-text-primary)',
                fontWeight: isSelected || isCurrentMonth ? 700 : 500,
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              {monthName}
            </button>
          );
        })}
      </div>

      {/* Footer Shortcut */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={handleResetToCurrent}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            fontSize: '0.8rem',
            color: 'var(--color-primary)',
            fontWeight: 600,
          }}
        >
          <RotateCcw size={14} aria-hidden="true" />
          <span>{t('dashboard.currentMonth')} ({currentMonthNum}/{currentYearNum})</span>
        </button>
      </div>
    </div>
  );
}

export default function MonthYearPickerModal({
  isOpen,
  onClose,
  selectedMonth,
  selectedYear,
  onChange,
}: MonthYearPickerModalProps) {
  const { t } = useTranslation();

  return (
    <ModalDialog
      open={isOpen}
      onClose={onClose}
      title={t('dashboard.choosePeriod')}
      maxWidth={400}
    >
      {isOpen && (
        <MonthYearPickerBody
          key={`${selectedYear}-${selectedMonth}`}
          onClose={onClose}
          selectedMonth={selectedMonth}
          selectedYear={selectedYear}
          onChange={onChange}
        />
      )}
    </ModalDialog>
  );
}
