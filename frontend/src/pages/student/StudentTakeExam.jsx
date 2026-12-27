import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useToast } from "../../hooks/useToast";
import {
  fetchExamToTake,
  fetchStudentAttempts,
  submitExamAttempt,
  updateStudentAttempt,
} from "../../api/student";
import Alert from "../../components/ui/Alert";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import { uploadUrl } from "../../utils/urls";

export default function StudentTakeExam() {
  const { examId } = useParams();
  const [searchParams] = useSearchParams();
  const attemptId = searchParams.get("attemptId");
  const navigate = useNavigate();
  const toast = useToast();

  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchExamToTake(examId),
      attemptId ? fetchStudentAttempts({ status: "in_progress" }) : Promise.resolve(null),
    ])
      .then(([examData, attemptData]) => {
        if (!active) return;
        setExam(examData.exam);
        setQuestions(examData.questions || []);
        if (attemptId && attemptData?.attempts) {
          const found = attemptData.attempts.find(
            (a) => String(a.id) === String(attemptId),
          );
          if (found) {
            setAnswers(found.answers || {});
            setNotes(found.notes || "");
          }
        }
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
  }, [examId, attemptId]);

  async function handleAction(status) {
    setError("");
    setSaving(true);
    try {
      if (attemptId) {
        await updateStudentAttempt(attemptId, { answers, notes, status });
      } else {
        await submitExamAttempt(examId, { answers, notes, status });
      }
      toast(status === "submitted" ? "Exam submitted successfully!" : "Draft saved.");
      navigate(status === "submitted" ? "/student/results" : "/student/my-exams", {
        replace: true,
      });
    } catch (err) {
      setError(err.message);
      toast(err.message, "error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <p className="py-10 text-center text-sm text-slate-500">Loading examination...</p>
    );
  }

  if (error && !exam) {
    return (
      <div className="space-y-4">
        <Alert>{error}</Alert>
        <Button as={Link} to="/student/available-exams" variant="outline">
          Back to Available Exams
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{exam?.title}</h1>
          <p className="mt-1 text-sm text-slate-600">
            Duration: {exam?.duration_minutes} mins · Total Marks: {exam?.total_marks} ·
            Passing Marks: {exam?.passing_marks}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {exam?.document_path && (
            <Button
              as="a"
              href={uploadUrl(exam.document_path)}
              target="_blank"
              rel="noreferrer"
              variant="outline"
            >
              Instructions PDF
            </Button>
          )}
          <Button as={Link} to="/student/available-exams" variant="outline">
            Back
          </Button>
        </div>
      </div>

      <Alert>{error}</Alert>

      {questions.length === 0 ? (
        <Card>
          <p className="text-sm text-slate-600">
            This exam does not have any questions yet.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {questions.map((q, index) => (
            <Card key={q.id}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Question {index + 1}
                </span>
                <Badge tone="published">{q.marks} mark(s)</Badge>
              </div>
              <p className="mt-2 text-base font-semibold text-slate-900">
                {q.question_text}
              </p>

              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {[
                  ["A", q.option_a],
                  ["B", q.option_b],
                  ["C", q.option_c],
                  ["D", q.option_d],
                ].map(([opt, label]) => (
                  <label
                    key={opt}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                      answers[String(q.id)] === opt
                        ? "border-brand-500 bg-brand-50 font-semibold text-brand-700"
                        : "border-slate-300 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`q-${q.id}`}
                      value={opt}
                      checked={answers[String(q.id)] === opt}
                      onChange={() =>
                        setAnswers((prev) => ({ ...prev, [String(q.id)]: opt }))
                      }
                      className="accent-brand-600"
                    />
                    <span>
                      {opt}. {label}
                    </span>
                  </label>
                ))}
              </div>
            </Card>
          ))}

          <Card>
            <label htmlFor="attempt-notes" className="text-sm font-semibold text-slate-900">
              Attempt Notes (Optional)
            </label>
            <textarea
              id="attempt-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any personal notes for this attempt..."
              className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-brand-500"
            />

            <div className="mt-4 flex flex-wrap justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={() => handleAction("in_progress")}
              >
                Save Draft
              </Button>
              <Button
                type="button"
                disabled={saving}
                onClick={() => handleAction("submitted")}
              >
                {saving ? "Submitting..." : "Submit Exam"}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
