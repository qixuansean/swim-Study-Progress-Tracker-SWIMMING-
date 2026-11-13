import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";

export default async function HomePage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const role = (session.user as any).role;
  if (role === "PARENT") redirect("/parent/dashboard");
  if (role === "TEACHER") redirect("/teacher/dashboard");
  if (role === "ADMIN") redirect("/admin/dashboard");

  redirect("/login");
}