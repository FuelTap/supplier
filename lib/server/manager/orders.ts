import "server-only";

import { z } from "zod";
import { authenticatedApiRequest } from "@/lib/helpers/fetch/authenticatedApiRequest";
import type { QueryResult } from "@/lib/server/admin/types";
import { orderStatus, type StationOrderFilters } from "@/lib/validators/stationOrders";
import { getAssignedStationId, missingStation } from "./station";

const nonEmpty = z.string().trim().min(1);
const optionalText = z.string().trim().nullish();
const customer = z.object({
  name: optionalText,
  fullName: optionalText,
  email: optionalText,
  profile: z.object({ fullName: optionalText, email: optionalText }).nullish(),
});

const product = z.object({ name: optionalText, unit: optionalText });
const productReference = z.union([product, z.string()]).nullish();
const item = z.object({
  product: productReference,
  product_id: productReference,
  fuelType: optionalText,
  name: optionalText,
  quantity: z.number().nullish(),
  unit: optionalText,
});

const order = z.object({
  _id: nonEmpty,
  orderId: nonEmpty.nullish(),
  customer: customer.nullish(),
  supplier: nonEmpty.nullish(),
  items: z.array(item),
  totalAmount: z.number(),
  status: orderStatus,
  paymentStatus: optionalText,
  createdAt: z.iso.datetime({ offset: true }),
});

const orders = z.array(order);
type ApiOrder = z.infer<typeof order>;

function toStationOrder(raw: ApiOrder) {
  return {
    id: raw._id,
    reference: raw.orderId ?? raw._id,
    customerName: raw.customer?.name || raw.customer?.fullName || raw.customer?.profile?.fullName || null,
    customerEmail: raw.customer?.email || raw.customer?.profile?.email || null,
    items: raw.items.map((item) => {
      const reference = item.product ?? item.product_id;
      const product = typeof reference === "object" ? reference : null;
      return {
        name: item.name || product?.name || item.fuelType || null,
        reference: typeof reference === "string" ? reference : null,
        quantity: item.quantity ?? null,
        unit: item.unit || product?.unit || null,
      };
    }),
    amount: raw.totalAmount,
    createdAt: raw.createdAt,
    status: raw.status,
    paymentStatus: raw.paymentStatus ?? null,
  };
}

export type StationOrder = ReturnType<typeof toStationOrder>;

function buildQuery(filters: StationOrderFilters) {
  const { startDate, endDate, ...rest } = filters;
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(rest)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }

  // Treat input dates as calendar days in the station's display timezone.
  if (startDate) query.set("startDate", new Date(`${startDate}T00:00:00.000+01:00`).toISOString());
  if (endDate) query.set("endDate", new Date(`${endDate}T23:59:59.999+01:00`).toISOString());
  return query;
}

export async function getStationOrders(
  filters: StationOrderFilters,
): Promise<QueryResult<StationOrder[]>> {
  const stationId = await getAssignedStationId();
  if (!stationId) return missingStation;

  const result = await authenticatedApiRequest(
    `/api/v1/supplier/station/orders?${buildQuery(filters)}`,
  );
  if (result.statusCode === 403) {
    return {
      success: false,
      message: "Your manager account doesn’t have access to station orders.",
    };
  }
  if (!result.success || result.status !== "success") {
    return { success: false, message: result.message };
  }

  const parsed = orders.safeParse(result.data);
  if (!parsed.success || parsed.data.some((order) => order.supplier && order.supplier !== stationId)) {
    return { success: false, message: "The server returned invalid station orders." };
  }

  return { success: true, data: parsed.data.map(toStationOrder) };
}
