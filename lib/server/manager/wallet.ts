import "server-only";

import { revalidatePath } from "next/cache";
import banks from "@/public/banks.json";
import { authenticatedApiRequest } from "@/lib/helpers/fetch/authenticatedApiRequest";
import { fallbackMessage } from "@/lib/helpers/fetch/typedFetchWrapper";
import type { ActionResult, QueryResult } from "@/lib/server/admin/types";
import { getAssignedStationId, missingStation } from "./station";

export const payoutBankNames = [
  ...new Set(
    banks
      .filter((bank) => bank.active && !bank.is_deleted)
      .map((bank) => bank.name),
  ),
].sort((first, second) => first.localeCompare(second, "en"));

type BankDetails = { bankName: string; accountNumber: string };

type BankVerification = {
  status?: boolean;
  verified?: boolean;
  isValid?: boolean;
  valid?: boolean;
  data?: { account_name?: string };
  accountName?: string;
  account_name?: string;
};

export async function verifyPayoutAccount({
  bankName,
  accountNumber,
}: BankDetails): Promise<QueryResult<{ accountName: string }>> {
  "use server";

  if (!(await getAssignedStationId())) return missingStation;

  const result = await authenticatedApiRequest<BankDetails, BankVerification>(
    "/api/v1/manager/account/verify-bank",
    "POST",
    { bankName, accountNumber },
    { redactBackendErrors: true },
  );

  if (!result.success || result.status !== "success") {
    return { success: false, message: result.message };
  }

  const verification = result.data;
  if (
    [
      verification?.status,
      verification?.verified,
      verification?.isValid,
      verification?.valid,
    ].includes(false)
  ) {
    return {
      success: false,
      message: "The bank could not verify these account details.",
    };
  }

  const accountName =
    verification?.data?.account_name ??
    verification?.accountName ??
    verification?.account_name;
  if (typeof accountName !== "string" || !accountName.trim()) {
    return {
      success: false,
      message: "The bank didn’t return an account name.",
    };
  }

  return { success: true, data: { accountName: accountName.trim() } };
}

export async function savePayoutAccount({
  bankName,
  accountNumber,
  accountName,
}: BankDetails & { accountName: string }): Promise<ActionResult> {
  "use server";

  if (!(await getAssignedStationId())) return missingStation;

  const result = await authenticatedApiRequest(
    "/api/v1/manager/account/add-bank",
    "POST",
    { bankName, accountNumber, accountName },
    { redactBackendErrors: true },
  );
  if (!result.success || result.status !== "success") {
    return { success: false, message: result.message };
  }

  revalidatePath("/sub");
  return { success: true, message: "Bank account linked." };
}

export async function createTransactionPin(pin: string): Promise<ActionResult> {
  "use server";

  if (!(await getAssignedStationId())) return missingStation;
  const result = await authenticatedApiRequest(
    "/api/v1/manager/wallet/set-transaction-pin",
    "POST",
    { pin },
    { redactBackendErrors: true },
  );
  console.log(result);
  if (!result.success || result.status !== "success") {
    return {
      success: false,
      message:
        result.statusCode === 0
          ? "We couldn’t reach FuelTap. Please try again."
          : fallbackMessage(result.statusCode),
    };
  }

  revalidatePath("/sub");
  return { success: true, message: "Transaction PIN set." };
}
