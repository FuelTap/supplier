"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import DateRangePill from "@/components/admin/ui/DateRangePill";
import FilterPill from "@/components/admin/ui/FilterPill";
import LoadError from "@/components/admin/ui/LoadError";
import PageHeading from "@/components/admin/ui/PageHeading";
import Pagination from "@/components/admin/ui/Pagination";
import { outlinePillClass } from "@/components/admin/ui/PillInput";
import SearchBox from "@/components/admin/ui/SearchBox";
import { stationOrdersHref } from "@/lib/helpers/station-orders-query";
import type { QueryResult } from "@/lib/server/admin/types";
import type { StationOrder } from "@/lib/server/manager/orders";
import type { StationOrderFilters } from "@/lib/validators/stationOrders";
import StationOrdersTable from "./StationOrdersTable";

const orderStatuses = [
  { value: "all", label: "All Orders" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "in-transit", label: "In Transit" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
] as const;

const paymentOptions = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "successful", label: "Successful" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
] as const;

const fuelOptions = [
  { value: "all", label: "All" },
  { value: "petrol", label: "Petrol" },
  { value: "diesel", label: "Diesel" },
  { value: "cooking gas", label: "Cooking Gas" },
] as const;

export default function StationOrders({
  filters,
  result,
}: {
  filters: StationOrderFilters;
  result: QueryResult<StationOrder[]>;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const active = filters.status ?? "all";
  const hasFilters = Boolean(
    filters.status || filters.paymentStatus || filters.startDate ||
    filters.endDate || filters.customerId || filters.fuelType || filters.search,
  );

  function navigate(next: StationOrderFilters) {
    startTransition(() => router.push(stationOrdersHref(next), { scroll: false }));
  }

  function applyFilters(next: Partial<StationOrderFilters>) {
    navigate({ ...filters, ...next, page: 1 });
  }

  return (
    <div className="min-w-0">
      <PageHeading title="Orders" subtitle="View orders received by your station." />
      <fieldset disabled={isPending} className="mt-7 min-w-0 space-y-4">
        <div className="flex min-w-0 flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <nav aria-label="Order status" className="max-w-full overflow-x-auto pb-1">
            <div className="flex w-max items-center gap-1 rounded-full border border-indigo-100 bg-indigo-50 p-1">
              {orderStatuses.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active === value}
                  onClick={() => applyFilters({ status: value === "all" ? undefined : value })}
                  className={`min-h-10 cursor-pointer whitespace-nowrap rounded-full px-4 text-sm text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${active === value ? "bg-white shadow-sm" : "hover:bg-white/60"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </nav>
          <OrderSearch
            key={filters.search ?? ""}
            initialValue={filters.search ?? ""}
            onSearch={(search) => applyFilters({ search: search || undefined })}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <FilterPill
            label="Fuel Type"
            options={fuelOptions}
            value={filters.fuelType ?? "all"}
            onChange={(fuelType) => applyFilters({ fuelType: fuelType === "all" ? undefined : fuelType })}
          />
          <FilterPill
            label="Payment Status"
            options={paymentOptions}
            value={filters.paymentStatus ?? "all"}
            onChange={(paymentStatus) => applyFilters({ paymentStatus: paymentStatus === "all" ? undefined : paymentStatus })}
          />
          <DateRangePill
            value={{ from: filters.startDate ?? "", to: filters.endDate ?? "" }}
            onChange={({ from, to }) => applyFilters({ startDate: from || undefined, endDate: to || undefined })}
          />
          {hasFilters && (
            <button
              type="button"
              onClick={() => navigate({ page: 1, limit: filters.limit })}
              className="cursor-pointer rounded-full px-4 py-2 text-sm font-medium text-blue-600 hover:bg-indigo-50 focus-visible:outline-2"
            >
              Reset filters
            </button>
          )}
        </div>
      </fieldset>

      {isPending && <p role="status" className="sr-only">Updating orders…</p>}
      <div aria-busy={isPending}>
        {result.success ? (
          <>
            {result.data.length === 0 && (
              <OrdersEmpty hasFilters={hasFilters} page={filters.page} />
            )}
            {(result.data.length > 0 || filters.page > 1) && (
              <section className="mt-5 overflow-hidden rounded-xl border border-grey-200 bg-white" aria-label="Station orders">
                {result.data.length > 0 && <StationOrdersTable orders={result.data} />}
                <fieldset disabled={isPending}>
                  <Pagination
                    page={filters.page}
                    perPage={filters.limit}
                    rowCount={result.data.length}
                    noun="orders"
                    pageSizes={Array.from(new Set([10, 25, 50, 100, filters.limit])).sort((a, b) => a - b)}
                    onPageChange={(page) => navigate({ ...filters, page })}
                    onPerPageChange={(limit) => applyFilters({ limit })}
                  />
                </fieldset>
              </section>
            )}
          </>
        ) : (
          <LoadError title="We couldn’t load station orders" message={result.message} />
        )}
      </div>
    </div>
  );
}

function OrdersEmpty({ hasFilters, page }: { hasFilters: boolean; page: number }) {
  const title = page > 1 ? "No orders on this page" : hasFilters ? "No matching orders" : "No orders yet";
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-4 pt-16 text-center md:pt-24">
      <Image src="/empty.png" alt="" width={162} height={148} className="mb-6" />
      <h2 className="text-base font-medium text-black">{title}</h2>
      {page === 1 && (
        <p className="text-grey-800 mt-2 text-sm">
          {hasFilters ? "Try another search or reset the filters." : "New orders will appear here when your station receives them."}
        </p>
      )}
    </section>
  );
}

function OrderSearch({
  initialValue,
  onSearch,
}: {
  initialValue: string;
  onSearch: (search: string) => void;
}) {
  const [value, setValue] = useState(initialValue);

  return (
    <form
      action={() => onSearch(value.trim())}
      className="flex min-w-0 items-center gap-2 xl:w-112"
    >
      <SearchBox value={value} onChange={setValue} placeholder="Order ID, customer name or email" />
      <button type="submit" className={`${outlinePillClass} w-auto! shrink-0 px-5`}>
        Search
      </button>
    </form>
  );
}
