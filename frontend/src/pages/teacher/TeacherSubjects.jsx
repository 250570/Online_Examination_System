import { useEffect, useState } from "react";
import { fetchTeacherSubjects } from "../../api/teacher";
import Alert from "../../components/ui/Alert";
import DataTable from "../../components/ui/DataTable";
import { useDebounce } from "../../hooks/useDebounce";

export default function TeacherSubjects() {
  const [subjects, setSubjects] = useState([]);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchTeacherSubjects({ search: debouncedSearch })
      .then((data) => {
        if (!active) return;
        setSubjects(data.subjects || []);
        setError("");
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch]);

  const columns = [
    { key: "code", label: "Code" },
    { key: "name", label: "Subject Name" },
    {
      key: "description",
      label: "Description",
      render: (row) => row.description || "—",
    },
    {
      key: "teacher_name",
      label: "Assigned Teacher",
      render: (row) => row.teacher_name || "Unassigned",
    },
    { key: "exam_count", label: "Exams" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Subjects</h1>
        <p className="mt-1 text-sm text-slate-600">
          View available subjects and exam counts.
        </p>
      </div>

      <Alert>{error}</Alert>

      <div className="rounded-md border border-slate-400/80 bg-white p-5">
        <div className="mb-4 flex justify-end">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subjects..."
            aria-label="Search subjects"
            className="h-10 w-full max-w-xs rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-brand-500"
          />
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">Loading subjects...</p>
        ) : (
          <DataTable
            columns={columns}
            rows={subjects}
            emptyMessage="No subjects found."
          />
        )}
      </div>
    </div>
  );
}
