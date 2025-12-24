// src/components/ui/AdvancedSelectInput.jsx
import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, ChevronUp, Search } from "lucide-react";
import theme from "../../theme/theme";

export default function AdvancedSelectInput({
  label,
  options = [],
  value,
  onChange,
  placeholder = "Select…",
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapperRef = useRef();

  const filtered = options.filter((opt) =>
    opt.label.toLowerCase().includes(query.toLowerCase())
  );

  // Outside click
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
          border: `1px solid ${theme.colors.border}`,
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
          className="mt-1 rounded-md shadow-lg transition-all"
          style={{
            background: theme.colors.panelBg,
            border: `1px solid ${theme.colors.border}`,
          }}
        >
          {/* Search bar */}
          <div
            className="flex items-center gap-2 px-3 py-2"
            style={{ borderBottom: `1px solid ${theme.colors.border}` }}
          >
            <Search size={16} color={theme.colors.textMuted} />
            <input
              type="text"
              placeholder="Search…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-transparent outline-none"
              style={{
                color: theme.colors.textPrimary,
              }}
            />
          </div>

          {/* Options */}
          <div style={{ maxHeight: "200px", overflowY: "auto" }}>
            {filtered.map((opt) => (
              <div
                key={opt.value}
                onClick={() => {
                  onChange(opt.value);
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

            {filtered.length === 0 && (
              <div
                className="px-3 py-2 text-sm"
                style={{ color: theme.colors.textMuted }}
              >
                No results found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
