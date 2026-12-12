interface BrandLogoProps {
  variant?: 'dark' | 'light';
  layout?: 'horizontal' | 'stacked';
  logoUrl?: string | null;
  businessName?: string;
  className?: string;
}

export function BrandLogo({
  variant = 'dark',
  layout = 'horizontal',
  logoUrl,
  businessName = 'LEGACY VISION',
  className = '',
}: BrandLogoProps) {
  const colorClass = variant === 'light' ? 'text-brand-warm' : 'text-brand-carbon';
  const parts = businessName.trim().split(/\s+/);
  const firstLine = parts.length > 1 ? parts.slice(0, -1).join(' ') : businessName;
  const secondLine = parts.length > 1 ? parts[parts.length - 1] : '';

  const mark = logoUrl ? (
    <img
      src={logoUrl}
      alt={businessName}
      className={layout === 'stacked' ? 'h-12 w-12 object-contain' : 'h-9 w-9 object-contain'}
    />
  ) : (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 56"
      fill="none"
      className={layout === 'stacked' ? 'h-12 w-14 shrink-0' : 'h-9 w-10 shrink-0'}
      aria-hidden="true"
    >
      <polygon
        points="16,4 48,4 60,18 32,52 4,18"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <polyline points="4,18 60,18" stroke="currentColor" strokeWidth="1.8" />
      <polyline
        points="16,4 22,18 32,52 42,18 48,4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <polyline
        points="22,18 32,4 42,18"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <line
        x1="32"
        y1="22"
        x2="32"
        y2="41"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="32" cy="25" r="2.2" fill="currentColor" />
      <path
        d="M27.5 31.5L32 28.5L36.5 31.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  return (
    <div
      className={`inline-flex items-center ${
        layout === 'stacked' ? 'flex-col gap-2 text-center' : 'gap-2.5'
      } ${colorClass} ${className}`}
    >
      {mark}
      <div className="flex flex-col leading-none">
        <span className="font-serif text-sm font-semibold tracking-[0.22em] uppercase">
          {firstLine}
        </span>
        {secondLine && (
          <span className="mt-0.5 font-serif text-xs font-medium tracking-[0.26em] uppercase opacity-90">
            {secondLine}
          </span>
        )}
      </div>
    </div>
  );
}
