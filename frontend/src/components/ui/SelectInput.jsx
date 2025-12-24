// src/components/ui/SelectInput.jsx
import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import theme from "../../theme/theme";

export default function SelectInput({
  label,
  options = [],
  value,
  onChange,
  placeholder = "Select…",
  error,
}) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef();

  // Close when clicking outside
  useEffect(() => {
    const handleClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="w-full mb-4" ref={wrapperRef}>
      {label && (
        <label className="block mb-1" style={{ color: theme.colors.textSecondary }}>
          {label}
        </label>
      )}

      {/* Trigger */}
      <div
        onClick={() => setOpen(!open)}
        className="rounded-md cursor-pointer transition-all flex items-center justify-between"
        style={{
          background: theme.colors.inputBg,
          border: `1px solid ${error ? theme.colors.danger : theme.colors.border}`,
          padding: "10px 12px",
        }}
      >
        <span
          style={{
            color: value ? theme.colors.textPrimary : theme.colors.textMuted,
          }}
        >
          {value ? options.find((o) => o.value === value)?.label : placeholder}
        </span>

        {open ? (
          <ChevronUp size={18} color={theme.colors.textMuted} />
        ) : (
          <ChevronDown size={18} color={theme.colors.textMuted} />
        )}
      </div>

      {/* Dropdown */}
      {open && (
        <div
          className="mt-1 rounded-md shadow-lg overflow-hidden"
          style={{
            background: theme.colors.panelBg,
            border: `1px solid ${theme.colors.border}`,
            maxHeight: "200px",
            overflowY: "auto",
          }}
        >
          {options.map((opt) => (
            <div
              key={opt.value}
              onClick={() => {
                // Pass event-like object for compatibility with form handlers
                onChange({ target: { value: opt.value } });
                setOpen(false);
              }}
              className="px-3 py-2 cursor-pointer transition-all"
              style={{
                color: theme.colors.textPrimary,
              }}
              onMouseEnter={(e) =>
                (e.target.style.background = theme.colors.hoverBg)
              }
              onMouseLeave={(e) => (e.target.style.background = "transparent")}
            >
              {opt.label}
            </div>
          ))}
        </div>
      )}

      {error && (
        <p className="mt-1 text-sm" style={{ color: theme.colors.danger }}>
          {error}
        </p>
      )}
    </div>
  );
}
