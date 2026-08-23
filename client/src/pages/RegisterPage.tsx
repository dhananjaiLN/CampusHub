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
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12 animate-fadeIn">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 card-shadow">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#161326] font-heading text-2xl font-black text-white shadow-md mb-4">
              C
            </div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A5F]">
              Join CampusHub
            </span>
            <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-[#161326] sm:text-3xl">
              Create your account
            </h1>
            <p className="mt-1.5 text-xs text-slate-500">
              Get started to connect with student clubs & campus events.
            </p>
          </div>

          <form className="mt-8 space-y-5" onSubmit={onSubmit} noValidate>
            <FormField
              label="Full Name"
              type="text"
              autoComplete="name"
              placeholder="Your full name"
              {...register('name')}
              error={errors.name?.message}
            />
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
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              {...register('password')}
              error={errors.password?.message}
            />
            {errors.root?.message ? (
              <p className="text-xs font-medium text-rose-500 animate-fadeIn">
                {errors.root.message}
              </p>
            ) : null}

            <Button type="submit" variant="accent" className="w-full py-3 text-sm" disabled={registerMutation.isPending}>
              {registerMutation.isPending ? 'Creating account...' : 'Create CampusHub Account'}
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500">
            Already registered?{' '}
            <Link
              to="/login"
              className="font-bold text-[#FF5A5F] transition hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </PageLayout>
  );
}
