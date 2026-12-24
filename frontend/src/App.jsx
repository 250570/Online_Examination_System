import { Navigate, Route, Routes } from "react-router-dom";
import AdminLayout from "./components/layout/AdminLayout";
import Layout from "./components/layout/Layout";
import StudentLayout from "./components/layout/StudentLayout";
import TeacherLayout from "./components/layout/TeacherLayout";
import Dashboard from "./pages/Dashboard";
import Exams from "./pages/Exams";
import Home from "./pages/Home";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import StudentAvailableExams from "./pages/student/StudentAvailableExams";
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentHistory from "./pages/student/StudentHistory";
import StudentMyExams from "./pages/student/StudentMyExams";
import StudentProfile from "./pages/student/StudentProfile";
import StudentResults from "./pages/student/StudentResults";
import StudentTakeExam from "./pages/student/StudentTakeExam";
import Subjects from "./pages/Subjects";
import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import TeacherExams from "./pages/teacher/TeacherExams";
import TeacherProfile from "./pages/teacher/TeacherProfile";
import TeacherQuestions from "./pages/teacher/TeacherQuestions";
import TeacherReports from "./pages/teacher/TeacherReports";
import TeacherResults from "./pages/teacher/TeacherResults";
import TeacherSubjects from "./pages/teacher/TeacherSubjects";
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
        <Route path="/login" element={<Login />} />
        <Route path="/admin/login" element={<Navigate to="/login" replace />} />
        <Route path="/teacher/login" element={<Navigate to="/login" replace />} />
        <Route path="/student/login" element={<Navigate to="/login" replace />} />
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
          <Route path="subjects" element={<TeacherSubjects />} />
          <Route path="exams" element={<TeacherExams />} />
          <Route path="questions" element={<TeacherQuestions />} />
          <Route path="results" element={<TeacherResults />} />
          <Route path="reports" element={<TeacherReports />} />
          <Route path="profile" element={<TeacherProfile />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={["student"]} />}>
        <Route path="/student" element={<StudentLayout />}>
          <Route path="dashboard" element={<StudentDashboard />} />
          <Route path="available-exams" element={<StudentAvailableExams />} />
          <Route path="exams/:examId/take" element={<StudentTakeExam />} />
          <Route path="my-exams" element={<StudentMyExams />} />
          <Route path="results" element={<StudentResults />} />
          <Route path="history" element={<StudentHistory />} />
          <Route path="profile" element={<StudentProfile />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
