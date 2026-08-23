import { useEffect, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { PageHeader } from '@/components/PageHeader';
import { PageLayout } from '@/layouts/PageLayout';
import { useAuth } from '@/features/auth/use-auth';
import { getFriendlyErrorMessage } from '@/lib/api-error';
import { useToast } from '@/providers/ToastProvider';
import { ClubForm } from '@/features/clubs/ClubForm';
import { createClubSchema, type CreateClubInput } from '@/features/clubs/create-club-schema';
import { useCreateClubMutation } from '@/features/clubs/use-create-club';

export function CreateClubPage() {
  const navigate = useNavigate();
  const auth = useAuth();
  const toast = useToast();
  const createClubMutation = useCreateClubMutation();
  const isSystemAdmin = auth.user?.role === 'ADMIN';

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<CreateClubInput>({
    resolver: zodResolver(createClubSchema),
    defaultValues: {
      name: '',
      description: '',
      category: 'TECHNOLOGY',
      logoUrl: '',
      coverImageUrl: '',
    },
  });

  useEffect(() => {
    if (!createClubMutation.isError) {
      return;
    }

    const message = getFriendlyErrorMessage(createClubMutation.error);
    toast.error('Club creation failed', message);
    setError('root', { message });
  }, [createClubMutation.error, createClubMutation.isError, setError, toast]);

  const onSubmit = handleSubmit(async (values) => {
    await createClubMutation.mutateAsync(values);
    if (isSystemAdmin) {
      toast.success('Club Registered', 'The organization has been created and published.');
      navigate('/admin', { replace: true });
    } else {
      toast.success(
        'Club Request Submitted',
        'Your club registration request has been submitted for administrator approval.',
      );
      navigate('/dashboard', { replace: true });
    }
  });

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    void onSubmit(event);
  };

  return (
    <PageLayout>
      <section className="mx-auto max-w-2xl space-y-6 animate-fadeIn">
        <PageHeader
          title={isSystemAdmin ? 'Register New Campus Organization' : 'Request New Student Club'}
          description={
            isSystemAdmin
              ? 'Create and publish an official student organization directly to the platform.'
              : 'Submit a new student club application for administrator review and approval.'
          }
          actions={
            <Link to={isSystemAdmin ? '/admin' : '/dashboard'}>
              <Button variant="secondary">Back</Button>
            </Link>
          }
        />

        <div className="rounded-3xl border border-slate-200 bg-white p-8 card-shadow space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-[#F8F6F0]/60 p-4 text-xs text-slate-700 space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant={isSystemAdmin ? 'admin' : 'pending'}>
                {isSystemAdmin ? 'Direct Publication' : 'Requires Approval'}
              </Badge>
            </div>
            <p className="mt-1 text-[11px] text-slate-600 font-medium">
              {isSystemAdmin
                ? 'As a System Administrator, this club will be immediately active.'
                : 'Your submission will enter the Admin Review Queue. You will receive an in-app notification once reviewed.'}
            </p>
          </div>

          <ClubForm
            register={register}
            errors={errors}
            isSubmitting={createClubMutation.isPending}
            onSubmit={handleFormSubmit}
            rootError={errors.root?.message}
            submitLabel={isSystemAdmin ? 'Create & Publish Club' : 'Submit Application for Review'}
          />

          <Button
            type="button"
            variant="ghost"
            className="w-full text-slate-500 hover:text-[#161326]"
            onClick={() => navigate(isSystemAdmin ? '/admin' : '/dashboard')}
          >
            Cancel
          </Button>
        </div>
      </section>
    </PageLayout>
  );
}
