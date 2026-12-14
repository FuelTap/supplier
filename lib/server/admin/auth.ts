"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import { apiRequest } from "@/lib/helpers/fetch/typedFetchWrapper";
import { getUserProfile, loginAction, logoutAction } from "@/lib/server/auth";
import { checkAccess } from "@/lib/server/access";
import {
  loginSchema,
  loginAccountTypeSchema,
  passwordSchema,
  type LoginAccountType,
  type LoginInput,
} from "@/lib/validators/authSchema";
import { getStore, wait } from "./mock";
import { isAdminMockAuth, SESSION_COOKIE, startMockSession } from "./session";
import type { ActionResult, Invite, QueryResult } from "./types";

type LoginResult =
  | {
      success: true;
      message: string;
      redirectTo: "/dashboard" | "/sub";
    }
  | { success: false; message: string };

export async function adminLogin(
  credentials: LoginInput,
  accountType: LoginAccountType = "supplier",
): Promise<LoginResult> {
  const parsedType = loginAccountTypeSchema.safeParse(accountType);
  if (!parsedType.success) {
    return {
      success: false,
      message: "Choose supplier or station manager to sign in.",
    };
  }
  const parsed = loginSchema.safeParse(credentials);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0].message };
  }

  if (isAdminMockAuth()) {
    if (parsedType.data === "manager") {
      return {
        success: false,
        message:
          "Station manager login requires the backend. Local demo access supports suppliers only.",
      };
    }
    await wait();
    await startMockSession();
    return { success: true, message: "Signed in.", redirectTo: "/dashboard" };
  }

  const result = await loginAction(parsed.data, parsedType.data);
  if (!result.success) return { success: false, message: result.message };

  // The verified profile determines access and the destination after login.
  const profile = await getUserProfile();
  if (!profile.success || !profile.data) {
    await logoutAction();
    return { success: false, message: profile.message };
  }
  const access = checkAccess(profile.data.user);
  if (!access) {
    await logoutAction();
    return {
      success: false,
      message:
        "This account doesn't have configured supplier or manager access.",
    };
  }
  return {
    success: true,
    message: result.message,
    redirectTo: access.redirectTo,
  };
}

export async function adminLogout(): Promise<ActionResult> {
  if (isAdminMockAuth()) {
    (await cookies()).delete(SESSION_COOKIE);
    return { success: true, message: "Logged out." };
  }

  await logoutAction();
  return { success: true, message: "Logged out." };
}

// Super admin accounts are created from an invitation, not self sign-up. The
// API has no invitations yet, so these still use the mock store.
export async function getInvite(
  token: string | null,
): Promise<QueryResult<Invite>> {
  const invite = getStore().invites.find((i) => i.token === token);
  if (!invite || new Date(invite.expiresAt).getTime() < Date.now()) {
    return {
      success: false,
      message: "This invitation link is invalid or has expired.",
    };
  }
  return { success: true, data: invite };
}

export async function acceptInvite(input: {
  token: string;
  password: string;
  confirmPassword: string;
}): Promise<ActionResult> {
  await wait();
  const invite = await getInvite(input.token);
  if (!invite.success) return { success: false, message: invite.message };

  const parsed = passwordSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0].message };
  }

  // A real backend would create the account and start a session here.
  if (isAdminMockAuth()) await startMockSession();
  return { success: true, message: invite.data.organisation };
}

const emailSchema = z
  .string()
  .trim()
  .email("Please enter a valid email address.");

// Sends a one-time password reset code to the account email.
export async function requestPasswordReset(email: string): Promise<ActionResult> {
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0].message };
  }

  const { result } = await apiRequest(
    "/api/v1/auth/forgot-password",
    "POST",
    { email: parsed.data },
    { skipRefresh: true },
  );
  if (!result.success || result.status !== "success") {
    return { success: false, message: result.message };
  }

  return { success: true, message: "Password reset code sent." };
}

export async function resetPassword(input: {
  email: string;
  otp: string;
  password: string;
  confirmPassword: string;
}): Promise<ActionResult> {
  const parsed = passwordSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0].message };
  }
  if (!emailSchema.safeParse(input.email).success || typeof input.otp !== "string" || !/^\d{6}$/.test(input.otp)) {
    return {
      success: false,
      message: "Enter a valid email address and six-digit reset code.",
    };
  }

  const { result } = await apiRequest("/api/v1/auth/reset-password", "POST", {
    email: input.email,
    otp: input.otp,
    new_password: parsed.data.password,
    confirm_password: parsed.data.confirmPassword,
  });
  if (!result.success || result.status !== "success") {
    return { success: false, message: result.message };
  }
  return { success: true, message: "Your password has been set successfully." };
}
