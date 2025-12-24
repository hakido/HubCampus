// src/components/ui/SearchInput.jsx
import React from "react";
import { Search, X } from "lucide-react";
import theme from "../../theme/theme";

export default function SearchInput({ value, onChange, onClear }) {
  return (
    <div
      className="flex items-center rounded-md transition-all"
      style={{
        background: theme.colors.inputBg,
        border: `1px solid ${theme.colors.border}`,
        padding: "8px 12px",
      }}
    >
      <Search size={18} color={theme.colors.textMuted} />

      <input
        value={value}
        onChange={onChange}
        placeholder="Search…"
        className="bg-transparent ml-2 w-full outline-none"
        style={{
          color: theme.colors.textPrimary,
        }}
      />

      {value && (
        <X
          size={16}
          color={theme.colors.textMuted}
          className="cursor-pointer ml-2"
          onClick={onClear}
        />
      )}
    </div>
  );
}
