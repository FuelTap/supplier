import "server-only";

import { requireAccess } from "@/lib/server/access";

export const missingStation = {
  success: false,
  message: "Your account has no assigned station.",
} as const;

export async function getAssignedStationId() {
  const { id } = await requireAccess("manager");
  return id.trim();
}
