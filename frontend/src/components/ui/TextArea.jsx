// src/components/ui/TextArea.jsx
import React from "react";
import theme from "../../theme/theme";

export default function TextArea({
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
  error,
  ...props
}) {
  return (
    <div className="w-full mb-4">
      {label && (
        <label
          className="block mb-1"
          style={{ color: theme.colors.textSecondary }}
        >
          {label}
        </label>
      )}

      <textarea
        rows={rows}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-md resize-none transition-all"
        style={{
          background: theme.colors.inputBg,
          border: `1px solid ${error ? theme.colors.danger : theme.colors.border}`,
          padding: "10px 12px",
          color: theme.colors.textPrimary,
          fontFamily: theme.fonts.base,
        }}
        onFocus={(e) => (e.target.style.boxShadow = theme.shadows.inputFocus)}
        onBlur={(e) => (e.target.style.boxShadow = "none")}
        {...props}
      />

      {error && (
        <p className="mt-1 text-sm" style={{ color: theme.colors.danger }}>
          {error}
        </p>
      )}
    </div>
  );
}
