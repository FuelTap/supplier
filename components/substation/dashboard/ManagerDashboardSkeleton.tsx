import { Skeleton } from "@/components/admin/ui/SupplierSkeletons";

export default function ManagerDashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading station dashboard">
      <Skeleton className="h-12 w-52" />
      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-5">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-24 rounded-xl" />
        ))}
      </div>
      <Skeleton className="mt-5 h-64 rounded-xl" />
    </div>
  );
}
