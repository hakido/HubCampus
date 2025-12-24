// src/components/ui/CheckboxInput.jsx
import React from "react";
import theme from "../../theme/theme";

export default function CheckboxInput({
  label,
  checked,
  onChange,
  disabled = false,
}) {
  return (
    <label className="flex items-center gap-3 cursor-pointer select-none mb-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="h-5 w-5 rounded-md transition-all"
        style={{
          appearance: "none",
          background: checked ? theme.colors.teal : theme.colors.inputBg,
          border: `2px solid ${
            checked ? theme.colors.tealLight : theme.colors.border
          }`,
          boxShadow: checked ? theme.shadows.glow : "none",
        }}
        onMouseDown={(e) => (e.target.style.boxShadow = theme.shadows.inputFocus)}
        onMouseUp={(e) => (e.target.style.boxShadow = "none")}
      />

      <span
        style={{
          color: disabled
            ? theme.colors.textMuted
            : theme.colors.textPrimary,
        }}
      >
        {label}
      </span>
    </label>
  );
}
