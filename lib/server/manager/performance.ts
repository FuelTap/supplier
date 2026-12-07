import "server-only";

import { z } from "zod";
import { authenticatedApiRequest } from "@/lib/helpers/fetch/authenticatedApiRequest";
import type { QueryResult } from "@/lib/server/admin/types";
import { getAssignedStationId, missingStation } from "./station";

const orderCount = z.number().int().nonnegative();
const text = z.string().trim().min(1);
const customerDetails = z.object({
  name: text.nullish(),
  fullName: text.nullish(),
  email: text.nullish(),
  profile: z.object({ fullName: text.nullish(), email: text.nullish() }).nullish(),
});
const recentOrder = z.object({
  id: text.nullish(),
  _id: text.nullish(),
  orderId: text.nullish(),
  customer: z.union([text, customerDetails]).nullish(),
  customerName: text.nullish(),
  status: text.nullish(),
  totalAmount: z.number().nullish(),
  amount: z.number().nullish(),
  createdAt: z.iso.datetime({ offset: true }).nullish(),
}).transform((order, context) => {
  const id = order.id ?? order._id ?? order.orderId;
  if (!id) {
    context.addIssue({ code: "custom", message: "Order is missing an ID." });
    return z.NEVER;
  }
  return { ...order, id };
});

const stationPerformance = z.object({
  station: z.object({ id: text, name: text, address: z.string() }),
  summary: z.object({
    totalOrders: orderCount,
    newOrders: orderCount,
    outForDelivery: orderCount,
    upcomingOrders: orderCount,
    completedOrders: orderCount,
  }),
  recentOrders: z.array(recentOrder).nullable().catch(null),
});

export type StationPerformance = z.infer<typeof stationPerformance>;

export async function getStationPerformance(): Promise<QueryResult<StationPerformance>> {
  if (!(await getAssignedStationId())) return missingStation;

  const result = await authenticatedApiRequest("/api/v1/supplier/station/dashboard");
  if (result.statusCode === 403) {
    return {
      success: false,
      message: "Your manager account doesn’t have access to the station dashboard.",
    };
  }
  if (!result.success || result.status !== "success") {
    return { success: false, message: result.message };
  }

  const parsed = stationPerformance.safeParse(result.data);
  if (!parsed.success) {
    return { success: false, message: "The server returned invalid station dashboard data." };
  }
  return { success: true, data: parsed.data };
}
