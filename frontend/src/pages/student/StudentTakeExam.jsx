import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  fetchExamToTake,
  fetchStudentAttempts,
  submitExamAttempt,
  updateStudentAttempt,
} from "../../api/student";
import ProctoringMonitor from "../../components/exam/ProctoringMonitor";
import Alert from "../../components/ui/Alert";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import { useToast } from "../../hooks/useToast";
import { uploadUrl } from "../../utils/urls";

const MAX_TAB_SWITCHES = 3;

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

  const [tabSwitches, setTabSwitches] = useState(0);
  const [cameraWarnings, setCameraWarnings] = useState(0);
  const [proctoringLog, setProctoringLog] = useState([]);
  const [warningBanner, setWarningBanner] = useState("");
  const autoSubmittedRef = useRef(false);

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
            setTabSwitches(found.tab_switches || 0);
            setCameraWarnings(found.camera_warnings || 0);
            setProctoringLog(Array.isArray(found.proctoring_log) ? found.proctoring_log : []);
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

  const submitAttempt = useCallback(
    async (status, overrides = {}) => {
      setError("");
      setSaving(true);
      const payload = {
        answers,
        notes,
        tabSwitches: overrides.tabSwitches ?? tabSwitches,
        cameraWarnings: overrides.cameraWarnings ?? cameraWarnings,
        proctoringLog: overrides.proctoringLog ?? proctoringLog,
        status,
      };
      try {
        if (attemptId) {
          await updateStudentAttempt(attemptId, payload);
        } else {
          await submitExamAttempt(examId, payload);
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
    },
    [
      answers,
      notes,
      tabSwitches,
      cameraWarnings,
      proctoringLog,
      attemptId,
      examId,
      toast,
      navigate,
    ],
  );

  // Tab switching detection (visibilitychange + window blur)
  useEffect(() => {
    if (loading || !exam || questions.length === 0) return;

    let lastSwitchAt = 0;

    function recordTabSwitch(source) {
      const now = Date.now();
      if (now - lastSwitchAt < 1000) return;
      lastSwitchAt = now;

      setTabSwitches((prev) => {
        const nextCount = prev + 1;
        const entry = {
          type: "tab_switch",
          detail: `Tab/window switch (${source}) #${nextCount}`,
          at: new Date().toISOString(),
        };
        setProctoringLog((logs) => {
          const nextLogs = [...logs, entry].slice(-50);
          if (nextCount >= MAX_TAB_SWITCHES && !autoSubmittedRef.current) {
            autoSubmittedRef.current = true;
            toast(
              "Maximum tab switches reached. Exam auto-submitted.",
              "error",
            );
            submitAttempt("submitted", {
              tabSwitches: nextCount,
              proctoringLog: nextLogs,
            });
          }
          return nextLogs;
        });

        const msg = `Tab switching detected (${nextCount}/${MAX_TAB_SWITCHES}). Auto-submits at ${MAX_TAB_SWITCHES}.`;
        setWarningBanner(msg);
        if (nextCount < MAX_TAB_SWITCHES) {
          toast(msg, "error");
        }
        return nextCount;
      });
    }

    function handleVisibility() {
      if (document.hidden) recordTabSwitch("tab hidden");
    }

    function handleBlur() {
      recordTabSwitch("window blur");
    }

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
    };
  }, [loading, exam, questions.length, toast, submitAttempt]);

  // Block copy / cut / paste shortcuts while taking the exam
  useEffect(() => {
    if (loading || !exam) return;

    function handleKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && ["c", "x", "v", "a"].includes(e.key.toLowerCase())) {
        const tag = e.target?.tagName?.toLowerCase();
        if (tag !== "textarea") {
          e.preventDefault();
          toast("Copy and text selection are disabled during the exam.", "error");
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [loading, exam, toast]);

  const handleCameraWarning = useCallback(
    (reason) => {
      setCameraWarnings((prev) => prev + 1);
      setProctoringLog((logs) => [
        ...logs,
        { type: "camera", detail: reason, at: new Date().toISOString() },
      ].slice(-50));
      setWarningBanner(`Camera alert: ${reason}`);
      toast(`Camera alert: ${reason}`, "error");
    },
    [toast],
  );

  function blockClipboard(e) {
    e.preventDefault();
    toast("Copy, paste, and right-click are disabled during the exam.", "error");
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
    <div
      onCopy={blockClipboard}
      onCut={blockClipboard}
      onContextMenu={blockClipboard}
      className="select-none space-y-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{exam?.title}</h1>
          <p className="mt-1 text-sm text-slate-600">
            Duration: {exam?.duration_minutes} mins · Total Marks: {exam?.total_marks} ·
            Passing Marks: {exam?.passing_marks}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge tone={tabSwitches > 0 ? "draft" : "published"}>
              Tab Switches: {tabSwitches}/{MAX_TAB_SWITCHES}
            </Badge>
            <Badge tone={cameraWarnings > 0 ? "draft" : "published"}>
              Camera Warnings: {cameraWarnings}
            </Badge>
            <Badge tone="student">Copy Protected</Badge>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <ProctoringMonitor active={questions.length > 0} onWarning={handleCameraWarning} />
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

      <Alert>{warningBanner}</Alert>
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
              className="mt-2 w-full select-text rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-brand-500"
            />

            <div className="mt-4 flex flex-wrap justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={() => submitAttempt("in_progress")}
              >
                Save Draft
              </Button>
              <Button
                type="button"
                disabled={saving}
                onClick={() => submitAttempt("submitted")}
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
