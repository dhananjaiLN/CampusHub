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
    <label className="block space-y-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-slate-200">{label}</span>
        {rightSlot}
      </div>
      <input
        {...props}
        className={`w-full rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 ${className}`}
      />
      {error ? (
        <p className="text-sm text-rose-400">{error}</p>
      ) : helperText ? (
        <p className="text-sm text-slate-500">{helperText}</p>
      ) : null}
    </label>
  );
}
