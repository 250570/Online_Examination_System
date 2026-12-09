import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";

const steps = [
  {
    step: "01",
    title: "Admin Authenticates",
    detail:
      "Authorized administrators sign in through the dedicated Admin Login portal using verified credentials.",
  },
  {
    step: "02",
    title: "Provision Teachers & Students",
    detail:
      "Admin creates Teacher and Student accounts, assigns roles, and manages account statuses.",
  },
  {
    step: "03",
    title: "Configure Subjects & Exams",
    detail:
      "Set up subjects, attach question banks, publish exams, and monitor system activity from the dashboard.",
  },
];

export default function HowItWorks() {
  return (
    <section id="workflow" className="bg-slate-50 py-16">
      <Container>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Admin-First Workflow
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Streamlined administration from initial login to live exam setup.
            </p>
          </div>
          <Button as={Link} to="/terms" variant="outline">
            Read Terms &amp; Conditions
          </Button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {steps.map((item) => (
            <div
              key={item.step}
              className="rounded-md border border-slate-300 bg-white p-5"
            >
              <span className="inline-block rounded-md bg-navy-900 px-2.5 py-1 text-xs font-bold text-white">
                Step {item.step}
              </span>
              <h3 className="mt-3 text-base font-bold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
