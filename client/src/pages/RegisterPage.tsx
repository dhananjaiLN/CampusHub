import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/Button';
import { FormField } from '@/components/FormField';
import { PageLayout } from '@/layouts/PageLayout';
import { registerSchema, type RegisterFormInput } from '@/features/auth/auth-schemas';
import { useRegisterMutation } from '@/features/auth/use-auth-mutations';
import { useToast } from '@/providers/ToastProvider';
import { getFriendlyErrorMessage } from '@/lib/api-error';

export function RegisterPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const registerMutation = useRegisterMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<RegisterFormInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    if (!registerMutation.isError) {
      return;
    }

    const message = getFriendlyErrorMessage(registerMutation.error);
    toast.error('Registration failed', message);
    setError('root', { message });
  }, [registerMutation.error, registerMutation.isError, setError, toast]);

  const onSubmit = handleSubmit(async (values) => {
    await registerMutation.mutateAsync(values);
    toast.success('Account created', 'You can now sign in.');
    navigate('/login', { replace: true });
  });

  return (
    <PageLayout>
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
        <div className="rounded-[28px] border border-slate-800 bg-slate-950/70 p-8 shadow-2xl shadow-slate-950/40 backdrop-blur">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan-400">
              CampusHub
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-50">
              Create your account
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Join CampusHub to manage your student workspace.
            </p>
          </div>

          <form className="mt-8 space-y-5" onSubmit={onSubmit} noValidate>
            <FormField
              label="Name"
              type="text"
              autoComplete="name"
              placeholder="Your name"
              {...register('name')}
              error={errors.name?.message}
            />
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
              autoComplete="new-password"
              placeholder="Create a strong password"
              {...register('password')}
              error={errors.password?.message}
            />
            {errors.root?.message ? (
              <p className="text-sm text-rose-400">{errors.root.message}</p>
            ) : null}

            <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
              {registerMutation.isPending ? 'Creating account...' : 'Create account'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-cyan-400 transition hover:text-cyan-300"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </PageLayout>
  );
}
