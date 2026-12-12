import "server-only";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import banks from "@/public/banks.json";
import { authenticatedApiRequest } from "@/lib/helpers/fetch/authenticatedApiRequest";
import { fallbackMessage } from "@/lib/helpers/fetch/typedFetchWrapper";
import type { ActionResult, QueryResult } from "@/lib/server/admin/types";
import { getAssignedStationId, missingStation } from "./station";

export const payoutBankNames = [...new Set(
  banks.filter((bank) => bank.active && !bank.is_deleted).map((bank) => bank.name),
)].sort((first, second) => first.localeCompare(second, "en"));

const bankDetailsSchema = z.object({
  bankName: z.string().trim().refine((name) => payoutBankNames.includes(name)),
  accountNumber: z.string().trim().regex(/^\d{10,11}$/),
});

const bankVerificationSchema = z.object({
  accountName: z.unknown().optional(),
  account_name: z.unknown().optional(),
  verified: z.unknown().optional(),
  isValid: z.unknown().optional(),
  valid: z.unknown().optional(),
  status: z.unknown().optional(),
});

const transactionPinSchema = z.number().int().min(1000).max(9999);

export async function verifyPayoutAccount(input: unknown): Promise<QueryResult<{ accountName: string | null }>> {
  "use server";

  if (!(await getAssignedStationId())) return missingStation;
  const details = bankDetailsSchema.safeParse(input);
  if (!details.success) {
    return { success: false, message: "Select a bank and enter a 10- or 11-digit account number." };
  }

  const result = await authenticatedApiRequest(
    "/api/v1/supplier/account/verify-bank", "POST", details.data, { redactBackendErrors: true },
  );
  if (!result.success || result.status !== "success") {
    return { success: false, message: result.message };
  }

  const verification = bankVerificationSchema.safeParse(result.data);
  const data = verification.success ? verification.data : null;
  if (result.data === false || [data?.verified, data?.isValid, data?.valid, data?.status].includes(false)) {
    return { success: false, message: "The bank could not verify these account details." };
  }

  const accountName = [data?.accountName, data?.account_name]
    .find((value): value is string => typeof value === "string" && !!value.trim());
  return { success: true, data: { accountName: accountName?.trim() ?? null } };
}

export async function createTransactionPin(input: unknown): Promise<ActionResult> {
  "use server";

  if (!(await getAssignedStationId())) return missingStation;
  const pin = transactionPinSchema.safeParse(input);
  if (!pin.success) {
    return { success: false, message: "Enter a four-digit PIN that starts with 1–9." };
  }

  const result = await authenticatedApiRequest(
    "/api/v1/manager/wallet/set-transaction-pin", "POST", { pin: pin.data }, { redactBackendErrors: true },
  );
  if (!result.success || result.status !== "success") {
    return {
      success: false,
      message: result.statusCode === 0
        ? "We couldn’t reach FuelTap. Please try again."
        : fallbackMessage(result.statusCode),
    };
  }

  revalidatePath("/sub");
  return { success: true, message: "Transaction PIN set." };
}
