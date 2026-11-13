import { prisma } from "@/lib/db";
import { requireSession, ok, handleApiError } from "@/lib/api-helpers";
import { assertTeacher } from "@/lib/permissions";
import { computeAttendanceStats, missedLessons, attendanceRateLabel } from "@/lib/attendance-stats";

export async function GET() {
  try {
    const session = await requireSession();
    assertTeacher((session.user as any).role);

    const teacher = await prisma.teacher.findUnique({
      where: { userId: (session.user as any).id },
      select: { id: true }
    });
    if (!teacher) return ok([]);

    const assignments = await prisma.studentTeacherAssignment.findMany({
      where: { teacherId: teacher.id, endedAt: null },
      include: {
        student: {
          include: {
            currentLevel: true,
            lessons: { orderBy: { lessonDate: "desc" }, take: 30 }
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    const data = assignments.map((a) => {
      const lessons = a.student.lessons || [];
      const stats = computeAttendanceStats(lessons);
      const missed = missedLessons(lessons);
      const lastMissed = missed[0];

      return {
        ...a.student,
        attendanceStats: {
          ...stats,
          lastMissedAt: lastMissed ? new Date(lastMissed.lessonDate).toISOString() : null,
          lastMissedNote: lastMissed?.content || null,
          attendanceRateLabel: attendanceRateLabel(stats.rate)
        } as any
      };
    });

    return ok(data);
  } catch (e) {
    return handleApiError(e);
  }
}