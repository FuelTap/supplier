import Link from "next/link";
import { formatCount, formatDateTime } from "@/components/admin/ui/format";
import StatusBadge, { type BadgeTone } from "@/components/admin/ui/StatusBadge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { StationOrder } from "@/lib/server/manager/orders";
import { stationOrderHref } from "@/lib/helpers/station-orders-query";

const orderBadges: Record<NonNullable<StationOrder["status"]>, { label: string; tone: BadgeTone }> = {
  pending: { label: "Pending", tone: "yellow" },
  confirmed: { label: "Confirmed", tone: "blue" },
  "in-transit": { label: "In Transit", tone: "blue" },
  delivered: { label: "Delivered", tone: "green" },
  cancelled: { label: "Cancelled", tone: "red" },
};

const paymentBadges: Partial<Record<string, { label: string; tone: BadgeTone }>> = {
  pending: { label: "Pending", tone: "yellow" },
  successful: { label: "Successful", tone: "green" },
  failed: { label: "Failed", tone: "red" },
  refunded: { label: "Refunded", tone: "grey" },
};

const headings = [
  "Order ID", "Customer", "Items", "Amount", "Created", "Status", "Payment",
];

const orderAmount = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  minimumFractionDigits: 0,
});

export default function StationOrdersTable({ orders }: { orders: StationOrder[] }) {
  return (
    <Table className="min-w-240 text-xs">
      <TableHeader>
        <TableRow>
          {headings.map((label) => (
            <TableHead key={label} className="h-14 px-4 text-xs">{label}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <OrderRow key={order.id} order={order} />
        ))}
      </TableBody>
    </Table>
  );
}

function OrderRow({ order }: { order: StationOrder }) {
  const created = formatDateTime(order.createdAt);
  const status = orderBadges[order.status];
  const payment = order.paymentStatus ? paymentBadges[order.paymentStatus] : undefined;

  return (
    <TableRow className="border-0 odd:bg-[#eeedff]">
      <TableCell className="px-4 py-5">
        <Link
          href={stationOrderHref(order.id, order.status)}
          prefetch={false}
          className="text-primary-500 rounded-sm font-medium hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {order.reference}
        </Link>
      </TableCell>
      <TableCell className="px-4">
        <p className="max-w-40 truncate text-blue-600" title={order.customerName ?? undefined}>
          {order.customerName ?? order.customerEmail ?? "—"}
        </p>
        {order.customerName && order.customerEmail && (
          <p className="text-grey-800 mt-2 max-w-40 truncate" title={order.customerEmail}>
            {order.customerEmail}
          </p>
        )}
      </TableCell>
      <TableCell className="px-4">
        {order.items.length ? (
          <ul className="space-y-1">
            {order.items.map((item, index) => (
              <li key={index} className="flex items-center gap-2">
                <span className="max-w-32 truncate capitalize" title={item.name ?? item.reference ?? undefined}>
                  {item.name ?? item.reference ?? "Product"}
                </span>
                {item.quantity !== null && (
                  <span className="text-grey-800">{formatCount(item.quantity)} {item.unit}</span>
                )}
              </li>
            ))}
          </ul>
        ) : "—"}
      </TableCell>
      <TableCell className="px-4">{orderAmount.format(order.amount)}</TableCell>
      <TableCell className="px-4">
        <p>{created.date}</p>
        <p className="text-grey-800 mt-2">{created.time}</p>
      </TableCell>
      <TableCell className="px-4">
        <StatusBadge tone={status.tone} className="text-xs">{status.label}</StatusBadge>
      </TableCell>
      <TableCell className="px-4">
        {order.paymentStatus ? (
          <StatusBadge tone={payment?.tone ?? "grey"} className="text-xs capitalize">
            {payment?.label ?? order.paymentStatus}
          </StatusBadge>
        ) : "—"}
      </TableCell>
    </TableRow>
  );
}
