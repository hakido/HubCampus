// src/components/ui/RadioGroup.jsx
import React from "react";
import theme from "../../theme/theme";

export default function RadioGroup({
  label,
  options = [],
  value,
  onChange,
  direction = "vertical", // or "horizontal"
}) {
  return (
    <div className="w-full mb-4">
      {label && (
        <p
          className="mb-2"
          style={{ color: theme.colors.textSecondary }}
        >
          {label}
        </p>
      )}

      <div className={`flex ${direction === "horizontal" ? "flex-row gap-6" : "flex-col gap-3"}`}>
        {options.map((opt) => (
          <label key={opt.value} className="flex items-center gap-3 cursor-pointer select-none">
            <span
              className="h-5 w-5 rounded-full border-2 flex items-center justify-center transition-all"
              style={{
                borderColor:
                  value === opt.value
                    ? theme.colors.tealLight
                    : theme.colors.border,
                boxShadow:
                  value === opt.value ? theme.shadows.glow : "none",
              }}
            >
              {value === opt.value && (
                <span
                  className="block h-3 w-3 rounded-full"
                  style={{ background: theme.colors.teal }}
                />
              )}
            </span>

            <span style={{ color: theme.colors.textPrimary }}>
              {opt.label}
            </span>

            <input
              type="radio"
              value={opt.value}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
              className="hidden"
            />
          </label>
        ))}
      </div>
    </div>
  );
}
