import { LoadingSkeletonTheme, Skeleton } from "@/components/ui/loading-skeleton-theme"

function SummaryCard({ score = false, action = false }) {
  return (
    <div className="flex min-h-36 flex-col gap-5 rounded-xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
      <div className="flex min-w-0 items-center justify-between gap-3">
        <Skeleton height={20} width={score ? 155 : 140} />
        <div className="flex shrink-0 items-center gap-2">
          {action && <Skeleton height={40} width={40} borderRadius={12} />}
          <Skeleton height={44} width={44} borderRadius={12} />
        </div>
      </div>
      <div className={`flex flex-1 items-center ${score ? "justify-center" : "justify-start"}`}>
        {score ? (
          <div className="size-28 sm:size-32">
            <Skeleton circle width="100%" height="100%" />
          </div>
        ) : (
          <Skeleton height={36} width="70%" />
        )}
      </div>
    </div>
  )
}

function ProgressCard({ rows, className = "" }) {
  return (
    <div className={`rounded-xl bg-card p-5 ring-1 ring-foreground/10 ${className}`}>
      <Skeleton height={20} width={125} />
      <Skeleton className="mt-2" height={14} width="76%" />
      <div className="mt-6 space-y-5">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="space-y-2.5">
            <div className="flex items-center justify-between gap-4">
              <Skeleton height={22} width={44} />
              <Skeleton height={14} width="42%" />
            </div>
            <Skeleton height={10} borderRadius={999} />
            <Skeleton height={12} width={92} />
          </div>
        ))}
      </div>
    </div>
  )
}

function CategoryCard({ className = "" }) {
  return (
    <div className={`rounded-xl bg-card p-5 ring-1 ring-foreground/10 ${className}`}>
      <Skeleton height={20} width={155} />
      <Skeleton className="mt-2" height={14} width={190} />
      <div className="mt-5 flex justify-center">
        <div className="relative size-48">
          <Skeleton circle width="100%" height="100%" />
          <div className="absolute inset-10 flex flex-col items-center justify-center gap-2 rounded-full bg-card">
            <Skeleton height={22} width={55} />
            <Skeleton height={12} width={68} />
          </div>
        </div>
      </div>
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <LoadingSkeletonTheme>
      <div aria-label="Loading dashboard" aria-busy="true" className="mx-auto max-w-7xl space-y-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-3">
            <Skeleton height={14} width={118} />
            <Skeleton height={38} width={300} />
            <Skeleton height={16} width={350} />
          </div>
          <Skeleton height={38} width={112} borderRadius={10} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard score />
          <SummaryCard action />
          <SummaryCard />
          <SummaryCard action />
        </div>

        <div className="grid items-start gap-4 lg:grid-cols-2 xl:grid-cols-3">
          <CategoryCard className="lg:col-start-1 lg:row-start-1" />
          <ProgressCard
            rows={4}
            className="lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:self-stretch xl:col-span-2"
          />
          <ProgressCard rows={1} className="lg:col-start-1 lg:row-start-2" />
        </div>
      </div>
    </LoadingSkeletonTheme>
  )
}
