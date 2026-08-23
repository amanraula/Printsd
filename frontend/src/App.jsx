import React, { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import UserLogin from "./pages/UserLogin.jsx";
import UserDashboard from "./pages/UserDashboard.jsx";
import OrderDetails from "./pages/OrderDetails.jsx";
import AdminLogin from "./pages/AdminLogin.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import { api } from "./services/api.js";

function ProtectedRoute({ role, children }) {
  const { session } = useAuth();
  if (!session || session.role !== role) return <Navigate to={role === "admin" ? "/aman" : "/app"} replace />;
  return children;
}

export default function App() {
  const location = useLocation();

  useEffect(() => {
    const key = "printsd_analytics_session";
    const sessionId = sessionStorage.getItem(key) || crypto.randomUUID();
    sessionStorage.setItem(key, sessionId);
    api.trackEvent({ type: "visit", sessionId, path: location.pathname }).catch(() => {});
  }, [location.pathname]);

  useEffect(() => {
    const sessionId = sessionStorage.getItem("printsd_analytics_session");
    function trackClick(event) {
      const target = event.target.closest("button, a");
      if (!target || !sessionId) return;
      api.trackEvent({ type: "click", sessionId, path: location.pathname, target: target.getAttribute("aria-label") || target.textContent.trim().slice(0, 100) }).catch(() => {});
    }
    document.addEventListener("click", trackClick);
    return () => document.removeEventListener("click", trackClick);
  }, [location.pathname]);

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/app" replace />} />
      <Route path="/app" element={<UserLogin />} />
      <Route
        path="/app/dashboard"
        element={
          <ProtectedRoute role="user">
            <UserDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/orders/:orderId"
        element={
          <ProtectedRoute role="user">
            <OrderDetails mode="user" />
          </ProtectedRoute>
        }
      />
      <Route path="/aman" element={<AdminLogin />} />
      <Route
        path="/aman/dashboard"
        element={
          <ProtectedRoute role="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/aman/orders/:orderId"
        element={
          <ProtectedRoute role="admin">
            <OrderDetails mode="admin" />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
