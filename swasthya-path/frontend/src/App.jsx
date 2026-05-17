import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth/AuthContext.jsx";
import { Layout } from "./components/Layout.jsx";
import { LoginPage } from "./pages/LoginPage.jsx";
import { HomeDashboardPage } from "./pages/HomeDashboardPage.jsx";
import { SubstitutesPage } from "./pages/SubstitutesPage.jsx";
import { ProfilePage } from "./pages/ProfilePage.jsx";
import { ChatPage } from "./pages/ChatPage.jsx";
import { MedicinesPage } from "./pages/MedicinesPage.jsx";
import { AppointmentsPage } from "./pages/AppointmentsPage.jsx";
import { AdminDoctorsPage } from "./pages/AdminDoctorsPage.jsx";

function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route index element={<HomeDashboardPage />} />
        <Route path="substitutes" element={<SubstitutesPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="medicines" element={<MedicinesPage />} />
        <Route path="appointments" element={<AppointmentsPage />} />
        <Route path="chat" element={<ChatPage />} />
        <Route
          path="admin/doctors"
          element={
            <AdminRoute>
              <AdminDoctorsPage />
            </AdminRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
