import type { Metadata } from "next";
import { Suspense } from "react";
import ManagerInvitationEntry from "@/components/admin/auth/ManagerInvitationEntry";
import RegistrationFlow from "@/components/admin/auth/RegistrationFlow";
import PageLoading from "@/components/admin/ui/PageLoading";

export const metadata: Metadata = { title: "Create Account | FuelTap" };

export default function RegisterPage({ searchParams }: PageProps<"/register">) {
  return (
    <Suspense fallback={<PageLoading />}>
      {searchParams.then(({ token, accountType }) => (
        token !== undefined
          ? <ManagerInvitationEntry token={token} />
          : <RegistrationFlow initialType={accountType === "manager" ? "manager" : "supplier"} />
      ))}
    </Suspense>
  );
}
