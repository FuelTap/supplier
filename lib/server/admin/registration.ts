"use server";

import { apiRequest, type ApiResponse } from "@/lib/helpers/fetch/typedFetchWrapper";
import { passwordSchema, supplierOtpSchema, supplierRegistrationSchema } from "@/lib/validators/authSchema";
import type { ActionResult } from "./types";

function actionResult(result: ApiResponse, message = result.message): ActionResult {
  return result.success && result.status === "success"
    ? { success: true, message }
    : { success: false, message };
}

export async function registerSupplier(input: unknown): Promise<ActionResult> {
  const parsed = supplierRegistrationSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: parsed.error.issues[0].message };
  const { fullName, email, phoneNumber, password, confirmPassword } = parsed.data;
  const { result } = await apiRequest("/api/v1/supplier/auth/register", "POST", {
    full_name: fullName,
    email,
    phone_number: phoneNumber,
    password,
    confirm_password: confirmPassword,
  }, { skipRefresh: true, redactBackendErrors: true });
  return actionResult(result);
}

export async function verifySupplierRegistration(input: unknown): Promise<ActionResult> {
  const parsed = supplierOtpSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: parsed.error.issues[0].message };
  const { result } = await apiRequest("/api/v1/supplier/auth/verify-otp", "POST", parsed.data, {
    skipRefresh: true,
    redactBackendErrors: true,
  });
  return actionResult(result);
}

export async function acceptManagerInvitation(input: { token: string; password: string; confirmPassword: string }): Promise<ActionResult> {
  if (typeof input?.token !== "string" || !input.token.trim()) {
    return { success: false, message: "Open the invitation link sent to you." };
  }
  const parsed = passwordSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: parsed.error.issues[0].message };
  const { result } = await apiRequest("/api/v1/manager/accept-invite", "POST", {
    token: input.token,
    password: parsed.data.password,
  }, { skipRefresh: true, redactBackendErrors: true });
  return actionResult(result, result.statusCode === 400
    ? "This invitation is invalid or has expired."
    : result.message);
}
