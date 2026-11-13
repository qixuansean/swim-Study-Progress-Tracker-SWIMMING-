import { redirect } from "next/navigation";

export default function NewLessonRedirectPage() {
  redirect("/teacher/lessons");
}