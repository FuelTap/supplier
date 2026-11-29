import { Skeleton } from "@/components/admin/ui/SupplierSkeletons";

export default function InventorySkeleton() {
  return (
    <div role="status" aria-label="Loading station inventory">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-9 w-40 md:h-12" />
          <Skeleton className="h-5 w-64 max-w-full" />
        </div>
        <Skeleton className="h-12 w-36 rounded-full" />
      </div>
      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <div key={index} className="rounded-2xl border border-gray-200 bg-white">
            <div className="p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="size-10" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-3 w-8" />
                  </div>
                </div>
                <Skeleton className="h-7 w-20" />
              </div>
              <div className="mt-5 flex justify-between gap-3">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
            <div className="flex justify-end border-t border-gray-100 px-5 py-3">
              <Skeleton className="h-10 w-28 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
