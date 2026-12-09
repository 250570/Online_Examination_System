import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchDashboard } from "../api/admin";
import Alert from "../components/ui/Alert";
import DataTable from "../components/ui/DataTable";
import {
  ExamsIcon,
  QuestionCircleIcon,
  SubjectsIcon,
  TeacherIcon,
  UsersIcon,
} from "../components/ui/Icons";
import StatCard from "../components/ui/StatCard";

function formatActivityTime(isoString) {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalQuestions: 0,
    totalSubjects: 0,
    totalExams: 0,
  });
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchDashboard()
      .then((data) => {
        if (!active) return;
        setStats(data.stats);
        setActivities(data.recentActivities || []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const activityColumns = [
    { key: "action", label: "Action" },
    { key: "user_name", label: "User" },
    {
      key: "created_at",
      label: "Time",
      render: (row) => formatActivityTime(row.created_at),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-600">
          Overview of system activities
        </p>
      </div>

      <Alert>{error}</Alert>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="h-22 animate-pulse rounded-md border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Row 1: 3 KPI Cards matching Figma MacBook Air - 2 */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard
              icon={<UsersIcon className="h-10 w-10" />}
              label="Total Students"
              value={stats.totalStudents}
              onClick={() => navigate("/users?role=student")}
            />
            <StatCard
              icon={<TeacherIcon className="h-10 w-10" />}
              label="Total Teacher"
              value={stats.totalTeachers}
              onClick={() => navigate("/users?role=teacher")}
            />
            <StatCard
              icon={<QuestionCircleIcon className="h-10 w-10" />}
              label="Total Questions"
              value={stats.totalQuestions}
              onClick={() => navigate("/exams")}
            />
          </div>

          {/* Row 2: 2 Wider KPI Cards matching Figma MacBook Air - 2 */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <StatCard
              icon={<SubjectsIcon className="h-10 w-10" />}
              label="Total Subjects"
              value={stats.totalSubjects}
              onClick={() => navigate("/subjects")}
            />
            <StatCard
              icon={<ExamsIcon className="h-10 w-10" />}
              label="Total Exams"
              value={stats.totalExams}
              onClick={() => navigate("/exams")}
            />
          </div>
        </div>
      )}

      {/* Recent Activities Section matching Figma MacBook Air - 2 */}
      <section className="rounded-md border border-slate-400/80 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            Recent Activities
          </h2>
          <Link
            to="/reports"
            className="text-sm font-semibold text-brand-500 hover:underline"
          >
            View All
          </Link>
        </div>

        <DataTable
          columns={activityColumns}
          rows={activities}
          emptyMessage={
            loading
              ? "Loading recent activities..."
              : "No recent activities yet. Create teachers, students, subjects, or exams to populate this log."
          }
        />
      </section>
    </div>
  );
}
