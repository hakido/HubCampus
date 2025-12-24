// src/components/ui/TextInput.jsx
import React from "react";
import theme from "../../theme/theme";

export default function TextInput({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  error,
  icon: Icon,
  ...props
}) {
  return (
    <div className="w-full">   {/* 🔥 removed mb-4 */}
      {label && (
        <label
          className="block mb-1"
          style={{ color: theme.colors.textSecondary }}
        >
          {label}
        </label>
      )}

      <div
        className="flex items-center rounded-md transition-all"
        style={{
          background: theme.colors.inputBg,
          border: `1px solid ${error ? theme.colors.danger : theme.colors.border}`,
          padding: "10px 12px",
        }}
      >
        {Icon && (
          <Icon
            size={18}
            style={{
              marginRight: 8,
              color: error ? theme.colors.danger : theme.colors.textMuted,
            }}
          />
        )}

        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full bg-transparent outline-none"
          style={{
            color: theme.colors.textPrimary,
            fontFamily: theme.fonts.base,
          }}
          onFocus={(e) =>
            (e.target.parentElement.style.boxShadow =
              theme.shadows.inputFocus)
          }
          onBlur={(e) =>
            (e.target.parentElement.style.boxShadow = "none")
          }
          {...props}
        />
      </div>

      {error && (
        <p className="mt-1 text-sm" style={{ color: theme.colors.danger }}>
          {error}
        </p>
      )}
    </div>
  );
}
