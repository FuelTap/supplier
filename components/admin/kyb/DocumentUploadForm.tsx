"use client";

import DocumentUploadSection from "@/components/admin/ui/DocumentUploadSection";
import FocusedCard from "@/components/admin/ui/FocusedCard";
import {
  outlinePillClass,
  primaryPillClass,
} from "@/components/admin/ui/PillInput";

export type KybDocuments = {
  companyLogo: File | null;
  cacCertificate: File | null;
  tinCertificate: File | null;
};

const sections: {
  field: keyof KybDocuments;
  title: string;
  label: string;
  hint: string;
  icon: "upload" | "camera";
}[] = [
  {
    field: "companyLogo",
    title: "Company Logo",
    label: "Upload company logo asset",
    hint: "Supported formats include PNG, JPEG. Recommended dimensions: 500x500px",
    icon: "upload",
  },
  {
    field: "cacCertificate",
    title: "CAC Certificate",
    label: "Upload proof of CAC Registration",
    hint: "Supported formats include PNG, JPEG.",
    icon: "camera",
  },
  {
    field: "tinCertificate",
    title: "TIN Certificate",
    label: "Upload TIN Certificate",
    hint: "Supported formats include PNG, JPEG.",
    icon: "camera",
  },
];

interface Props {
  documents: KybDocuments;
  // Updates one document; applied to the latest state so quick successive
  // uploads don't overwrite each other.
  onFileChange: (field: keyof KybDocuments, file: File | null) => void;
  isSubmitting: boolean;
  onCancel: () => void;
  onSubmit: () => void;
}

// KYB step 2: logo plus CAC and TIN certificates.
export default function DocumentUploadForm({
  documents,
  onFileChange,
  isSubmitting,
  onCancel,
  onSubmit,
}: Props) {
  const complete = sections.every((s) => documents[s.field]);

  return (
    <FocusedCard
      title="Upload Corporate Documents & Branding"
      description="Please add your brand asset for customer visibility and upload your official incorporation certificates to finalize your compliance profile."
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (complete) onSubmit();
        }}
      >
        <div className="mt-5 flex flex-col gap-5">
          {sections.map((section) => (
            <DocumentUploadSection
              key={section.field}
              {...section}
              file={documents[section.field]}
              disabled={isSubmitting}
              onFile={(file) => onFileChange(section.field, file)}
            />
          ))}
        </div>

        <div className="mt-14 flex gap-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className={outlinePillClass}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!complete || isSubmitting}
            className={primaryPillClass}
          >
            Submit for Verification
          </button>
        </div>
      </form>
    </FocusedCard>
  );
}
