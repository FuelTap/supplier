import type { Metadata } from "next";
import { Suspense } from "react";
import PageLoading from "@/components/admin/ui/PageLoading";
import SoftGlow from "@/components/admin/ui/SoftGlow";
import StationComplianceContent from "@/components/substation/compliance/StationComplianceContent";

export const metadata: Metadata = { title: "Station Compliance | FuelTap" };

export default function StationCompliancePage({ searchParams }: PageProps<"/sub/compliance">) {
  return (
    <main className="relative isolate min-h-dvh bg-[#F8F9FB]">
      <SoftGlow className="opacity-40" />
      <Suspense fallback={<PageLoading />}>
        <StationComplianceContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

