import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/Button';
import { FormField } from '@/components/FormField';
import { PageHeader } from '@/components/PageHeader';
import { updateProfileSchema, type UpdateProfileFormInput } from '@/features/auth/auth-schemas';
import { useUpdateProfileMutation } from '@/features/auth/use-auth-mutations';
import { useAuth } from '@/features/auth/use-auth';
import { useToast } from '@/providers/ToastProvider';
import { getFriendlyErrorMessage } from '@/lib/api-error';

export function EditProfilePage() {
  const auth = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const updateProfileMutation = useUpdateProfileMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    reset,
  } = useForm<UpdateProfileFormInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: auth.user?.name ?? '',
    },
  });

  useEffect(() => {
    if (auth.user) {
      reset({ name: auth.user.name });
    }
  }, [auth.user, reset]);

  useEffect(() => {
    if (!updateProfileMutation.isError) {
      return;
    }

    const message = getFriendlyErrorMessage(updateProfileMutation.error);
    toast.error('Profile update failed', message);
    setError('root', { message });
  }, [setError, toast, updateProfileMutation.error, updateProfileMutation.isError]);

  const onSubmit = handleSubmit(async (values) => {
    await updateProfileMutation.mutateAsync(values);
    toast.success('Profile updated', 'Your display name was saved successfully.');
    navigate('/profile', { replace: true });
  });

  if (!auth.user) {
    return null;
  }

  return (
    <section className="mx-auto max-w-2xl space-y-6 animate-fadeIn">
      <PageHeader title="Edit Profile" description="Update your display name across CampusHub." />

      <div className="rounded-3xl border border-slate-200 bg-white p-8 card-shadow">
        <form className="space-y-6" onSubmit={onSubmit} noValidate>
          <FormField
            label="Full Display Name"
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            {...register('name')}
            error={errors.name?.message}
          />
          {errors.root?.message ? (
            <p className="text-xs font-medium text-rose-500 animate-fadeIn">
              {errors.root.message}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="submit" variant="accent" disabled={updateProfileMutation.isPending}>
              {updateProfileMutation.isPending ? 'Saving...' : 'Save Profile Changes'}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate('/profile')}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
