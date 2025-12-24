// src/components/ui/ToggleSwitch.jsx
import React from "react";
import theme from "../../theme/theme";

export default function ToggleSwitch({ label, checked, onChange }) {
  return (
    <div className="flex items-center gap-4 mb-4">
      {label && (
        <span style={{ color: theme.colors.textPrimary }}>{label}</span>
      )}

      <div
        onClick={() => onChange(!checked)}
        className="w-12 h-6 rounded-full cursor-pointer flex items-center transition-all"
        style={{
          background: checked ? theme.colors.teal : theme.colors.border,
          boxShadow: checked ? theme.shadows.glow : "none",
        }}
      >
        <div
          className="h-5 w-5 rounded-full bg-white transition-all"
          style={{
            transform: checked ? "translateX(28px)" : "translateX(4px)",
          }}
        />
      </div>
    </div>
  );
}
