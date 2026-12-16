import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { roleHome } from "../../utils/roleHome";
import Button from "../ui/Button";
import { GraduationCapLogo } from "../ui/Icons";
import Container from "../layout/Container";

export default function Hero() {
  const { user } = useAuth();

  return (
    <section className="bg-navy-900 text-white">
      <Container className="flex flex-col items-center py-16 text-center sm:py-24">
        <GraduationCapLogo className="h-16 w-16 sm:h-20 sm:w-20" />
        <p className="mt-4 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-slate-100">
          Admin-First Assessment Platform
        </p>
        <h1 className="mt-5 max-w-3xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
          Online Examination System
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
          Manage Exams . Track Performance . Build Better Future
        </p>

        <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <Button
            as={Link}
            to={user ? roleHome[user.role] || "/" : "/login"}
            className="h-12 min-w-44 rounded-xl text-base"
          >
            {user ? "Go to Dashboard" : "Login"}
          </Button>
          <Button
            as="a"
            href="#features"
            variant="darkOutline"
            className="h-12 min-w-44 rounded-xl text-base"
          >
            Explore Features
          </Button>
        </div>
      </Container>
    </section>
  );
}
