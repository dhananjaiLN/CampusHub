import { Button } from './Button';

type EmptyStateProps = {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
};

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`relative overflow-hidden flex flex-col items-center justify-center rounded-3xl border border-slate-200/80 bg-white p-8 sm:p-12 text-center card-shadow animate-fadeIn ${className}`}
    >
      {/* Background Ambient Glow & Dot-Grid Pattern */}
      <div className="absolute inset-0 pointer-events-none opacity-40">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-40 w-40 rounded-full bg-gradient-to-tr from-[#FF5A5F]/20 via-amber-400/20 to-indigo-500/20 blur-2xl" />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #CBD5E1 1px, transparent 0)`,
            backgroundSize: '16px 16px',
            opacity: 0.3,
          }}
        />
      </div>

      {/* Abstract Layered Geometric SVG Illustration */}
      <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-3xl border border-slate-200/80 bg-gradient-to-br from-[#F8F6F0] to-white shadow-md">
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="text-[#161326]"
        >
          <rect x="8" y="12" width="24" height="24" rx="8" fill="#FF5A5F" fillOpacity="0.15" stroke="#FF5A5F" strokeWidth="2" />
          <rect x="16" y="16" width="24" height="24" rx="8" fill="#6366F1" fillOpacity="0.15" stroke="#6366F1" strokeWidth="2" />
          <circle cx="28" cy="28" r="5" fill="#161326" />
        </svg>
      </div>

      {/* Text & Primary Action */}
      <div className="relative z-10 space-y-1.5 mt-5">
        <h3 className="font-heading text-lg font-bold text-[#161326]">{title}</h3>
        <p className="max-w-sm text-xs text-slate-500 leading-relaxed font-medium">{description}</p>
      </div>

      {actionLabel && onAction && (
        <div className="relative z-10 mt-6">
          <Button variant="accent" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
