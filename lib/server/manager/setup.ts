import "server-only";

import type { User } from "@/context/AuthProvider";

export function isStationComplianceSubmitted(status: unknown) {
  return typeof status === "string" && ["submitted", "approved", "verified"].includes(status.trim().toLowerCase());
}

export function getManagerSetupStatus(user: User) {
  const kybStatus = typeof user.kyb?.status === "string"
    ? user.kyb.status.trim().toLowerCase()
    : "";
  const productAdded = user.product?.productAdded;

  // Older profiles lack both station onboarding fields.
  if (!kybStatus && typeof productAdded !== "boolean") return null;

  return {
    kybSubmitted: isStationComplianceSubmitted(kybStatus),
    productAdded: productAdded === true,
    bankLinked: user.bank?.bankExists === true,
    walletExists: user.wallet?.walletExists,
  };
}
