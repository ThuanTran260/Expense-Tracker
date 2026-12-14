import { AlertCircle, RefreshCw } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';

interface QueryErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  compact?: boolean;
}

export default function QueryErrorState({
  title,
  message,
  onRetry,
  compact = false,
}: QueryErrorStateProps) {
  const { t } = useTranslation();

  return (
    <div
      role="alert"
      className={`query-error-card${compact ? ' compact' : ''}`}
    >
      <div className="query-error-icon" aria-hidden="true">
        <AlertCircle size={compact ? 18 : 20} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p className="query-error-title">{title ?? t('common.loadErrorTitle')}</p>
        <p className="query-error-desc">{message ?? t('common.loadErrorDesc')}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={onRetry}
          style={{ flexShrink: 0 }}
        >
          <RefreshCw size={14} aria-hidden="true" />
          <span>{t('common.retry')}</span>
        </button>
      )}
    </div>
  );
}
