import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { ParentNav } from "@/components/layout/ParentNav";
import { AppShell } from "@/components/layout/AppShell";

export default async function ParentLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const role = (session.user as any).role;
  if (role !== "PARENT") redirect("/login");

  return (
    <AppShell
      userName={session.user?.email || "家长"}
      roleLabel="家长端"
      nav={<ParentNav />}
    >
      {children}
    </AppShell>
  );
}