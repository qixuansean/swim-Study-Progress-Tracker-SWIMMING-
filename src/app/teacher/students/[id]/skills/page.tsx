import { redirect } from "next/navigation";

export default function StudentSkillsRedirectPage({
  params
}: {
  params: { id: string };
}) {
  redirect(`/teacher/students/${params.id}`);
}
