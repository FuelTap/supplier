import "server-only";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authenticatedApiRequest } from "@/lib/helpers/fetch/authenticatedApiRequest";
import type { ApiResponse } from "@/lib/helpers/fetch/typedFetchWrapper";
import type { ActionResult, QueryResult } from "@/lib/server/admin/types";
import {
  stationComplianceDocumentsSchema,
  stationLicenseDetailsSchema,
  type StationLicenseDetails,
} from "@/lib/validators/stationCompliance";
import { getAssignedStationId, missingStation } from "./station";

const compliancePath = "/api/v1/manager/compliance";
const formDate = z.iso.date();
const complianceRecordSchema = z.object({
  ndmpraLicenseNumber: z.string().nullish(),
  ndmpraExpiryDate: z.string().nullish(),
  fireServiceCertificateNumber: z.string().nullish(),
  fireServiceExpiryDate: z.string().nullish(),
  ndmpraLicenseUrl: z.string().nullish(),
  fireSafetyCertificateUrl: z.string().nullish(),
  status: z.string().trim().min(1),
});

export type StationComplianceRecord = {
  details: StationLicenseDetails;
  status: string;
  hasDocuments: boolean;
};

function dateInputValue(value: string | null | undefined) {
  const date = value?.split("T")[0];
  const parsed = formDate.safeParse(date);
  return parsed.success ? parsed.data : "";
}

function complianceError(result: ApiResponse) {
  switch (result.statusCode) {
    case 403:
      return "Your manager account doesn’t have access to station compliance.";
    case 404:
      return "Your account has no active assigned station.";
    case 409:
      return "Go back and save the station license details before submitting the documents.";
    default:
      return result.message;
  }
}

export async function getStationCompliance(): Promise<
  QueryResult<StationComplianceRecord | null>
> {
  if (!(await getAssignedStationId())) return missingStation;

  const result = await authenticatedApiRequest(compliancePath);

  if (result.statusCode === 404) return missingStation;
  if (!result.success || result.status !== "success") {
    return { success: false, message: complianceError(result) };
  }

  const record = complianceRecordSchema.nullable().safeParse(result.data);
  if (!record.success) {
    return {
      success: false,
      message: "The server returned invalid station compliance details.",
    };
  }
  if (!record.data) return { success: true, data: null };

  const {
    ndmpraLicenseNumber,
    ndmpraExpiryDate,
    fireServiceCertificateNumber,
    fireServiceExpiryDate,
    ndmpraLicenseUrl,
    fireSafetyCertificateUrl,
    status,
  } = record.data;

  return {
    success: true,
    data: {
      details: {
        ndmpraLicenseNumber: ndmpraLicenseNumber ?? "",
        ndmpraExpiryDate: dateInputValue(ndmpraExpiryDate),
        fireServiceCertificateNumber: fireServiceCertificateNumber ?? "",
        fireServiceExpiryDate: dateInputValue(fireServiceExpiryDate),
      },
      hasDocuments: Boolean(ndmpraLicenseUrl && fireSafetyCertificateUrl),
      status,
    },
  };
}

export async function saveStationLicenseDetails(
  input: unknown,
): Promise<ActionResult> {
  "use server";

  if (!(await getAssignedStationId())) return missingStation;
  const details = stationLicenseDetailsSchema.safeParse(input);
  if (!details.success) {
    return { success: false, message: details.error.issues[0].message };
  }

  const result = await authenticatedApiRequest(
    compliancePath,
    "PUT",
    details.data,
  );
  if (!result.success || result.status !== "success") {
    return { success: false, message: complianceError(result) };
  }

  revalidatePath("/sub/compliance");
  return { success: true, message: "Station license details saved." };
}

export async function submitStationComplianceDocuments(
  input: FormData,
): Promise<ActionResult> {
  "use server";

  if (!(await getAssignedStationId())) return missingStation;
  if (!(input instanceof FormData)) {
    return {
      success: false,
      message: "Choose both station compliance documents.",
    };
  }

  const documents = stationComplianceDocumentsSchema.safeParse({
    ndmpraLicense: input.get("ndmpraLicense"),
    fireSafetyCertificate: input.get("fireSafetyCertificate"),
  });
  if (!documents.success) {
    return { success: false, message: documents.error.issues[0].message };
  }

  const body = new FormData();
  body.append("ndmpraLicense", documents.data.ndmpraLicense);
  body.append("fireSafetyCertificate", documents.data.fireSafetyCertificate);

  const result = await authenticatedApiRequest(
    `${compliancePath}/documents`,
    "POST",
    body,
  );

  console.log("document result : ", result);
  if (!result.success || result.status !== "success") {
    return { success: false, message: complianceError(result) };
  }

  revalidatePath("/sub");
  revalidatePath("/sub/compliance");
  return { success: true, message: "Station compliance documents submitted." };
}
