import type { Metadata } from "next";
import { Suspense } from "react";
import ManagerDashboardContent from "@/components/substation/dashboard/ManagerDashboardContent";
import ManagerDashboardSkeleton from "@/components/substation/dashboard/ManagerDashboardSkeleton";
import { getUserProfile } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Dashboard | FuelTap" };

export default async function ManagerDashboardPage({
  searchParams,
}: PageProps<"/sub">) {
  // const user = await getUserProfile();

  // console.log("user details", user);
  return (
    <Suspense fallback={<ManagerDashboardSkeleton />}>
      <ManagerDashboardContent searchParams={searchParams} />
    </Suspense>
  );
}
