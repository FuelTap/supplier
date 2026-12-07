import type { StationOrderFilters } from "@/lib/validators/stationOrders";

export const stationOrdersPath = "/sub/orders";

export function stationOrderHref(id: string, status?: StationOrderFilters["status"]) {
  const pathname = `${stationOrdersPath}/${encodeURIComponent(id)}`;
  return status ? `${pathname}?${new URLSearchParams({ status })}` : pathname;
}

export function stationOrdersHref(filters: StationOrderFilters) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === "") continue;
    if ((key === "page" && value === 1) || (key === "limit" && value === 25)) continue;
    query.set(key, String(value));
  }
  return query.size ? `${stationOrdersPath}?${query}` : stationOrdersPath;
}
