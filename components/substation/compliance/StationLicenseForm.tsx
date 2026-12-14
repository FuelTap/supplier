"use client";

import { FileText } from "lucide-react";
import { useState } from "react";
import FocusedCard from "@/components/admin/ui/FocusedCard";
import { FormField, PillInput, outlinePillClass, primaryPillClass } from "@/components/admin/ui/PillInput";
import { stationLicenseDetailsSchema, type StationLicenseDetails } from "@/lib/validators/stationCompliance";

const fields = [
  { id: "ndmpraLicenseNumber", label: "NMDPRA Retail Outlet License Number", placeholder: "e.g., NMDPRA/RO/LAG/2026/XXXX", type: "text" },
  { id: "ndmpraExpiryDate", label: "NMDPRA Validity", type: "date" },
  { id: "fireServiceCertificateNumber", label: "Federal Fire Service Certificate Number", placeholder: "e.g., FFS/SFC/2026/XXXX", type: "text" },
  { id: "fireServiceExpiryDate", label: "Fire Safety Validity", type: "date" },
] as const;

const emptyDetails: StationLicenseDetails = {
  ndmpraLicenseNumber: "",
  ndmpraExpiryDate: "",
  fireServiceCertificateNumber: "",
  fireServiceExpiryDate: "",
};

export default function StationLicenseForm({
  initialValues = emptyDetails,
  error,
  isSaving,
  preview,
  onCancel,
  onNext,
}: {
  initialValues?: StationLicenseDetails;
  error: string;
  isSaving: boolean;
  preview: boolean;
  onCancel: () => void;
  onNext: (details: StationLicenseDetails) => void;
}) {
  const [values, setValues] = useState(initialValues);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const validation = stationLicenseDetailsSchema.safeParse(values);
  const issues = validation.success ? [] : validation.error.issues;

  return (
    <FocusedCard
      title="Enter Station License Numbers"
      description="Please input the official permit numbers and expiration dates for this branch."
    >
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (isSaving) return;

          if (validation.success) {
            onNext(validation.data);
            return;
          }

          setAttemptedSubmit(true);
          const invalidField = event.currentTarget.elements.namedItem(String(issues[0].path[0]));
          if (invalidField instanceof HTMLInputElement) invalidField.focus();
        }}
      >
        <h2 className="mt-6 flex items-center gap-3 text-base font-medium text-green-500">
          <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-green-50">
            <FileText size={20} />
          </span>
          Station Compliance Details
        </h2>
        <div className="mt-5 grid gap-4 rounded-xl bg-gray-100 p-4">
          {fields.map((field) => {
            const fieldError = attemptedSubmit && issues.find((issue) => issue.path[0] === field.id)?.message;
            const errorId = `${field.id}-error`;

            return (
              <FormField key={field.id} label={field.label} htmlFor={field.id}>
                <PillInput
                  id={field.id}
                  type={field.type}
                  placeholder={"placeholder" in field ? field.placeholder : undefined}
                  className={field.type === "date" ? "min-w-0" : undefined}
                  value={values[field.id]}
                  autoComplete="off"
                  required
                  disabled={isSaving}
                  aria-invalid={fieldError ? true : undefined}
                  aria-describedby={fieldError ? errorId : undefined}
                  onChange={(event) => {
                    const { value } = event.target;
                    setValues((current) => ({ ...current, [field.id]: value }));
                  }}
                />
                {fieldError && <p id={errorId} role="alert" className="text-error text-sm">{fieldError}</p>}
              </FormField>
            );
          })}
        </div>
        {preview && <p className="text-grey-800 mt-5 text-sm">Use sample license details for this preview.</p>}
        {error && <p role="alert" className="text-error mt-5 text-sm">{error}</p>}
        <div className="mt-5 grid gap-3 sm:grid-cols-2 sm:gap-4">
          <button type="button" onClick={onCancel} className={outlinePillClass} disabled={isSaving}>Cancel</button>
          <button type="submit" className={primaryPillClass} disabled={isSaving}>
            {isSaving ? "Saving…" : "Next"}
          </button>
        </div>
      </form>
    </FocusedCard>
  );
}
