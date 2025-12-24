// src/layout/TopHeader.jsx
// Migrated to use ThemeContext for dynamic theming

import { useState, useRef, useEffect } from "react";
import HubLogo from "../components/branding/HubLogo";
import { useTheme } from "../context/ThemeContext";
import ThemePicker from "../components/ui/ThemePicker";
import { Palette } from "lucide-react";

export default function TopHeader() {
  const [open, setOpen] = useState(false);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const dropdownRef = useRef(null);
  const themeRef = useRef(null);

  const { colors, mode } = useTheme();

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
      if (themeRef.current && !themeRef.current.contains(e.target)) {
        setShowThemePicker(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <header
      className="w-full h-16 flex items-center justify-between px-8 sticky top-0 z-50 backdrop-blur-xl transition-colors duration-300"
      style={{
        backgroundColor: mode === "dark"
          ? "rgba(0, 0, 0, 0.2)"
          : "rgba(255, 255, 255, 0.7)",
        borderBottom: `1px solid ${colors.border}`,
      }}
    >
      {/* ========================================================= */}
      {/* LEFT - LOGO */}
      {/* ========================================================= */}
      <div className="h-10 flex items-center">
        <HubLogo height={40} />
      </div>

      {/* ========================================================= */}
      {/* RIGHT - THEME PICKER + AVATAR */}
      {/* ========================================================= */}
      <div className="flex items-center gap-4">
        {/* Theme Picker Button */}
        <div className="relative" ref={themeRef}>
          <button
            onClick={() => setShowThemePicker(!showThemePicker)}
            className="h-10 w-10 rounded-full flex items-center justify-center transition-all"
            style={{
              backgroundColor: mode === "dark"
                ? "rgba(255, 255, 255, 0.1)"
                : "rgba(0, 0, 0, 0.05)",
              border: `1px solid ${colors.border}`,
            }}
            title="Change theme"
          >
            <Palette
              className="w-5 h-5"
              style={{ color: colors.primary }}
            />
          </button>

          {/* Theme Picker Dropdown */}
          {showThemePicker && (
            <div
              className="absolute right-0 mt-2 z-50 rounded-xl shadow-2xl backdrop-blur-xl"
              style={{
                backgroundColor: colors.panelBg,
                border: `1px solid ${colors.border}`,
              }}
            >
              <ThemePicker variant="full" />
            </div>
          )}
        </div>

        {/* Avatar Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <div
            onClick={() => setOpen(!open)}
            className="h-10 w-10 rounded-full cursor-pointer flex items-center justify-center transition-all"
            style={{
              backgroundColor: mode === "dark"
                ? "rgba(255, 255, 255, 0.1)"
                : "rgba(0, 0, 0, 0.05)",
              border: `1px solid ${colors.border}`,
              boxShadow: `0 0 12px ${colors.primaryGlow}`,
            }}
          >
            <span
              className="font-semibold"
              style={{ color: colors.primary }}
            >
              V
            </span>
          </div>

          {/* DROPDOWN MENU */}
          {open && (
            <div
              className="absolute right-0 mt-2 w-40 rounded-xl shadow-2xl backdrop-blur-xl py-2 z-50"
              style={{
                backgroundColor: mode === "dark"
                  ? "rgba(0, 0, 0, 0.8)"
                  : colors.panelBg,
                border: `1px solid ${colors.border}`,
              }}
            >
              <DropdownItem label="My Profile" colors={colors} />
              <DropdownItem label="Settings" colors={colors} />
              <DropdownItem label="Logout" colors={colors} last />
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

/* ====================================================================== */
/* Dropdown Item */
function DropdownItem({ label, last, colors }) {
  return (
    <button
      className="w-full text-left px-5 py-2.5 text-sm transition-colors"
      style={{
        color: colors.textSecondary,
        borderBottom: !last ? `1px solid ${colors.border}` : "none",
      }}
      onMouseEnter={(e) => {
        e.target.style.backgroundColor = colors.hoverBg;
        e.target.style.color = colors.textPrimary;
      }}
      onMouseLeave={(e) => {
        e.target.style.backgroundColor = "transparent";
        e.target.style.color = colors.textSecondary;
      }}
      onClick={() => {
        if (label === "Logout") {
          localStorage.removeItem("hub_token");
          window.location.href = "/auth/login";
        }
      }}
    >
      {label}
    </button>
  );
}
