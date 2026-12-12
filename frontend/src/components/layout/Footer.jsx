import { Link } from "react-router-dom";
import Container from "./Container";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-white py-8">
      <Container className="flex flex-col items-center justify-between gap-4 text-center text-sm text-slate-600 sm:flex-row sm:text-left">
        <div>
          <p className="font-semibold text-slate-900">
            Online Examination System
          </p>
          <p className="text-xs text-slate-500">
            Manage Exams . Track Performance . Build Better Future
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600">
          <Link to="/terms" className="hover:text-brand-500 hover:underline">
            Terms &amp; Conditions
          </Link>
          <Link to="/admin/login" className="hover:text-brand-500 hover:underline">
            Admin
          </Link>
          <Link to="/teacher/login" className="hover:text-brand-500 hover:underline">
            Teacher
          </Link>
          <Link to="/student/login" className="hover:text-brand-500 hover:underline">
            Student
          </Link>
          <span>&copy; {year} All rights reserved</span>
        </div>
      </Container>
    </footer>
  );
}
