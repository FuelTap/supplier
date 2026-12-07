import type { Metadata } from "next";
import { Suspense } from "react";
import PageHeading from "@/components/admin/ui/PageHeading";
import { Skeleton } from "@/components/admin/ui/SupplierSkeletons";
import StationOrders from "@/components/substation/StationOrders";
import { getStationOrders } from "@/lib/server/manager/orders";
import { stationOrderFilters } from "@/lib/validators/stationOrders";

export const metadata: Metadata = { title: "Orders | FuelTap" };

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function OrdersPage(props: Props) {
  return (
    <Suspense fallback={<OrdersSkeleton />}>
      <OrdersContent {...props} />
    </Suspense>
  );
}

async function OrdersContent({ searchParams }: Props) {
  const parsed = stationOrderFilters.safeParse(await searchParams);
  if (!parsed.success) {
    return (
      <StationOrders
        filters={{ page: 1, limit: 25 }}
        result={{ success: false, message: "Choose valid order filters, dates and page size." }}
      />
    );
  }

  const filters = parsed.data;
  const result = await getStationOrders(filters);
  return <StationOrders filters={filters} result={result} />;
}

function OrdersSkeleton() {
  return (
    <div role="status" aria-label="Loading station orders">
      <PageHeading title="Orders" subtitle="View orders received by your station." />
      <Skeleton className="mt-7 h-12 w-full max-w-lg rounded-full" />
      <Skeleton className="mt-5 h-72 w-full rounded-xl" />
    </div>
  );
}
