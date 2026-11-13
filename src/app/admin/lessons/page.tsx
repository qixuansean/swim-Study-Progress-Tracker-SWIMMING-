import { prisma } from "@/lib/db";
import { attendanceBadgeClass, attendanceLabel } from "@/lib/attendance";

export const dynamic = "force-dynamic";

export default async function AdminLessonsPage() {
  const lessons = await prisma.lessonRecord.findMany({
    orderBy: { lessonDate: "desc" },
    take: 200,
    include: {
      student: { select: { id: true, fullName: true } },
      teacher: { select: { id: true, fullName: true } }
    }
  });

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-bold text-primary mb-6">全部课程记录</h1>

      {lessons.length === 0 ? (
        <div className="bg-white rounded-xl p-6 shadow-sm text-sm text-primary/60">
          暂无课程记录。
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-breeze text-primary/80">
              <tr>
                <th className="text-left px-4 py-3">日期</th>
                <th className="text-left px-4 py-3">时间</th>
                <th className="text-left px-4 py-3">学生</th>
                <th className="text-left px-4 py-3">老师</th>
                <th className="text-left px-4 py-3">考勤</th>
                <th className="text-left px-4 py-3">内容</th>
                <th className="text-left px-4 py-3">情况说明</th>
              </tr>
            </thead>
            <tbody>
              {lessons.map((l) => (
                <tr key={l.id} className="border-t border-teal/10">
                  <td className="px-4 py-3 text-xs text-primary/60 whitespace-nowrap">
                    {new Date(l.lessonDate).toLocaleDateString("zh-CN")}
                  </td>
                  <td className="px-4 py-3 text-xs text-primary/60">
                    {l.startTime && l.endTime ? `${l.startTime}–${l.endTime}` : "—"}
                  </td>
                  <td className="px-4 py-3">{l.student.fullName}</td>
                  <td className="px-4 py-3">{l.teacher.fullName}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] ${attendanceBadgeClass(
                        l.attendance
                      )}`}
                    >
                      {attendanceLabel(l.attendance)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-primary/80 max-w-xs truncate">{l.content}</td>
                  <td className="px-4 py-3 text-xs text-primary/80 max-w-xs truncate">{l.incidentNote || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}