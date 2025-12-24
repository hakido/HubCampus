// src/RBACLoader.jsx

import React, { useEffect, useState } from "react";
import authService from "./services/authService";
import permissionService from "./services/permissionService";
import { useNavigation } from "./context/NavigationContext";

// --------------------------------------------
// Normalize permissions
// --------------------------------------------
function normalizePermissions(raw) {
  return Array.from(new Set(raw));
}

// --------------------------------------------
// Submodule permission check
// --------------------------------------------
function hasSubmoduleAccess(sub, perms) {
  const p = sub.permissions || {};
  return (
    (p.read && perms.includes(p.read)) ||
    (p.create && perms.includes(p.create)) ||
    (p.update && perms.includes(p.update)) ||
    (p.delete && perms.includes(p.delete))
  );
}

// --------------------------------------------
// RBAC Navigation Builder
// --------------------------------------------
function buildRBACNavigation(backendNav, perms) {
  const final = {};

  Object.entries(backendNav).forEach(([moduleKey, module]) => {
    const moduleRead = `${moduleKey}:read`;
    let moduleAllowed = perms.includes(moduleRead);

    const allowedSubmodules = {};

    Object.entries(module.submodules || {}).forEach(([subKey, sub]) => {
      if (hasSubmoduleAccess(sub, perms)) {
        moduleAllowed = true;
        allowedSubmodules[subKey] = sub;
      }
    });

    if (moduleAllowed) {
      final[moduleKey] = {
        ...module,
        submodules: allowedSubmodules,
      };
    }
  });

  return final;
}

// --------------------------------------------
// MAIN COMPONENT — FIXED
// --------------------------------------------
export default function RBACLoader({ children }) {
  const { setPermissions, setNavMap } = useNavigation();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const path = window.location.pathname;

    // ⭐ CRITICAL FIX — SKIP LOADER ON PUBLIC ROUTES
    const skipRBAC =
      path.startsWith("/auth") ||
      path.startsWith("/setup") ||
      path === "/";

    if (skipRBAC) {
      setLoading(false);
      return;
    }

    async function loadRBAC() {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setLoading(false);
          return;
        }

        // 1. Load user profile
        const me = await authService.getMe();
        const raw = me.permissions.map((p) => p.name);
        const perms = normalizePermissions(raw);

        localStorage.setItem("permissions", JSON.stringify(perms));
        localStorage.setItem("user", JSON.stringify(me));
        setPermissions(perms);

        // 2. Load backend navigation
        const res = await permissionService.getNavigation();
        const backendNav = res.data || {};

        // 3. Build filtered navigation
        const finalNav = buildRBACNavigation(backendNav, perms);
        setNavMap(finalNav);

      } catch (err) {
        console.error("RBAC Load Error:", err);

        // Only logout if token is invalid
        const message = err?.response?.data?.detail || "";
        const invalid =
          message.includes("validate") ||
          message.includes("Invalid token") ||
          message.includes("credentials");

        if (invalid) {
          localStorage.clear();
          window.location.href = "/auth/login";
        }
      } finally {
        setLoading(false);
      }
    }

    loadRBAC();
  }, [setPermissions, setNavMap]);

  if (loading) {
    return (
      <div className="w-full h-screen flex items-center justify-center text-white/70">
        Loading workspace…
      </div>
    );
  }

  return <>{children}</>;
}
