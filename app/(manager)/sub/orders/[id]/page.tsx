import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/admin/ui/SupplierSkeletons";
import StationOrderDetail from "@/components/substation/orders/StationOrderDetail";
import { getMockStationOrder } from "@/lib/data/mock-station-order";

export const metadata: Metadata = { title: "Order Details | FuelTap" };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ status?: string | string[] }>;
};

export default function StationOrderDetailPage(props: Props) {
  return (
    <Suspense fallback={<OrderDetailSkeleton />}>
      <OrderDetails {...props} />
    </Suspense>
  );
}

async function OrderDetails({ params, searchParams }: Props) {
  const [{ id }, { status }] = await Promise.all([params, searchParams]);
  const order = getMockStationOrder(id, status);

  return <StationOrderDetail key={`${id}:${order.status}`} order={order} />;
}

function OrderDetailSkeleton() {
  return (
    <div role="status" aria-label="Loading order details" className="mx-auto max-w-320">
      <Skeleton className="h-12 w-52 rounded-full" />
      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <Skeleton className="h-80 rounded-2xl" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    </div>
  );
}
