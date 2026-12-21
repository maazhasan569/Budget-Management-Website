import { LoadingSkeletonTheme, Skeleton } from "@/components/ui/loading-skeleton-theme"

export function ExpensesSkeleton() {
  return (
    <LoadingSkeletonTheme>
      <div className="mx-auto max-w-7xl space-y-7" aria-label="Loading expenses" aria-busy="true">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <Skeleton height={14} width={118} />
            <Skeleton height={38} width={210} />
            <Skeleton height={16} width={320} />
          </div>
          <Skeleton height={40} width={136} borderRadius={10} />
        </header>

        <section className="rounded-2xl border border-[#30303B] bg-[#1B1B24] p-5 sm:p-6">
          <div className="mb-6 flex flex-wrap gap-3">
            <Skeleton height={40} width={240} borderRadius={10} />
            <Skeleton height={40} width={220} borderRadius={10} />
          </div>
          <div className="divide-y divide-[#30303B] overflow-hidden rounded-xl border border-[#30303B] bg-[#17171F]/70">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3 py-3 sm:px-4 sm:py-4">
                <div className="flex min-w-0 items-center gap-3">
                  <Skeleton circle width={40} height={40} />
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton height={16} width="42%" />
                    <div className="flex items-center gap-2">
                      <Skeleton height={18} width={72} borderRadius={999} />
                      <Skeleton height={13} width={84} />
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <Skeleton height={18} width={76} />
                  <div className="flex gap-1">
                    <Skeleton height={36} width={36} borderRadius={8} />
                    <Skeleton height={36} width={36} borderRadius={8} />
                    <Skeleton height={36} width={36} borderRadius={8} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </LoadingSkeletonTheme>
  )
}

