import { useCallback, useEffect, useState } from "react";
import { useToast } from "../../hooks/useToast";
import {
  createTeacherQuestion,
  deleteTeacherQuestion,
  fetchTeacherExamQuestions,
  fetchTeacherExams,
  updateTeacherQuestion,
} from "../../api/teacher";
import Alert from "../../components/ui/Alert";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import { validateQuestionForm } from "../../utils/Validators";

const EMPTY_QUESTION = {
  questionText: "",
  optionA: "",
  optionB: "",
  optionC: "",
  optionD: "",
  correctOption: "A",
  marks: "1",
};

export default function TeacherQuestions() {
  const toast = useToast();
  const [exams, setExams] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState("");
  const [questions, setQuestions] = useState([]);
  const [loadingExams, setLoadingExams] = useState(true);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_QUESTION);
  const [formErrors, setFormErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadQuestions = useCallback(async (examId) => {
    if (!examId) {
      setQuestions([]);
      return;
    }
    setLoadingQuestions(true);
    setError("");
    try {
      const data = await fetchTeacherExamQuestions(examId);
      setQuestions(data.questions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingQuestions(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchTeacherExams()
      .then((data) => {
        if (!active) return;
        const list = data.exams || [];
        setExams(list);
        if (list.length > 0) {
          setSelectedExamId(String(list[0].id));
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoadingExams(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedExamId) return;
    let active = true;
    fetchTeacherExamQuestions(selectedExamId)
      .then((data) => {
        if (!active) return;
        setQuestions(data.questions || []);
        setError("");
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoadingQuestions(false);
      });

    return () => {
      active = false;
    };
  }, [selectedExamId]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_QUESTION);
    setFormErrors({});
    setServerError("");
    setModalOpen(true);
  }

  function openEdit(q) {
    setEditing(q);
    setForm({
      questionText: q.question_text || "",
      optionA: q.option_a || "",
      optionB: q.option_b || "",
      optionC: q.option_c || "",
      optionD: q.option_d || "",
      correctOption: q.correct_option || "A",
      marks: String(q.marks || 1),
    });
    setFormErrors({});
    setServerError("");
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validateQuestionForm(form);
    setFormErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      const payload = {
        questionText: form.questionText.trim(),
        optionA: form.optionA.trim(),
        optionB: form.optionB.trim(),
        optionC: form.optionC.trim(),
        optionD: form.optionD.trim(),
        correctOption: form.correctOption,
        marks: Number(form.marks) || 1,
      };

      if (editing) {
        const res = await updateTeacherQuestion(editing.id, payload);
        const msg = res.message || "Question updated.";
        setNotice(msg);
        toast(msg);
      } else {
        const res = await createTeacherQuestion(selectedExamId, payload);
        const msg = res.message || "Question added.";
        setNotice(msg);
        toast(msg);
      }
      setModalOpen(false);
      await loadQuestions(selectedExamId);
    } catch (err) {
      setServerError(err.message);
      toast(err.message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(questionId) {
    if (!window.confirm("Delete this question?")) return;
    setError("");
    setNotice("");
    try {
      const res = await deleteTeacherQuestion(questionId);
      const msg = res.message || "Question deleted.";
      setNotice(msg);
      toast(msg);
      await loadQuestions(selectedExamId);
    } catch (err) {
      setError(err.message);
      toast(err.message, "error");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Question Bank</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage multiple-choice questions for your examinations.
          </p>
        </div>
        <Button onClick={openCreate} disabled={!selectedExamId}>
          + Add Question
        </Button>
      </div>

      <Alert type="success">{notice}</Alert>
      <Alert>{error}</Alert>

      <Card>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <label htmlFor="select-exam" className="text-sm font-semibold text-slate-900">
            Select Examination
          </label>
          {loadingExams ? (
            <span className="text-sm text-slate-500">Loading exams...</span>
          ) : (
            <select
              id="select-exam"
              value={selectedExamId}
              onChange={(e) => setSelectedExamId(e.target.value)}
              className="h-10 w-full max-w-md rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-brand-500"
            >
              {exams.length === 0 ? (
                <option value="">No exams available</option>
              ) : (
                exams.map((exam) => (
                  <option key={exam.id} value={exam.id}>
                    {exam.title} ({exam.subject_code})
                  </option>
                ))
              )}
            </select>
          )}
        </div>
      </Card>

      {loadingQuestions ? (
        <p className="py-8 text-center text-sm text-slate-500">Loading questions...</p>
      ) : questions.length === 0 ? (
        <Card>
          <p className="text-center text-sm text-slate-500">
            {selectedExamId
              ? "No questions added to this exam yet."
              : "Create an exam first to start adding questions."}
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {questions.map((q, index) => (
            <Card key={q.id}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Question {index + 1}
                    </span>
                    <Badge tone="published">{q.marks} mark(s)</Badge>
                  </div>
                  <p className="text-base font-semibold text-slate-900">
                    {q.question_text}
                  </p>
                  <div className="grid grid-cols-1 gap-1.5 text-sm text-slate-700 sm:grid-cols-2">
                    {[
                      ["A", q.option_a],
                      ["B", q.option_b],
                      ["C", q.option_c],
                      ["D", q.option_d],
                    ].map(([opt, text]) => (
                      <p
                        key={opt}
                        className={
                          q.correct_option === opt ? "font-semibold text-emerald-700" : ""
                        }
                      >
                        {opt}. {text} {q.correct_option === opt ? "(Correct)" : ""}
                      </p>
                    ))}
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(q)}
                    className="cursor-pointer rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(q.id)}
                    className="cursor-pointer rounded-md border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Question" : "Add Question"}
        subtitle="Enter the question prompt, four options, and the correct answer."
      >
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <Alert>{serverError}</Alert>
          <Input
            id="q-text"
            label="Question Text"
            value={form.questionText}
            onChange={(e) => setForm({ ...form, questionText: e.target.value })}
            error={formErrors.questionText}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              id="q-a"
              label="Option A"
              value={form.optionA}
              onChange={(e) => setForm({ ...form, optionA: e.target.value })}
              error={formErrors.optionA}
            />
            <Input
              id="q-b"
              label="Option B"
              value={form.optionB}
              onChange={(e) => setForm({ ...form, optionB: e.target.value })}
              error={formErrors.optionB}
            />
            <Input
              id="q-c"
              label="Option C"
              value={form.optionC}
              onChange={(e) => setForm({ ...form, optionC: e.target.value })}
              error={formErrors.optionC}
            />
            <Input
              id="q-d"
              label="Option D"
              value={form.optionD}
              onChange={(e) => setForm({ ...form, optionD: e.target.value })}
              error={formErrors.optionD}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="q-correct" className="text-sm font-semibold text-slate-900">
                Correct Option
              </label>
              <select
                id="q-correct"
                value={form.correctOption}
                onChange={(e) => setForm({ ...form, correctOption: e.target.value })}
                className="h-11 rounded-xl border border-slate-400 bg-white px-3 text-sm text-slate-900 outline-none focus:border-brand-500"
              >
                <option value="A">Option A</option>
                <option value="B">Option B</option>
                <option value="C">Option C</option>
                <option value="D">Option D</option>
              </select>
            </div>
            <Input
              id="q-marks"
              type="number"
              label="Marks"
              value={form.marks}
              onChange={(e) => setForm({ ...form, marks: e.target.value })}
              error={formErrors.marks}
            />
          </div>
          <div className="mt-2 flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : editing ? "Save Changes" : "Add Question"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
