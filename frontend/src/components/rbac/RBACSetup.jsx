// src/components/rbac/RBACSetup.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import authService from "../../services/authService";
import permissionService from "../../services/permissionService";
import { useNavigation } from "../../context/NavigationContext";

export default function RBACSetup() {
  const navigate = useNavigate();
  const { setPermissions, setNavMap } = useNavigation();

  const [statusText, setStatusText] = useState("Preparing…");

  // Utility
  const step = (text) => {
    setStatusText(text);
    console.log("🔷", text);
  };

  // Build Navigation Tree
  function buildRBACNavigation(backendNav, perms) {
    const nav = {};

    Object.entries(backendNav).forEach(([moduleKey, module]) => {
      const moduleRead = `${moduleKey}:read`;
      let visible = perms.includes(moduleRead);
      const allowedSubs = {};

      Object.entries(module.submodules || {}).forEach(([subKey, sub]) => {
        const p = sub.permissions || {};
        const allowed =
          (p.read && perms.includes(p.read)) ||
          (p.create && perms.includes(p.create)) ||
          (p.update && perms.includes(p.update)) ||
          (p.delete && perms.includes(p.delete));

        if (allowed) {
          visible = true;
          allowedSubs[subKey] = sub;
        }
      });

      if (visible) {
        nav[moduleKey] = { ...module, submodules: allowedSubs };
      }
    });

    return nav;
  }

  // Main Effect
  useEffect(() => {
    async function init() {
      try {
        step("Fetching your profile…");
        const me = await authService.getMe();
        localStorage.setItem("user", JSON.stringify(me));

        step("Processing your permissions…");
        const raw = me.permissions.map((p) => p.name);
        const normalized = Array.from(new Set(raw));
        setPermissions(normalized);
        localStorage.setItem("permissions", JSON.stringify(normalized));

        step("Loading system navigation…");
        const backendNav = (await permissionService.getNavigation()).data;

        step("Applying role filters…");
        const finalNav = buildRBACNavigation(backendNav, normalized);
        setNavMap(finalNav);

        localStorage.setItem("navMap", JSON.stringify(finalNav));

        step("Ready! Redirecting…");

        // Delay a fraction so the context updates fully
        setTimeout(() => {
          navigate("/app/dashboard", { replace: true });
        }, 300);

      } catch (err) {
        console.error("❌ RBAC Setup failed:", err);
        setStatusText("Error while verifying permissions. Please re-login.");
        setTimeout(() => navigate("/auth/login"), 2000);
      }
    }

    init();
  }, []);

  // --------------------------------------------------------------------------------
  // UI — Full screen loading animation
  // --------------------------------------------------------------------------------
  return (
    <div className="w-full h-screen flex flex-col items-center justify-center bg-[#0f141a] text-white">
      <div className="flex flex-col items-center gap-6">

        <Loader2 className="w-12 h-12 text-teal-400 animate-spin" />

        <h1 className="text-xl font-semibold text-teal-300">
          Verifying your permissions…
        </h1>

        <p className="text-white/70 text-sm">{statusText}</p>
      </div>
    </div>
  );
}
