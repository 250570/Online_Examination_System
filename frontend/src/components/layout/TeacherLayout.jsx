import PortalLayout from "./PortalLayout";
import {
  ExamsIcon,
  HomeIcon,
  QuestionCircleIcon,
  ReportsIcon,
  ResultsIcon,
  SettingsIcon,
  SubjectsIcon,
} from "../ui/Icons";

const navItems = [
  { to: "/teacher/dashboard", label: "Dashboard", icon: HomeIcon },
  { to: "/teacher/subjects", label: "Subjects", icon: SubjectsIcon },
  { to: "/teacher/exams", label: "Exams", icon: ExamsIcon },
  { to: "/teacher/questions", label: "Questions", icon: QuestionCircleIcon },
  { to: "/teacher/results", label: "Results", icon: ResultsIcon },
  { to: "/teacher/reports", label: "Reports", icon: ReportsIcon },
  { to: "/teacher/profile", label: "Profile", icon: SettingsIcon },
];

export default function TeacherLayout() {
  return (
    <PortalLayout
      panelTitle="Teacher Panel"
      roleLabel="Teacher"
      loginPath="/login"
      navItems={navItems}
    />
  );
}
