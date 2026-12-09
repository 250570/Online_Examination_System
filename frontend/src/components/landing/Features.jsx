import Container from "../layout/Container";
import {
  ExamsIcon,
  QuestionCircleIcon,
  ReportsIcon,
  SubjectsIcon,
  UsersIcon,
} from "../ui/Icons";

const featureList = [
  {
    title: "Centralized User Provisioning",
    description:
      "Administrators create and manage Teacher and Student accounts securely with no open public registration.",
    icon: UsersIcon,
  },
  {
    title: "Subject & Faculty Mapping",
    description:
      "Organize courses by subject code and assign responsible teachers from one structured directory.",
    icon: SubjectsIcon,
  },
  {
    title: "Exam Scheduling & Question Bank",
    description:
      "Configure exam duration, passing marks, publication status, and multiple-choice question banks.",
    icon: ExamsIcon,
  },
  {
    title: "Real-Time Overview & Audit Logs",
    description:
      "Track total students, teachers, subjects, exams, questions, and recent administrative actions live.",
    icon: ReportsIcon,
  },
  {
    title: "Structured Question Management",
    description:
      "Maintain clear options and grading marks per question with instant dashboard totals.",
    icon: QuestionCircleIcon,
  },
];

export default function Features() {
  return (
    <section id="features" className="border-b border-slate-200 bg-white py-16">
      <Container>
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Built for Controlled Academic Assessment
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Designed around an Admin-first governance model so every account,
            subject, and exam stays verified.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featureList.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-md border border-slate-300 bg-white p-5 shadow-xs"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-brand-50 text-navy-900">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
