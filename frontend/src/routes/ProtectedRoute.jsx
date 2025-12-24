// src/routes/ProtectedRoute.jsx
import React from "react";
import { Navigate, useLocation } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  const userRaw = localStorage.getItem("user");

  const location = useLocation();
  const path = location.pathname;

  console.log("🔍 ProtectedRoute check:", {
    path,
    token,
    userRaw,
  });

  let user = null;
  try {
    user = userRaw ? JSON.parse(userRaw) : null;
  } catch (err) {
    console.warn("⚠️ Failed to parse user JSON:", userRaw);
  }

  if (path === "/auth/login") return children;
  if (path.startsWith("/setup")) return token ? children : <Navigate to="/auth/login" replace />;

  if (!token || !user) {
    console.error("🚨 ProtectedRoute blocked navigation:", { token, user });
    return <Navigate to="/auth/login" replace />;
  }

  console.log("🟢 ProtectedRoute ALLOWED:", path);
  return children;
}
