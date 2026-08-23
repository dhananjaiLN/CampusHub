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
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-[#161326] outline-none transition-all placeholder:text-slate-400 focus:border-[#FF5A5F] focus:ring-4 focus:ring-[#FF5A5F]/15';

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
        placeholder="e.g. Campus Robotics Society"
        {...register('name')}
        error={errors.name?.message}
      />

      <label className="block space-y-1.5">
        <span className="text-xs font-bold text-slate-700">
          Club Description
        </span>

        <textarea
          {...register('description')}
          rows={4}
          placeholder="Describe your club's purpose, mission, and activities for students..."
          className={fieldClassName}
        />

        {errors.description?.message && (
          <p className="text-xs font-medium text-rose-500 animate-fadeIn">
            {errors.description.message}
          </p>
        )}
      </label>

      <label className="block space-y-1.5">
        <span className="text-xs font-bold text-slate-700">
          Category
        </span>

        <select {...register('category')} className={fieldClassName}>
          {clubCategories.map((category) => (
            <option key={category} value={category} className="bg-white text-[#161326]">
              {categoryLabels[category]}
            </option>
          ))}
        </select>

        {errors.category?.message && (
          <p className="text-xs font-medium text-rose-500 animate-fadeIn">
            {errors.category.message}
          </p>
        )}
      </label>

      <FormField
        label="Logo Image URL"
        type="url"
        autoComplete="off"
        placeholder="https://example.com/logo.png"
        {...register('logoUrl')}
        error={errors.logoUrl?.message}
        helperText="Optional URL for club logo"
      />

      <FormField
        label="Cover Banner URL"
        type="url"
        autoComplete="off"
        placeholder="https://example.com/cover.jpg"
        {...register('coverImageUrl')}
        error={errors.coverImageUrl?.message}
        helperText="Optional banner image URL"
      />

      {rootError && (
        <p className="text-xs font-medium text-rose-500 animate-fadeIn">{rootError}</p>
      )}

      <Button type="submit" variant="accent" className="w-full py-3" disabled={isSubmitting}>
        {isSubmitting ? 'Creating club...' : submitLabel}
      </Button>
    </form>
  );
}
