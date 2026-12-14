import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Wallet, Loader2, CheckCircle2, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../hooks/useTranslation';
import { useWorkspaceIntro } from '../hooks/useWorkspaceIntro';

const loginSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { login } = useAuth();
  const { t } = useTranslation();
  const { triggerAuthIntro } = useWorkspaceIntro();
  const navigate = useNavigate();
  const location = useLocation();
  const rawFrom = (location.state as { from?: string } | null)?.from;
  const redirectTo =
    rawFrom &&
    rawFrom.startsWith('/') &&
    !rawFrom.startsWith('//') &&
    rawFrom !== '/login' &&
    rawFrom !== '/register'
      ? rawFrom
      : '/dashboard';
  const [isSuccess, setIsSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } =
    useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginForm) => {
    try {
      await login(data.email, data.password);
      setIsSuccess(true);
      triggerAuthIntro();
      navigate(redirectTo, { replace: true });
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error?.message;
      setError('root', { message: apiMsg || 'Đăng nhập thất bại' });
    }
  };

  return (
    <section className="frosted-auth-card">
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '0.65rem', marginBottom: '1.5rem' }}>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            background: 'var(--color-primary)',
            color: 'var(--color-primary-contrast)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Wallet size={24} aria-hidden="true" />
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-text-primary)' }}>
            {t('landing.loginTitle')}
          </h1>
          <p style={{ margin: '0.35rem 0 0', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
            {t('landing.loginSubtitle')}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {isSuccess && (
          <div style={{
            background: 'var(--color-income-soft)', border: '1px solid rgba(5, 150, 105, 0.3)',
            borderRadius: 10, padding: '0.75rem 1rem', color: 'var(--color-success)',
            fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600,
          }}>
            <CheckCircle2 size={18} aria-hidden="true" /> Đăng nhập thành công! Đang chuyển hướng...
          </div>
        )}

        {errors.root && !isSuccess && (
          <div role="alert" style={{
            background: 'var(--color-expense-soft)', border: '1px solid rgba(220, 38, 38, 0.3)',
            borderRadius: 10, padding: '0.75rem 1rem', color: 'var(--color-danger)', fontSize: '0.875rem',
          }}>
            {errors.root.message}
          </div>
        )}

        <div className="form-group">
          <label className="form-label" htmlFor="login-email">Email</label>
          <input
            {...register('email')}
            type="email"
            autoComplete="email"
            className={`form-input${errors.email ? ' error' : ''}`}
            placeholder="you@example.com"
            id="login-email"
          />
          {errors.email && <span className="form-error">{errors.email.message}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="login-password">Mật khẩu</label>
          <div style={{ position: 'relative' }}>
            <input
              {...register('password')}
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              className={`form-input${errors.password ? ' error' : ''}`}
              placeholder="••••••••"
              id="login-password"
              style={{ paddingRight: '3rem' }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              style={{
                position: 'absolute',
                right: 2,
                top: '50%',
                transform: 'translateY(-50%)',
                width: 40,
                height: 40,
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--color-text-muted)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
            </button>
          </div>
          {errors.password && <span className="form-error">{errors.password.message}</span>}
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-lg w-full"
          disabled={isSubmitting || isSuccess}
          id="login-submit"
          style={{
            marginTop: '0.4rem',
            ...(isSuccess && { background: 'var(--color-success)', color: 'white' }),
          }}
        >
          {isSuccess ? (
            <><CheckCircle2 size={18} aria-hidden="true" /> Thành công!</>
          ) : isSubmitting ? (
            <><Loader2 size={18} className="animate-spin" aria-hidden="true" /> Đang đăng nhập...</>
          ) : (
            <><span>{t('landing.loginBtn')}</span> <ArrowRight size={17} aria-hidden="true" /></>
          )}
        </button>
      </form>

      <footer style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--color-border)', textAlign: 'center', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
        Chưa có tài khoản?{' '}
        <Link to="/register" state={location.state} style={{ color: 'var(--color-primary)', fontWeight: 700, textDecoration: 'none' }}>
          Đăng ký ngay
        </Link>
      </footer>
    </section>
  );
}
