import { Metadata } from "next";
import { Suspense } from "react";
import PageLoading from "@/components/admin/ui/PageLoading";
import LoginForm from "@/components/admin/auth/LoginForm";

export const metadata: Metadata = {
  title: "Log In | FuelTap Supplier",
};

export default function AdminLoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <Suspense fallback={<PageLoading />}>
      {searchParams.then(({ accountType }) => (
        <LoginForm initialType={accountType === "manager" ? "manager" : "supplier"} />
      ))}
    </Suspense>
  );
}
