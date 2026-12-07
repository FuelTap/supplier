import Image from "next/image";
import Link from "next/link";
import StatusBadge from "@/components/admin/ui/StatusBadge";
import { formatDateTime, formatNaira } from "@/components/admin/ui/format";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { stationOrderHref, stationOrdersPath } from "@/lib/helpers/station-orders-query";
import type { StationPerformance } from "@/lib/server/manager/performance";
import { orderStatus } from "@/lib/validators/stationOrders";

export default function RecentSection({ orders }: { orders: StationPerformance["recentOrders"] }) {
  return (
    <section className="overflow-hidden rounded-xl border border-grey-200 bg-white" aria-labelledby="recent-orders-heading">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-grey-200 px-5 py-5 md:px-7">
        <h2 id="recent-orders-heading" className="font-medium">Recent Orders</h2>
        <Link href={stationOrdersPath} className="text-primary-500 text-sm font-medium hover:underline">
          View all orders
        </Link>
      </header>
      {orders === null ? (
        <p className="text-grey-800 p-6 text-center text-sm">We couldn’t load recent orders.</p>
      ) : orders.length === 0 ? (
        <div className="flex min-h-56 flex-col items-center justify-center gap-3 p-6">
          <Image src="/empty.png" width={162} height={148} alt="" />
          <p className="text-grey-800 text-sm">No recent orders yet</p>
        </div>
      ) : (
        <Table className="min-w-140 text-sm">
          <TableHeader>
            <TableRow>
              {["Order ID", "Customer", "Amount", "Created", "Status"].map((label) => (
                <TableHead key={label} className="h-12 px-5">{label}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => {
              const { id } = order;
              const customer = order.customer;
              const customerName = order.customerName ?? (typeof customer === "string"
                ? customer
                : customer?.name ?? customer?.fullName ?? customer?.profile?.fullName ?? customer?.email ?? customer?.profile?.email);
              const amount = order.totalAmount ?? order.amount;
              const status = orderStatus.safeParse(order.status);
              return (
                <TableRow key={id} className="border-0 odd:bg-[#eeedff]">
                  <TableCell className="px-5 py-4">
                    <Link href={stationOrderHref(id, status.data)} prefetch={false} className="text-primary-500 hover:underline">
                      {order.orderId ?? id}
                    </Link>
                  </TableCell>
                  <TableCell className="px-5">{customerName ?? "—"}</TableCell>
                  <TableCell className="px-5">{amount == null ? "—" : formatNaira(amount)}</TableCell>
                  <TableCell className="px-5">{order.createdAt ? formatDateTime(order.createdAt).date : "—"}</TableCell>
                  <TableCell className="px-5">
                    {order.status ? (
                      <StatusBadge tone="grey" className="text-xs capitalize">{order.status.replaceAll("-", " ")}</StatusBadge>
                    ) : "—"}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </section>
  );
}
