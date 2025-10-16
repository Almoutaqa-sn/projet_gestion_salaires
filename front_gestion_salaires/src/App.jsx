import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import DashboardAdmin from "./pages/DashboardAdmin";
import CaissierDashboard from "./pages/CaissierDashboard";
import PrivateRoute from "./routes/PrivateRoute";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/dashboard"
          element={
            <PrivateRoute role="SUPER_ADMIN">
              <Dashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/dashboard-admin/:entrepriseId"
          element={
            <PrivateRoute role="ADMIN">
              <DashboardAdmin />
            </PrivateRoute>
          }
        />
        <Route
          path="/caissier-dashboard/:entrepriseId"
          element={
            <PrivateRoute role="CAISSIER">
              <CaissierDashboard />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}
