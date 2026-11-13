export const ATTENDANCE_OPTIONS = [
  { value: "PRESENT", label: "到课" },
  { value: "LEAVE", label: "请假" },
  { value: "ABSENT", label: "缺席" }
] as const;

export type AttendanceValue = (typeof ATTENDANCE_OPTIONS)[number]["value"];

export function attendanceLabel(value?: string | null) {
  return (
    ATTENDANCE_OPTIONS.find((item) => item.value === value)?.label || "到课"
  );
}

export function attendanceBadgeClass(value?: string | null) {
  switch (value) {
    case "ABSENT":
      return "bg-orange text-white";
    case "LEAVE":
      return "bg-breeze text-primary border border-teal/40";
    default:
      return "bg-teal text-primary";
  }
}
