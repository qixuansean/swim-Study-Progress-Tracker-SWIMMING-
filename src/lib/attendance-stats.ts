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

export type AttendanceRecordLike = {
  attendance?: string | null;
  lessonDate?: Date | string;
};

export type MissedLessonLike = {
  id: string;
  lessonDate: Date | string;
  content?: string | null;
  attendance: string;
  startTime?: string | null;
  endTime?: string | null;
};

export type AttendanceStats = {
  total: number;
  present: number;
  absent: number;
  leave: number;
  rate: number | null;
};

/**
 * 基于课程记录计算出勤率：
 * - total：实际产生考勤记录的课时数（PRESENT + ABSENT + LEAVE 计入考勤池）
 * - present：到课数
 * - absent：缺席数
 * - leave：请假数
 * - rate：到课率 = present / (present + absent) * 100，保留一位小数；无考勤数据时为 null
 */
export function computeAttendanceStats(lessons: AttendanceRecordLike[]): AttendanceStats {
  const relevant = lessons.filter(
    (l) => l.attendance === "PRESENT" || l.attendance === "ABSENT" || l.attendance === "LEAVE"
  );
  const present = relevant.filter((l) => l.attendance === "PRESENT").length;
  const absent = relevant.filter((l) => l.attendance === "ABSENT").length;
  const leave = relevant.filter((l) => l.attendance === "LEAVE").length;

  const denominator = present + absent;
  const rate = denominator > 0 ? Math.round((present / denominator) * 1000) / 10 : null;

  return { total: relevant.length, present, absent, leave, rate };
}

/** 计算某学生近期考勤中的「没来的课」列表（缺席/请假） */
export function missedLessons(
  lessons: Array<AttendanceRecordLike & MissedLessonLike>
): MissedLessonLike[] {
  return lessons
    .filter(
      (l) =>
        (l.attendance === "ABSENT" || l.attendance === "LEAVE") &&
        l.lessonDate !== undefined &&
        l.lessonDate !== null
    )
    .sort(
      (a, b) =>
        new Date(b.lessonDate as Date | string).getTime() -
        new Date(a.lessonDate as Date | string).getTime()
    );
}

export function attendanceRateLabel(rate: number | null) {
  if (rate === null) return "暂无考勤数据";
  if (rate >= 90) return "表现优秀";
  if (rate >= 70) return "表现良好";
  if (rate >= 50) return "需要关注";
  return "出勤偏低";
}
