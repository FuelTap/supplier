"use client";

import { Camera, IdCard, Upload, X } from "lucide-react";
import { useState } from "react";
import { useDropzone, type FileRejection } from "react-dropzone";
import { KYB_MAX_FILE_SIZE } from "@/lib/validators/kybAdminSchema";

export default function DocumentUploadSection({
  title,
  label,
  hint,
  icon,
  file,
  disabled,
  onFile,
  allowPdf = false,
}: {
  title: string;
  label: string;
  hint: string;
  icon: "upload" | "camera";
  allowPdf?: boolean;
  file: File | null;
  disabled: boolean;
  onFile: (file: File | null) => void;
}) {
  const [error, setError] = useState("");
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      "image/png": [".png"],
      "image/jpeg": [".jpg", ".jpeg"],
      ...(allowPdf ? { "application/pdf": [".pdf"] } : {}),
    },
    multiple: false,
    maxSize: KYB_MAX_FILE_SIZE,
    disabled,
    onDrop: (accepted: File[], rejected: FileRejection[]) => {
      if (rejected.length) {
        setError(
          allowPdf
            ? "Choose one PDF, PNG, or JPEG file, no larger than 5 MB."
            : "Choose one PNG or JPEG file, no larger than 5 MB.",
        );
        return;
      }
      setError("");
      if (accepted[0]) onFile(accepted[0]);
    },
  });

  return (
    <section className="rounded-xl bg-gray-100 p-4">
      <h2 className="flex items-center gap-3 text-lg font-medium text-green-500">
        <span
          aria-hidden="true"
          className="flex size-10 items-center justify-center rounded-full bg-green-50"
        >
          <Camera size={20} />
        </span>
        {title}
      </h2>
      <p className="mt-4 text-base text-black">{label}</p>

      <div
        {...getRootProps({ "aria-label": `${label}. Click to upload` })}
        className="border-primary-400 mt-4 flex h-31 cursor-pointer flex-col items-center justify-center gap-3 rounded-sm border-2 border-dashed text-center aria-disabled:cursor-not-allowed"
      >
        <input {...getInputProps()} />
        {icon === "upload" ? (
          <Upload className="text-black" size={30} aria-hidden="true" />
        ) : (
          <Camera className="text-neutra-600" size={30} aria-hidden="true" />
        )}
        <span className="text-primary-500 text-lg">
          {isDragActive ? "Drop the file here" : "Click to upload"}
        </span>
      </div>
      <p className="text-grey-800 mt-3 text-sm">{hint}</p>
      {error && (
        <p role="alert" className="text-error mt-2 text-sm">
          {error}
        </p>
      )}

      {file && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-gray-100 bg-white px-3 py-3 sm:gap-4 sm:px-5 sm:py-4">
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-500"
          >
            <IdCard size={22} />
          </span>
          <span className="min-w-0 flex-1 truncate text-base text-black">
            {file.name}
          </span>
          <button
            type="button"
            onClick={() => onFile(null)}
            disabled={disabled}
            aria-label={`Remove ${file.name}`}
            className="flex h-11 shrink-0 cursor-pointer items-center gap-3 rounded-full border border-gray-200 px-2.5 text-sm sm:px-4 text-black hover:bg-gray-100"
          >
            Remove <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}
