import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Wallet, Loader2, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../hooks/useTranslation';
import { useWorkspaceIntro } from '../hooks/useWorkspaceIntro';

const registerSchema = z.object({
  name: z.string().min(2, 'Tên phải có ít nhất 2 ký tự'),
  email: z.string().email('Email không hợp lệ'),
  password: z
    .string()
    .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
    .regex(/[A-Z]/, 'Phải có ít nhất 1 chữ hoa')
    .regex(/[0-9]/, 'Phải có ít nhất 1 chữ số'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'Mật khẩu xác nhận không khớp',
  path: ['confirmPassword'],
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const { register: authRegister } = useAuth();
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
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } =
    useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (data: RegisterForm) => {
    try {
      await authRegister(data.name, data.email, data.password);
      triggerAuthIntro();
      navigate(redirectTo, { replace: true });
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error?.message;
      setError('root', { message: apiMsg || 'Đăng ký thất bại' });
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
            {t('landing.registerTitle')}
          </h1>
          <p style={{ margin: '0.35rem 0 0', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
            {t('landing.registerSubtitle')}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {errors.root && (
          <div role="alert" style={{
            background: 'var(--color-expense-soft)', border: '1px solid rgba(220, 38, 38, 0.3)',
            borderRadius: 10, padding: '0.75rem 1rem', color: 'var(--color-danger)', fontSize: '0.875rem',
          }}>
            {errors.root.message}
          </div>
        )}

        <div className="form-group">
          <label className="form-label" htmlFor="register-name">Họ và tên</label>
          <input
            {...register('name')}
            autoComplete="name"
            className={`form-input${errors.name ? ' error' : ''}`}
            placeholder="Nguyễn Văn A"
            id="register-name"
          />
          {errors.name && <span className="form-error">{errors.name.message}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="register-email">Email</label>
          <input
            {...register('email')}
            type="email"
            autoComplete="email"
            className={`form-input${errors.email ? ' error' : ''}`}
            placeholder="you@example.com"
            id="register-email"
          />
          {errors.email && <span className="form-error">{errors.email.message}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="register-password">Mật khẩu</label>
          <div style={{ position: 'relative' }}>
            <input
              {...register('password')}
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              className={`form-input${errors.password ? ' error' : ''}`}
              placeholder="••••••••"
              aria-describedby="register-password-hint"
              id="register-password"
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
          <p
            id="register-password-hint"
            style={{ margin: 0, fontSize: '0.78rem', color: 'var(--color-text-secondary)', lineHeight: 1.4 }}
          >
            Ít nhất 8 ký tự, gồm 1 chữ hoa và 1 chữ số.
          </p>
          {errors.password && <span className="form-error">{errors.password.message}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="register-confirm-password">Xác nhận mật khẩu</label>
          <div style={{ position: 'relative' }}>
            <input
              {...register('confirmPassword')}
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              className={`form-input${errors.confirmPassword ? ' error' : ''}`}
              placeholder="Nhập lại mật khẩu"
              id="register-confirm-password"
              style={{ paddingRight: '3rem' }}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((v) => !v)}
              aria-label={showConfirmPassword ? 'Ẩn mật khẩu xác nhận' : 'Hiện mật khẩu xác nhận'}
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
              {showConfirmPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
            </button>
          </div>
          {errors.confirmPassword && <span className="form-error">{errors.confirmPassword.message}</span>}
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-lg w-full"
          disabled={isSubmitting}
          id="register-submit"
          style={{ marginTop: '0.4rem' }}
        >
          {isSubmitting ? (
            <><Loader2 size={18} className="animate-spin" aria-hidden="true" /> Đang tạo tài khoản...</>
          ) : (
            <><span>{t('landing.registerBtn')}</span> <ArrowRight size={17} aria-hidden="true" /></>
          )}
        </button>
      </form>

      <footer style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--color-border)', textAlign: 'center', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
        Đã có tài khoản?{' '}
        <Link to="/login" state={location.state} style={{ color: 'var(--color-primary)', fontWeight: 700, textDecoration: 'none' }}>
          Đăng nhập
        </Link>
      </footer>
    </section>
  );
}
