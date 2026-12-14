import { getInvite } from "@/lib/server/admin/auth";
import { isAdminMockAuth } from "@/lib/server/admin/session";
import AdminInviteForm, { InvalidInvite } from "./AdminInviteForm";
import ManagerInvitationForm from "./ManagerInvitationForm";

export default async function ManagerInvitationEntry({ token }: { token?: string | string[] }) {
  if (typeof token !== "string" || !token.trim()) {
    return <InvalidInvite message="This invitation link is incomplete." />;
  }

  if (isAdminMockAuth()) {
    const invite = await getInvite(token);
    if (invite.success) return <AdminInviteForm invite={invite.data} />;
  }

  return <ManagerInvitationForm token={token} />;
}
