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
    toast.success('Welcome back', 'You are now signed in to CampusHub.');
    navigate('/dashboard', { replace: true });
  });

  if (auth.isAuthenticated) {
    return null;
  }

  return (
    <PageLayout>
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12 animate-fadeIn">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 card-shadow">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#161326] font-heading text-2xl font-black text-white shadow-md mb-4">
              C
            </div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A5F]">
              CampusHub Platform
            </span>
            <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-[#161326] sm:text-3xl">
              Welcome back
            </h1>
            <p className="mt-1.5 text-xs text-slate-500">
              Sign in to manage your student workspace & clubs.
            </p>
          </div>

          <form className="mt-8 space-y-5" onSubmit={onSubmit} noValidate>
            <FormField
              label="Campus Email"
              type="email"
              autoComplete="email"
              placeholder="you@university.edu"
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
              <p className="text-xs font-medium text-rose-500 animate-fadeIn">
                {errors.root.message}
              </p>
            ) : null}

            <Button type="submit" variant="accent" className="w-full py-3 text-sm" disabled={loginMutation.isPending}>
              {loginMutation.isPending ? 'Signing in...' : 'Sign in to CampusHub'}
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500">
            Need a student account?{' '}
            <Link
              to="/register"
              className="font-bold text-[#FF5A5F] transition hover:underline"
            >
              Create account
            </Link>
          </p>
        </div>
      </div>
    </PageLayout>
  );
}
