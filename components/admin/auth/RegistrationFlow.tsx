"use client";

import { useState } from "react";
import Link from "next/link";
import SuccessCard from "@/components/admin/ui/SuccessCard";
import type { LoginAccountType } from "@/lib/validators/authSchema";
import AccountTypeSelector from "./AccountTypeSelector";
import StepHeading from "./AuthStepHeading";
import RegistrationOtpForm from "./RegistrationOtpForm";
import SupplierRegistrationForm from "./SupplierRegistrationForm";

export default function RegistrationFlow({ initialType }: { initialType: LoginAccountType }) {
  const [type, setType] = useState(initialType);
  const [email, setEmail] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);

  if (verified) {
    return <SuccessCard title="All set!" primary={{ label: "Log In", href: "/login" }}>
      Your supplier account is ready. Sign in to get started.
    </SuccessCard>;
  }

  if (email) {
    return <RegistrationOtpForm email={email} onVerified={() => setVerified(true)} onBack={() => setEmail(null)} />;
  }

  return (
    <>
      <StepHeading title="Welcome to FuelTap" text="Choose your account type to get started." />
      <div className="mt-6"><AccountTypeSelector value={type} onChange={setType} /></div>
      {type === "supplier" ? <SupplierRegistrationForm onCodeSent={setEmail} /> : (
        <p className="text-grey-800 mt-5 text-base">
          Open the invitation link from your supplier administrator to set your password.
        </p>
      )}
      <p className="mt-6 text-center">Already have an account?{" "}
        <Link href={`/login?accountType=${type}`} className="text-primary-500 font-medium hover:underline">Log in</Link>
      </p>
    </>
  );
}
