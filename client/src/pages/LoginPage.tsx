import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/Button';
import { FormField } from '@/components/FormField';
import { PageLayout } from '@/layouts/PageLayout';
import { loginSchema, type LoginFormInput } from '@/features/auth/auth-schemas';
import { useLoginMutation } from '@/features/auth/use-auth-mutations';
import { useAuth } from '@/features/auth/use-auth';
import { useToast } from '@/providers/ToastProvider';
import { getFriendlyErrorMessage } from '@/lib/api-error';

export function LoginPage() {
  const navigate = useNavigate();
  const auth = useAuth();
  const toast = useToast();
  const loginMutation = useLoginMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<LoginFormInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    if (!loginMutation.isError) {
      return;
    }

    const message = getFriendlyErrorMessage(loginMutation.error);
    toast.error('Login failed', message);
    setError('root', { message });
  }, [loginMutation.error, loginMutation.isError, setError, toast]);

  const onSubmit = handleSubmit(async (values) => {
    await loginMutation.mutateAsync(values);
    toast.success('Welcome back', 'You are now signed in.');
    navigate('/dashboard', { replace: true });
  });

  if (auth.isAuthenticated) {
    return null;
  }

  return (
    <PageLayout>
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
        <div className="rounded-[28px] border border-slate-800 bg-slate-950/70 p-8 shadow-2xl shadow-slate-950/40 backdrop-blur">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan-400">
              CampusHub
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-50">
              Welcome back
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Sign in to continue to your dashboard and profile.
            </p>
          </div>

          <form className="mt-8 space-y-5" onSubmit={onSubmit} noValidate>
            <FormField
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...register('email')}
              error={errors.email?.message}
            />
            <FormField
              label="Password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              {...register('password')}
              error={errors.password?.message}
            />
            {errors.root?.message ? (
              <p className="text-sm text-rose-400">{errors.root.message}</p>
            ) : null}

            <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
              {loginMutation.isPending ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            Need an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-cyan-400 transition hover:text-cyan-300"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </PageLayout>
  );
}
