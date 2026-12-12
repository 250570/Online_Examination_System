import PortalLayout from "./PortalLayout";
import {
  ExamsIcon,
  HomeIcon,
  ReportsIcon,
  SettingsIcon,
  SubjectsIcon,
} from "../ui/Icons";

const navItems = [
  { to: "/student/dashboard", label: "Dashboard", icon: HomeIcon },
  { to: "/student/available-exams", label: "Available Exams", icon: SubjectsIcon },
  { to: "/student/my-exams", label: "My Exams", icon: ExamsIcon },
  { to: "/student/results", label: "Results", icon: ReportsIcon },
  { to: "/student/history", label: "History", icon: ReportsIcon },
  { to: "/student/profile", label: "Profile", icon: SettingsIcon },
];

export default function StudentLayout() {
  return (
    <PortalLayout
      panelTitle="Student Panel"
      roleLabel="Student"
      loginPath="/student/login"
      navItems={navItems}
    />
  );
}
