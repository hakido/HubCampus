// src/layout/Dock.jsx
// Migrated to use ThemeContext for dynamic theming

import { useNavigation } from "../context/NavigationContext";
import { useTheme } from "../context/ThemeContext";
import { moduleIcons } from "../config/moduleIcons";

export default function Dock() {
  const {
    navMap,
    currentModule,
    openModule,
    hasModuleAccess,
    hasPermission,
  } = useNavigation();

  // Get theme colors from context
  const { colors, mode } = useTheme();

  // ----------------------------------------------------
  // Filter modules using RBAC
  // A module is visible if:
  //   ✔ user has module:read
  //   ✔ user has at least one allowed submodule inside it
  // ----------------------------------------------------
  const moduleEntries = Object.entries(navMap).filter(
    ([moduleKey, moduleInfo]) => {
      // 1️⃣ direct module access
      if (hasModuleAccess(moduleKey)) return true;

      // 2️⃣ allowed submodule access
      const submodules = moduleInfo.submodules || {};
      return Object.values(submodules).some((sub) => {
        const p = sub.permissions || {};
        return (
          (p.read && hasPermission(p.read)) ||
          (p.create && hasPermission(p.create)) ||
          (p.update && hasPermission(p.update)) ||
          (p.delete && hasPermission(p.delete))
        );
      });
    }
  );

  const modules = moduleEntries.map(([moduleKey, module]) => ({
    key: moduleKey,
    label: module.label,
    icon: moduleIcons[moduleKey] || moduleIcons.default,
  }));

  return (
    <div className="w-full flex justify-center">
      <div
        className="
          w-full
          max-w-[1250px]
          flex items-center justify-center gap-6
          backdrop-blur-xl
          rounded-2xl
          px-8 py-4
        "
        style={{
          backgroundColor: mode === "dark"
            ? "rgba(255, 255, 255, 0.1)"
            : "rgba(0, 0, 0, 0.05)",
          border: `1px solid ${colors.border}`,
          boxShadow: "0 4px 18px rgba(0, 0, 0, 0.30)",
        }}
      >
        {modules.map((item) => {
          const Icon = item.icon;
          const isActive = currentModule === item.key;

          return (
            <button
              key={item.key}
              onClick={() => openModule(item.key)}
              className="flex flex-col items-center transition-transform hover:scale-105"
            >
              {/* ICON TILE */}
              <div
                className="h-14 w-14 rounded-xl flex items-center justify-center transition-all"
                style={{
                  backgroundColor: isActive
                    ? colors.primary
                    : mode === "dark"
                      ? "rgba(255, 255, 255, 0.1)"
                      : "rgba(0, 0, 0, 0.05)",
                  border: isActive
                    ? "none"
                    : `1px solid ${colors.border}`,
                  transform: isActive ? "scale(1.06)" : "scale(1)",
                  boxShadow: isActive
                    ? `0 4px 12px ${colors.primaryGlow}`
                    : "none",
                }}
              >
                <Icon
                  className="w-7 h-7"
                  style={{
                    color: isActive
                      ? (mode === "dark" ? colors.appBg : "#ffffff")
                      : colors.primaryLight,
                  }}
                />
              </div>

              {/* LABEL */}
              <span
                className="text-sm mt-1 select-none transition-colors"
                style={{
                  color: isActive ? colors.primary : colors.textPrimary,
                  fontWeight: isActive ? 500 : 400,
                }}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
