import PortalLayout from "./PortalLayout";
import {
  ExamsIcon,
  HistoryIcon,
  HomeIcon,
  ResultsIcon,
  SettingsIcon,
  SubjectsIcon,
} from "../ui/Icons";

const navItems = [
  { to: "/student/dashboard", label: "Dashboard", icon: HomeIcon },
  { to: "/student/available-exams", label: "Available Exams", icon: SubjectsIcon },
  { to: "/student/my-exams", label: "My Exams", icon: ExamsIcon },
  { to: "/student/results", label: "Results", icon: ResultsIcon },
  { to: "/student/history", label: "History", icon: HistoryIcon },
  { to: "/student/profile", label: "Profile", icon: SettingsIcon },
];

export default function StudentLayout() {
  return (
    <PortalLayout
      panelTitle="Student Panel"
      roleLabel="Student"
      loginPath="/login"
      navItems={navItems}
    />
  );
}
