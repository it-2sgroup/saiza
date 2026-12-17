// Server-safe skeleton building blocks for every loading.tsx in the admin.
// Shapes mirror the real pages (header, toolbar, table rows, cards) so the
// page does not jump when the data arrives.

export function Bone({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`admin-skeleton ${className}`} />;
}

export function HeaderSkeleton({ withAction = true }: { withAction?: boolean }) {
  return (
    <div className="mb-6 flex flex-col gap-3">
      <Bone className="h-3.5 w-40" />
      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Bone className="h-7 w-56" />
          <Bone className="h-4 w-80 max-w-full" />
        </div>
        {withAction && <Bone className="h-11 w-40" />}
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 8, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Bone className="h-11 w-72 max-w-full" />
        <Bone className="h-9 w-24" />
        <Bone className="h-9 w-24" />
        <Bone className="h-9 w-24" />
      </div>
      <div className="overflow-hidden rounded-xl border border-line bg-card">
        <div className="flex h-[42px] items-center gap-6 border-b border-line bg-[#f8fafc] px-4">
          {Array.from({ length: columns }, (_, i) => (
            <Bone key={i} className="h-3 w-20" />
          ))}
        </div>
        {Array.from({ length: rows }, (_, r) => (
          <div key={r} className="flex h-[58px] items-center gap-6 border-b border-line px-4 last:border-0">
            <Bone className="h-[18px] w-[18px]" />
            <Bone className="h-4 flex-1" />
            {Array.from({ length: Math.max(columns - 2, 0) }, (_, c) => (
              <Bone key={c} className="h-4 w-24" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CardGridSkeleton({ count = 4, className = "h-28" }: { count?: number; className?: string }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <Bone key={i} className={`rounded-xl ${className}`} />
      ))}
    </div>
  );
}

export function FormSkeleton({ fields = 6 }: { fields?: number }) {
  return (
    <div className="flex max-w-[760px] flex-col gap-5">
      {Array.from({ length: fields }, (_, i) => (
        <div key={i} className="flex flex-col gap-2">
          <Bone className="h-3.5 w-28" />
          <Bone className={i === fields - 1 ? "h-40" : "h-11"} />
        </div>
      ))}
      <Bone className="h-11 w-36" />
    </div>
  );
}

export function LoadingRegion({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
