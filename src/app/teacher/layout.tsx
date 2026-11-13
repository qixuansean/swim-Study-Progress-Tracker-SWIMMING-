import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { TeacherNav } from "@/components/layout/TeacherNav";
import { AppShell } from "@/components/layout/AppShell";

export default async function TeacherLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const role = (session.user as any).role;
  if (role !== "TEACHER") redirect("/login");

  return (
    <AppShell
      userName={session.user?.email || "老师"}
      roleLabel="老师端"
      nav={<TeacherNav />}
    >
      {children}
    </AppShell>
  );
}