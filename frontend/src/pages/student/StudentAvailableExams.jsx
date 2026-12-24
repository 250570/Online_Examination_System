import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchStudentExams } from "../../api/student";
import Alert from "../../components/ui/Alert";
import Badge from "../../components/ui/Badge";
import DataTable from "../../components/ui/DataTable";
import { useDebounce } from "../../hooks/useDebounce";
import { uploadUrl } from "../../utils/urls";

export default function StudentAvailableExams() {
  const [exams, setExams] = useState([]);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchStudentExams({ search: debouncedSearch })
      .then((data) => {
        if (!active) return;
        setExams(data.exams || []);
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
    { key: "title", label: "Exam Title" },
    {
      key: "subject_name",
      label: "Subject",
      render: (row) => `${row.subject_code} — ${row.subject_name}`,
    },
    {
      key: "duration_minutes",
      label: "Duration",
      render: (row) => `${row.duration_minutes} mins`,
    },
    {
      key: "total_marks",
      label: "Marks",
      render: (row) => `${row.total_marks} (Pass: ${row.passing_marks})`,
    },
    { key: "question_count", label: "Questions" },
    {
      key: "document_path",
      label: "PDF",
      render: (row) =>
        row.document_path ? (
          <a
            href={uploadUrl(row.document_path)}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-semibold text-brand-600 hover:underline"
          >
            View PDF
          </a>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <Badge tone={row.status}>{row.status}</Badge>,
    },
    {
      key: "actions",
      label: "Action",
      render: (row) => (
        <Link
          to={`/student/exams/${row.id}/take`}
          className="inline-flex rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
        >
          Start Exam
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Available Exams</h1>
        <p className="mt-1 text-sm text-slate-600">
          Browse published examinations ready for assessment.
        </p>
      </div>

      <Alert>{error}</Alert>

      <div className="rounded-md border border-slate-400/80 bg-white p-5">
        <div className="mb-4 flex justify-end">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search available exams..."
            aria-label="Search available exams"
            className="h-10 w-full max-w-xs rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-brand-500"
          />
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">Loading exams...</p>
        ) : (
          <DataTable
            columns={columns}
            rows={exams}
            emptyMessage="No published exams are available right now."
          />
        )}
      </div>
    </div>
  );
}
