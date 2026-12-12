import { Navigate, Route, Routes } from "react-router-dom";
import AdminLayout from "./components/layout/AdminLayout";
import Layout from "./components/layout/Layout";
import StudentLayout from "./components/layout/StudentLayout";
import TeacherLayout from "./components/layout/TeacherLayout";
import AdminRegister from "./pages/AdminRegister";
import ComingSoon from "./pages/ComingSoon";
import Dashboard from "./pages/Dashboard";
import Exams from "./pages/Exams";
import Home from "./pages/Home";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import StudentDashboard from "./pages/student/StudentDashboard";
import Subjects from "./pages/Subjects";
import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import Terms from "./pages/Terms";
import Users from "./pages/Users";
import GuestRoute from "./routes/GuestRoute";
import ProtectedRoute from "./routes/ProtectedRoute";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/terms" element={<Terms />} />
      </Route>

      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Navigate to="/student/login" replace />} />
        <Route path="/admin/login" element={<Login role="admin" />} />
        <Route path="/teacher/login" element={<Login role="teacher" />} />
        <Route path="/student/login" element={<Login role="student" />} />
        <Route path="/admin/register" element={<AdminRegister />} />
      </Route>

      <Route element={<ProtectedRoute roles={["admin"]} />}>
        <Route element={<AdminLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/users" element={<Users />} />
          <Route path="/subjects" element={<Subjects />} />
          <Route path="/exams" element={<Exams />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={["teacher"]} />}>
        <Route path="/teacher" element={<TeacherLayout />}>
          <Route path="dashboard" element={<TeacherDashboard />} />
          <Route path="subjects" element={<ComingSoon title="Subjects" />} />
          <Route path="exams" element={<ComingSoon title="Exams" />} />
          <Route path="questions" element={<ComingSoon title="Questions" />} />
          <Route path="results" element={<ComingSoon title="Results" />} />
          <Route path="reports" element={<ComingSoon title="Reports" />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={["student"]} />}>
        <Route path="/student" element={<StudentLayout />}>
          <Route path="dashboard" element={<StudentDashboard />} />
          <Route path="available-exams" element={<ComingSoon title="Available Exams" />} />
          <Route path="my-exams" element={<ComingSoon title="My Exams" />} />
          <Route path="results" element={<ComingSoon title="Results" />} />
          <Route path="history" element={<ComingSoon title="History" />} />
          <Route path="profile" element={<ComingSoon title="Profile" />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
