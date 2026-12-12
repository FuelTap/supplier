import { z } from "zod";
import { KYB_MAX_FILE_SIZE } from "./kybAdminSchema";

export const stationLicenseDetailsSchema = z.object({
  ndmpraLicenseNumber: z.string().trim().min(1, "Enter the NMDPRA license number."),
  ndmpraExpiryDate: z.iso.date({ message: "Enter a valid NMDPRA expiry date." }),
  fireServiceCertificateNumber: z.string().trim().min(1, "Enter the fire service certificate number."),
  fireServiceExpiryDate: z.iso.date({ message: "Enter a valid fire safety expiry date." }),
});

export type StationLicenseDetails = z.infer<typeof stationLicenseDetailsSchema>;

const complianceFile = (label: string) =>
  z.file({ message: `${label} is required.` })
    .min(1, `${label} is empty.`)
    .max(KYB_MAX_FILE_SIZE, `${label} must be 5 MB or smaller.`)
    .mime(["application/pdf", "image/png", "image/jpeg"], `${label} must be a PDF, PNG, or JPEG file.`);

export const stationComplianceDocumentsSchema = z.object({
  ndmpraLicense: complianceFile("The NMDPRA license"),
  fireSafetyCertificate: complianceFile("The fire safety certificate"),
});
