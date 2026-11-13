import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { AdminNav } from "@/components/layout/AdminNav";
import { AppShell } from "@/components/layout/AppShell";

export default async function AdminLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const role = (session.user as any).role;
  if (role !== "ADMIN") redirect("/login");

  return (
    <AppShell
      userName={session.user?.email || "管理员"}
      roleLabel="管理员后台"
      nav={<AdminNav />}
    >
      {children}
    </AppShell>
  );
}