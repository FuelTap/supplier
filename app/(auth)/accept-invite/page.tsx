import type { Metadata } from "next";
import { Suspense } from "react";
import ManagerInvitationEntry from "@/components/admin/auth/ManagerInvitationEntry";
import PageLoading from "@/components/admin/ui/PageLoading";

export const metadata: Metadata = { title: "Accept Invitation | FuelTap" };

export default function AcceptInvitePage({ searchParams }: PageProps<"/accept-invite">) {
  return (
    <Suspense fallback={<PageLoading />}>
      {searchParams.then(({ token }) =>
        <ManagerInvitationEntry token={token} />,
      )}
    </Suspense>
  );
}
