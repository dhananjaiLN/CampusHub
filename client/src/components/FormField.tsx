import type { InputHTMLAttributes, ReactNode } from 'react';

type FormFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  helperText?: string;
  rightSlot?: ReactNode;
};

export function FormField({
  label,
  error,
  helperText,
  rightSlot,
  className = '',
  ...props
}: FormFieldProps) {
  return (
    <label className="block space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-bold text-slate-700">
          {label}
        </span>
        {rightSlot}
      </div>
      <input
        {...props}
        className={`w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-[#161326] outline-none transition-all placeholder:text-slate-400 focus:border-[#FF5A5F] focus:ring-4 focus:ring-[#FF5A5F]/15 ${
          error ? 'border-rose-500/80 focus:border-rose-500 focus:ring-rose-500/20' : ''
        } ${className}`}
      />
      {error ? (
        <p className="text-xs font-medium text-rose-500 animate-fadeIn">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-slate-500">{helperText}</p>
      ) : null}
    </label>
  );
}
