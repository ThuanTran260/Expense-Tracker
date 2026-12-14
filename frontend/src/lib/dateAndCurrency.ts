export type SupportedCurrency = 'VND' | 'USD';

/**
 * Compute local month start/end ISO boundaries:
 * 1st day 00:00:00.000 -> last day 23:59:59.999 in user's local timezone.
 */
export function getMonthRangeIso(year: number, month: number): { from: string; to: string } {
  const from = new Date(year, month - 1, 1, 0, 0, 0, 0).toISOString();
  const to = new Date(year, month, 0, 23, 59, 59, 999).toISOString();
  return { from, to };
}

/**
 * Convert HTML date input ("YYYY-MM-DD") to an ISO string anchored at local noon
 * to avoid UTC-midnight off-by-one-day shifts across timezones.
 */
export function localDateInputToIso(dateStr: string): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
    const [year, month, day] = parts;
    const localDate = new Date(year, month - 1, day, 12, 0, 0, 0);
    if (!Number.isNaN(localDate.getTime())) {
      return localDate.toISOString();
    }
  }
  return new Date().toISOString();
}

/**
 * Format an ISO timestamp or Date into a local "YYYY-MM-DD" string for <input type="date">.
 */
export function isoToLocalDateInput(iso?: string | Date): string {
  const d = iso ? new Date(iso) : new Date();
  if (Number.isNaN(d.getTime())) {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Format a canonical VND database amount for display in the currency input box.
 */
export function formatAmountForInput(
  amountInVnd: number,
  currency: SupportedCurrency,
  usdToVnd: number
): string {
  if (!amountInVnd || amountInVnd <= 0) return '';
  if (currency === 'USD') {
    const safeRate = usdToVnd > 0 ? usdToVnd : 25450;
    return (amountInVnd / safeRate).toFixed(2);
  }
  return Math.round(amountInVnd).toLocaleString('en-US');
}

/**
 * Sanitize user input for VND (integer digits) or USD (up to 2 decimal places),
 * preserving intermediate typing states such as "12." or "12.5".
 */
export function sanitizeCurrencyInput(
  raw: string,
  currency: SupportedCurrency
): { display: string; numeric: number } {
  if (currency === 'VND') {
    const digits = raw.replace(/\D/g, '');
    const numeric = digits ? Number(digits) : 0;
    return {
      display: digits ? numeric.toLocaleString('en-US') : '',
      numeric,
    };
  }

  // Allow digits and at most one decimal point with max 2 fraction digits
  const stripped = raw.replace(/[^\d.]/g, '');
  if (!stripped) {
    return { display: '', numeric: 0 };
  }

  const firstDot = stripped.indexOf('.');
  let cleaned = stripped;
  if (firstDot !== -1) {
    const intPart = stripped.slice(0, firstDot) || '0';
    const fracPart = stripped.slice(firstDot + 1).replace(/\./g, '').slice(0, 2);
    cleaned = `${intPart}.${fracPart}`;
  } else {
    cleaned = stripped.replace(/^0+(?=\d)/, '');
  }

  const numeric = Number.parseFloat(cleaned);
  return {
    display: cleaned,
    numeric: Number.isFinite(numeric) ? numeric : 0,
  };
}

/**
 * Convert entered amount to canonical integer VND for API persistence.
 * If editing an existing record in USD and user did not change the amount field,
 * preserve the original canonical VND amount to prevent exchange-rate drift.
 */
export function toCanonicalVnd(
  enteredAmount: number,
  currency: SupportedCurrency,
  usdToVnd: number,
  originalVnd?: number,
  isModified = true
): number {
  if (currency === 'VND') {
    return Math.round(enteredAmount);
  }
  if (!isModified && typeof originalVnd === 'number' && originalVnd > 0) {
    return originalVnd;
  }
  const safeRate = usdToVnd > 0 ? usdToVnd : 25450;
  return Math.round(enteredAmount * safeRate);
}
