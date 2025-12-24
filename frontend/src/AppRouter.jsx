// src/AppRouter.jsx
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/auth/Login";
import RBACSetup from "./components/rbac/RBACSetup";
import ProtectedRoute from "./routes/ProtectedRoute";
import MainLayout from "./layout/MainLayout";

export default function AppRouter() {
  return (
    <Routes>

      {/* PUBLIC */}
      <Route path="/auth/login" element={<Login />} />
      <Route path="/setup/rbac" element={<RBACSetup />} />

      {/* PROTECTED APP */}
      <Route
        path="/app/*"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      />

      {/* fallback */}
      <Route path="*" element={<Navigate to="/auth/login" replace />} />
    </Routes>
  );
}
