"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import DocumentUploadSection from "@/components/admin/ui/DocumentUploadSection";
import FocusedCard from "@/components/admin/ui/FocusedCard";
import FocusedHeader from "@/components/admin/ui/FocusedHeader";
import {
  outlinePillClass,
  primaryPillClass,
} from "@/components/admin/ui/PillInput";
import ProcessingOverlay from "@/components/admin/ui/ProcessingOverlay";
import SuccessCard from "@/components/admin/ui/SuccessCard";
import { setupPreviewHref } from "@/components/substation/dashboard/setupPreview";
import type {
  StationComplianceRecord,
  saveStationLicenseDetails,
  submitStationComplianceDocuments,
} from "@/lib/server/manager/compliance";
import type { StationLicenseDetails } from "@/lib/validators/stationCompliance";
import StationLicenseForm from "./StationLicenseForm";

const initialDocuments = {
  ndmpraLicense: null as File | null,
  fireSafetyCertificate: null as File | null,
};

const sections = [
  {
    field: "ndmpraLicense",
    title: "NMDPRA License",
    label: "Upload a photo of the NMDPRA license.",
    icon: "upload",
  },
  {
    field: "fireSafetyCertificate",
    title: "Fire Safety Clearance",
    label: "Upload a photo of the Federal Fire Service Safety Certificate.",
    icon: "camera",
  },
] as const;

export default function StationCompliance({
  live,
}: {
  live?: {
    record: StationComplianceRecord | null;
    saveDetailsAction: typeof saveStationLicenseDetails;
    submitDocumentsAction: typeof submitStationComplianceDocuments;
  };
}) {
  const router = useRouter();
  const [step, setStep] = useState<"details" | "documents">("details");
  const [details, setDetails] = useState(live?.record?.details);
  const [documents, setDocuments] = useState(initialDocuments);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [isProcessing, startTransition] = useTransition();
  const complete = sections.every(({ field }) => documents[field]);

  function exit() {
    if (!isProcessing) router.push(live ? "/sub" : setupPreviewHref(1));
  }

  function saveDetails(values: StationLicenseDetails) {
    setError("");
    startTransition(async () => {
      if (live) {
        try {
          const result = await live.saveDetailsAction(values);
          console.log("result from frontend, ", result);
          if (!result.success) return setError(result.message);
        } catch {
          return setError(
            "We couldn’t save the license details. Please try again.",
          );
        }
      }
      setDetails(values);
      setStep("documents");
    });
  }

  function submitDocuments() {
    const { ndmpraLicense, fireSafetyCertificate } = documents;
    if (!ndmpraLicense || !fireSafetyCertificate || isProcessing) return;

    setError("");
    startTransition(async () => {
      if (live) {
        const body = new FormData();
        body.append("ndmpraLicense", ndmpraLicense);
        body.append("fireSafetyCertificate", fireSafetyCertificate);
        try {
          const result = await live.submitDocumentsAction(body);
          console.log("result from frontend, ", result);
          if (!result.success) return setError(result.message);
        } catch {
          return setError(
            "We couldn’t submit the station documents. Please try again.",
          );
        }
      } else {
        // Keep the processing screen visible in the local preview.
        await new Promise((resolve) => setTimeout(resolve, 600));
      }
      setDocuments(initialDocuments);
      setSubmitted(true);
    });
  }

  if (submitted) {
    return (
      <SuccessCard
        title="Compliance Profile Submitted"
        primary={{
          label: "Go to Dashboard",
          href: live ? "/sub" : setupPreviewHref(2),
        }}
      >
        {live
          ? "Your license details and supporting documents were submitted for review."
          : "Preview only. Your files stayed in this page and were never sent for review."}
      </SuccessCard>
    );
  }

  if (step === "details") {
    return (
      <>
        <FocusedHeader progress={50} action="cancel" onAction={exit} />
        <StationLicenseForm
          initialValues={details}
          error={error}
          isSaving={isProcessing}
          preview={!live}
          onCancel={exit}
          onNext={saveDetails}
        />
      </>
    );
  }

  return (
    <>
      <div inert={isProcessing}>
        <FocusedHeader
          progress={100}
          action={live ? "back" : "cancel"}
          onAction={
            live
              ? () => {
                  setError("");
                  setStep("details");
                }
              : exit
          }
        />
        <FocusedCard
          title="Upload Proof of Licensing"
          description="Snap clear, well-lit photos of your licensing certificates. Ensure all text, addresses, and official stamps are completely visible."
        >
          <form
            onSubmit={(event) => {
              event.preventDefault();
              submitDocuments();
            }}
          >
            <div className="mt-5 flex flex-col gap-5">
              {sections.map(({ field, ...section }) => (
                <DocumentUploadSection
                  key={field}
                  {...section}
                  allowPdf
                  hint="Supported formats include PDF, PNG, JPEG."
                  file={documents[field]}
                  disabled={isProcessing}
                  onFile={(file) =>
                    setDocuments((current) => ({ ...current, [field]: file }))
                  }
                />
              ))}
            </div>
            {!live && (
              <p className="text-grey-800 mt-5 text-sm">
                Preview only. Files stay in this page.
              </p>
            )}
            {live?.record?.hasDocuments && (
              <p className="text-grey-800 mt-5 text-sm">
                Submitting both files replaces the documents already on record.
              </p>
            )}
            {error && (
              <p role="alert" className="text-error mt-5 text-sm">
                {error}
              </p>
            )}
            <div className="mt-5 grid gap-3 sm:grid-cols-2 sm:gap-4">
              <button type="button" onClick={exit} className={outlinePillClass}>
                Cancel
              </button>
              <button
                type="submit"
                className={primaryPillClass}
                disabled={!complete || isProcessing}
              >
                Submit Station Documents
              </button>
            </div>
          </form>
        </FocusedCard>
      </div>
      {isProcessing && <ProcessingOverlay />}
    </>
  );
}
