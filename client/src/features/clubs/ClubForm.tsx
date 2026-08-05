import type { FormEvent } from 'react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { Button } from '@/components/Button';
import { FormField } from '@/components/FormField';
import { clubCategories, type ClubCategory } from './types';
import type { CreateClubInput } from './create-club-schema';

type ClubFormProps = {
  register: UseFormRegister<CreateClubInput>;
  errors: FieldErrors<CreateClubInput>;
  isSubmitting: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  rootError?: string | null;
  submitLabel?: string;
};

const categoryLabels: Record<ClubCategory, string> = {
  TECHNOLOGY: 'Technology',
  SPORTS: 'Sports',
  CULTURAL: 'Cultural',
  MUSIC: 'Music',
  LITERATURE: 'Literature',
  ROBOTICS: 'Robotics',
  PHOTOGRAPHY: 'Photography',
  ENTREPRENEURSHIP: 'Entrepreneurship',
  OTHER: 'Other',
};

const fieldClassName =
  'w-full rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20';

export function ClubForm({
  register,
  errors,
  isSubmitting,
  onSubmit,
  rootError,
  submitLabel = 'Create club',
}: ClubFormProps) {
  return (
    <form className="space-y-5" onSubmit={onSubmit} noValidate>
      <FormField
        label="Club Name"
        type="text"
        autoComplete="off"
        placeholder="Give your club a name"
        {...register('name')}
        error={errors.name?.message}
      />

      <label className="block space-y-2">
        <span className="text-sm font-medium text-slate-200">Description</span>

        <textarea
          {...register('description')}
          rows={6}
          placeholder="Tell students what your club does"
          className={fieldClassName}
        />

        {errors.description?.message && (
          <p className="text-sm text-rose-400">{errors.description.message}</p>
        )}
      </label>

      <label className="block space-y-2">
        <span className="text-sm font-medium text-slate-200">Category</span>

        <select {...register('category')} className={fieldClassName}>
          {clubCategories.map((category) => (
            <option key={category} value={category}>
              {categoryLabels[category]}
            </option>
          ))}
        </select>

        {errors.category?.message && (
          <p className="text-sm text-rose-400">{errors.category.message}</p>
        )}
      </label>

      <FormField
        label="Logo URL"
        type="url"
        autoComplete="off"
        placeholder="https://example.com/logo.png"
        {...register('logoUrl')}
        error={errors.logoUrl?.message}
        helperText="Optional"
      />

      <FormField
        label="Cover Image URL"
        type="url"
        autoComplete="off"
        placeholder="https://example.com/cover.jpg"
        {...register('coverImageUrl')}
        error={errors.coverImageUrl?.message}
        helperText="Optional"
      />

      {rootError && <p className="text-sm text-rose-400">{rootError}</p>}

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? 'Creating club...' : submitLabel}
      </Button>
    </form>
  );
}
