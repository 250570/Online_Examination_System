import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";

const sections = [
  {
    title: "1. Account Access & Provisioning",
    body: "The Online Examination System operates under an Admin-first governance model. Public self-registration is disabled; Teacher and Student accounts are provisioned and managed exclusively by authorized System Administrators. Users must keep their login credentials confidential and must not share accounts.",
  },
  {
    title: "2. Examination Integrity & Conduct",
    body: "All assessments administered through this platform are subject to academic honesty policies. Unauthorized collaboration, impersonation, tampering with exam timers or question banks, or attempting to bypass access controls is strictly prohibited.",
  },
  {
    title: "3. Administrative Authority & Audit Logging",
    body: "System Administrators maintain authority to create, update, deactivate, or remove accounts, subjects, exams, and questions. Administrative actions—including account provisioning, subject additions, exam creation, and password changes—are recorded in the system activity log for accountability.",
  },
  {
    title: "4. Data Privacy & Security",
    body: "User records, credentials (stored using cryptographic hashing), and examination records are processed solely for institutional assessment and administration. Authentication tokens are transmitted via HTTP-only cookies to protect active sessions.",
  },
  {
    title: "5. Policy Updates",
    body: "The institution reserves the right to update these Terms and Conditions as examination policies or platform capabilities evolve. Continued access to the platform constitutes acceptance of the current terms.",
  },
];

export default function Terms() {
  return (
    <div className="bg-white py-12 sm:py-16">
      <Container className="max-w-4xl">
        <div className="rounded-md border border-slate-300 bg-white p-6 sm:p-8">
          <div className="border-b border-slate-200 pb-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-500">
              Online Examination System
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              Terms &amp; Conditions
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Please review the usage policies, account rules, and examination
              integrity guidelines governing this platform.
            </p>
          </div>

          <div className="mt-6 space-y-6">
            {sections.map((section) => (
              <section key={section.title} className="space-y-1.5">
                <h2 className="text-base font-bold text-slate-900">
                  {section.title}
                </h2>
                <p className="text-sm leading-relaxed text-slate-600">
                  {section.body}
                </p>
              </section>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
            <Button as={Link} to="/" variant="outline">
              Back to Home
            </Button>
            <Button as={Link} to="/login">
              Proceed to Admin Login
            </Button>
          </div>
        </div>
      </Container>
    </div>
  );
}
