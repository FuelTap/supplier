import { z } from "zod";

export const orderStatus = z.enum(["pending", "confirmed", "in-transit", "delivered", "cancelled"]);
const orderPaymentStatus = z.enum(["pending", "successful", "failed", "refunded"]);
const fuelType = z.enum(["petrol", "diesel", "cooking gas"]);
const positiveInteger = z.string().regex(/^\d+$/).transform(Number);

export const stationOrderFilters = z.object({
  page: positiveInteger.pipe(z.number().int().min(1)).optional().default(1),
  limit: positiveInteger.pipe(z.number().int().min(1).max(100)).optional().default(25),
  status: orderStatus.optional(),
  paymentStatus: orderPaymentStatus.optional(),
  startDate: z.iso.date().optional(),
  endDate: z.iso.date().optional(),
  customerId: z.string().trim().min(1).optional(),
  fuelType: fuelType.optional(),
  search: z.string().trim().optional(),
}).refine(
  ({ startDate, endDate }) => !startDate || !endDate || startDate <= endDate,
);

export type StationOrderFilters = z.infer<typeof stationOrderFilters>;
