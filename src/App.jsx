import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { EquipmentProvider } from "./context/EquipmentContext";
import { RequestProvider } from "./context/RequestContext";
import { ToastProvider } from "./components/common/ToastContainer";
import Navbar from "./components/common/Navbar";
import Sidebar from "./components/common/Sidebar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import EquipmentPage from "./pages/EquipmentPage";
import TeamsPage from "./pages/TeamsPage";
import RequestsPage from "./pages/RequestsPage";
import KanbanBoard from "./pages/KanbanBoard";
import CalendarView from "./pages/CalendarView";
import AdminUserManagement from "./pages/AdminUserManagement";
import TeamManagement from "./pages/TeamManagement";
import TechnicianCalendar from "./pages/TechnicianCalendar";

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Public Route Component (redirects to dashboard if already logged in)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Layout Component
const Layout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 ml-64 mt-16">{children}</main>
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Public Routes - Login & Register */}
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicRoute>
                  <Register />
                </PublicRoute>
              }
            />

            {/* Protected Routes - Require Authentication */}
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <EquipmentProvider>
                    <RequestProvider>
                      <Layout>
                        <Routes>
                          <Route path="/" element={<Dashboard />} />
                          <Route
                            path="/equipment"
                            element={<EquipmentPage />}
                          />
                          <Route path="/teams" element={<TeamsPage />} />
                          <Route path="/requests" element={<RequestsPage />} />
                          <Route path="/kanban" element={<KanbanBoard />} />
                          <Route path="/calendar" element={<CalendarView />} />
                          <Route
                            path="/admin/users"
                            element={<AdminUserManagement />}
                          />
                          <Route
                            path="/admin/teams"
                            element={<TeamManagement />}
                          />
                          <Route
                            path="/admin/technicians"
                            element={<TechnicianCalendar />}
                          />
                          <Route
                            path="*"
                            element={<Navigate to="/" replace />}
                          />
                        </Routes>
                      </Layout>
                    </RequestProvider>
                  </EquipmentProvider>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </Router>
  );
}

export default App;
