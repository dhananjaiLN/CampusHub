import { useEffect, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/Button';
import { PageHeader } from '@/components/PageHeader';
import { PageLayout } from '@/layouts/PageLayout';
import { getFriendlyErrorMessage } from '@/lib/api-error';
import { useToast } from '@/providers/ToastProvider';
import { ClubForm } from '@/features/clubs/ClubForm';
import { createClubSchema, type CreateClubInput } from '@/features/clubs/create-club-schema';
import { useCreateClubMutation } from '@/features/clubs/use-create-club';

export function CreateClubPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const createClubMutation = useCreateClubMutation();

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
    toast.success('Club created', 'Your club is now visible on the dashboard.');
    navigate('/dashboard', { replace: true });
  });

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    void onSubmit(event);
  };

  return (
    <PageLayout>
      <section className="space-y-6">
        <PageHeader
          title="Create club"
          description="Add a new student club and make it available on CampusHub."
          actions={
            <Link to="/dashboard">
              <Button variant="secondary">Back to dashboard</Button>
            </Link>
          }
        />

        <div className="rounded-[28px] border border-slate-800 bg-slate-900/70 p-8 shadow-2xl shadow-slate-950/40 backdrop-blur">
          <ClubForm
            register={register}
            errors={errors}
            isSubmitting={createClubMutation.isPending}
            onSubmit={handleFormSubmit}
            rootError={errors.root?.message}
            submitLabel="Create club"
          />

          <Button
            type="button"
            variant="ghost"
            className="mt-4 w-full"
            onClick={() => navigate('/dashboard')}
          >
            Cancel
          </Button>
        </div>
      </section>
    </PageLayout>
  );
}
