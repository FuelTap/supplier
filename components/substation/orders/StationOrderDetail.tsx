"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { adminToast } from "@/components/admin/ui/AdminToaster";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import { formatNaira } from "@/components/admin/ui/format";
import { primaryPillClass } from "@/components/admin/ui/PillInput";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  deliveryStatuses,
  mockDeliveryPeople,
  type DeliveryPerson,
  type DeliveryStatus,
  type StationOrderDetails,
} from "@/lib/data/mock-station-order";
import { stationOrdersPath } from "@/lib/helpers/station-orders-query";
import { cn } from "@/lib/utils";
import DeliveryPersonDialog from "./DeliveryPersonDialog";
import DeliveryProgress from "./DeliveryProgress";

const OrderDeliveryMap = dynamic(() => import("./OrderDeliveryMap"), {
  ssr: false,
  loading: () => <div role="status" aria-label="Loading delivery map" className="aspect-[1.58] min-h-60 w-full rounded-2xl bg-gray-100" />,
});

const statusColors: Record<DeliveryStatus, string> = {
  pending: "text-yellow-600",
  confirmed: "text-green-400",
  "in-transit": "text-primary-500",
  delivered: "text-green-400",
  cancelled: "text-error",
};

export default function StationOrderDetail({ order }: { order: StationOrderDetails }) {
  const [status, setStatus] = useState(order.status);
  const [deliveryPerson, setDeliveryPerson] = useState(order.deliveryPerson);
  const [people, setPeople] = useState(mockDeliveryPeople);
  const [assigning, setAssigning] = useState(false);
  const [confirmingCancellation, setConfirmingCancellation] = useState(false);
  const isClosed = status === "delivered" || status === "cancelled";
  const subtitle = isClosed ? "Delivery status" : "Estimated delivery time";
  const deliveryTime = isClosed ? deliveryStatuses.find(({ value }) => value === status)?.label : order.estimatedTime;
  const displayedId = order.id.startsWith("#") ? order.id : `#${order.id}`;

  function changeStatus(next: DeliveryStatus) {
    setStatus(next);
    adminToast.add({ title: "Preview status updated", type: "success" });
  }

  function requestStatusChange(next: DeliveryStatus | null) {
    if (!next || next === status) return;
    if (next === "cancelled") setConfirmingCancellation(true);
    else changeStatus(next);
  }

  function assignPerson(person: DeliveryPerson) {
    setDeliveryPerson(person);
    setPeople((previous) => previous.some(({ id }) => id === person.id) ? previous : [...previous, person]);
    setAssigning(false);
    adminToast.add({ title: "Delivery person assigned in preview", type: "success" });
  }

  return (
    <article className="mx-auto max-w-320 min-[1312px]:-mx-4">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4 sm:gap-5">
          <Link href={stationOrdersPath} className="flex h-10 shrink-0 items-center gap-2 rounded-full border border-grey-200 bg-white px-4 text-xs font-semibold text-black hover:bg-gray-100">
            <Image src="/images/manager-orders/back.svg" width={14} height={14} alt="" />
            Back
          </Link>
          <div className="min-w-0">
            <h1 className="text-blue-600 text-xl font-semibold break-all">{displayedId}</h1>
            <p className="text-grey-800 mt-1 text-xs sm:text-base">Order ID · Preview data</p>
          </div>
        </div>

        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto sm:gap-5">
          {!isClosed && (
            <button
              type="button"
              className={cn(primaryPillClass, "w-auto px-4 text-sm font-semibold")}
              onClick={() => setAssigning(true)}
            >
              {deliveryPerson ? "Re-assign Delivery Person" : "Assign Delivery Person"}
            </button>
          )}
          <div className="flex h-12 max-w-full shrink-0 items-center rounded-full border border-gray-100 bg-white">
            <span className="text-grey-800 flex h-full items-center border-r border-gray-100 px-3 text-xs sm:px-4">
              {isClosed ? "Status" : "Change Status"}
            </span>
            {isClosed ? (
              <span className={cn("px-4 text-xs font-semibold", statusColors[status])}>{deliveryTime}</span>
            ) : (
              <Select
                items={deliveryStatuses}
                value={status}
                onValueChange={requestStatusChange}
              >
                <SelectTrigger
                  aria-label="Change order status"
                  className={cn("data-[size=default]:h-full cursor-pointer gap-2 rounded-r-full border-0 px-3 text-xs font-semibold sm:px-4", statusColors[status])}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="end" alignItemWithTrigger={false} className="min-w-45 rounded-2xl p-1">
                  {deliveryStatuses.map(({ value, label }) => (
                    <SelectItem key={value} value={value} className={cn("min-h-10 cursor-pointer px-3", statusColors[value])}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-5">
          <OrderDetailCard title="Fuel Details" subtitle={subtitle} value={deliveryTime} className="order-1">
            <OrderFacts rows={[
              ["Fuel Type", order.fuel.name],
              ["Quantity", `${order.fuel.quantity}${order.fuel.unit}`],
              ["Price per Litre", formatNaira(order.fuel.pricePerUnit)],
              ["Amount Paid", formatNaira(order.fuel.amountPaid)],
              ["Supplier", order.supplier],
              ["Delivery Type", order.deliveryType],
              ["Estimated Delivery", order.estimatedDuration],
            ]} />
          </OrderDetailCard>
          <OrderDetailCard title="Delivery Progress" subtitle={subtitle} value={deliveryTime} className="order-3">
            <DeliveryProgress status={status} progress={order.progress} />
          </OrderDetailCard>
          <OrderDetailCard title="Recipient’s info." subtitle={order.recipient.type} className="order-4">
            <OrderFacts rows={[
              ["Delivery Address", order.recipient.address],
              ["Recipient Name", order.recipient.name],
              ["Recipient Phone", order.recipient.phone],
            ]} />
          </OrderDetailCard>
        </div>

        <aside className="order-2 grid min-w-0 gap-5 lg:order-none" aria-label="Delivery person and route">
          <div className="flex min-w-0 items-center justify-between gap-4 rounded-2xl border border-gray-100 bg-white p-5">
            <div className="min-w-0">
              <h2 className="text-lg leading-tight font-semibold text-black wrap-break-word sm:text-xl">
                {deliveryPerson?.name ?? "No delivery person assigned"}
              </h2>
              <p className="text-grey-800 mt-1 text-sm">Delivery Person</p>
            </div>
            {deliveryPerson && (
              <a
                href={`tel:${deliveryPerson.phone}`}
                aria-label={`Call ${deliveryPerson.name}`}
                className="bg-primary-500 hover:bg-primary-900 grid size-11 shrink-0 place-items-center rounded-full"
              >
                <Image src="/images/manager-orders/phone.svg" width={16} height={16} alt="" />
              </a>
            )}
          </div>
          <OrderDeliveryMap route={order.route} pickup={order.supplier} destination={order.recipient.address} />
        </aside>
      </div>

      {assigning && (
        <DeliveryPersonDialog
          people={people}
          current={deliveryPerson}
          onAssign={assignPerson}
          onClose={() => setAssigning(false)}
        />
      )}
      <ConfirmDialog
        open={confirmingCancellation}
        onOpenChange={setConfirmingCancellation}
        variant="confirm"
        title="Cancel this preview order?"
        cancelLabel="Keep Order"
        confirmLabel="Cancel Order"
        onConfirm={() => {
          setConfirmingCancellation(false);
          changeStatus("cancelled");
        }}
      >
        The order status will change to Cancelled in this preview.
      </ConfirmDialog>
    </article>
  );
}

function OrderDetailCard({
  title,
  subtitle,
  value,
  children,
  className,
}: {
  title: string;
  subtitle: string;
  value?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("overflow-hidden rounded-2xl border border-gray-100 bg-white", className)}>
      <header className="space-y-1.5 border-b border-gray-100 p-4 sm:p-5">
        <h2 className="text-xl font-semibold text-black">{title}</h2>
        <p className="text-grey-800 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm sm:text-base">
          <span>{subtitle}</span>
          {value && <span className="text-sm font-medium text-black">{value}</span>}
        </p>
      </header>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

function OrderFacts({ rows }: { rows: [label: string, value: string][] }) {
  return (
    <dl className="space-y-2.5 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-3 sm:gap-4">
          <dt className="text-grey-800">{label}</dt>
          <dd className="text-right font-medium text-black wrap-break-word">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
