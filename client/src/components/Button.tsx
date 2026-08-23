import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'accent';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  children: ReactNode;
};

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[#161326] text-white shadow-md hover:bg-[#282240] hover:shadow-lg active:scale-[0.98]',
  secondary:
    'border border-slate-200 bg-white text-[#161326] hover:bg-[#F8F6F0] hover:border-slate-300 shadow-sm active:scale-[0.98]',
  ghost:
    'bg-transparent text-slate-600 hover:bg-slate-100 hover:text-[#161326] active:scale-[0.98]',
  danger:
    'border border-rose-200 bg-rose-50/60 text-rose-700 hover:bg-rose-100 hover:border-rose-300 active:scale-[0.98]',
  accent:
    'bg-[#FF5A5F] text-white font-bold shadow-lg shadow-[#FF5A5F]/30 hover:bg-[#FF7377] hover:shadow-[#FF5A5F]/50 active:scale-[0.98]',
};

export function Button({
  variant = 'primary',
  className = '',
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold tracking-wide transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant]} ${className}`}
    >
      {children}
    </button>
  );
}
