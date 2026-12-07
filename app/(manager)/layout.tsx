import { Suspense } from "react";
import Header from "@/components/admin/Header";
import { AuthProvider } from "@/context/AuthProvider";
import { requireAccess } from "@/lib/server/access";
import SoftGlow from "@/components/admin/ui/SoftGlow";
import { WorkspaceLayoutSkeleton } from "@/components/admin/ui/SupplierSkeletons";

export default function ManagerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate min-h-dvh bg-[#F8F9FB]">
      <SoftGlow className="opacity-40" />
      <Suspense fallback={<WorkspaceLayoutSkeleton variant="manager" />}>
        <ManagerContent>{children}</ManagerContent>
      </Suspense>
    </div>
  );
}

async function ManagerContent({ children }: { children: React.ReactNode }) {
  const user = await requireAccess("manager");
  return (
    <AuthProvider initialUser={user}>
      <Header variant="manager" />
      <main className="container pt-8 pb-16 md:pt-30">{children}</main>
    </AuthProvider>
  );
}
