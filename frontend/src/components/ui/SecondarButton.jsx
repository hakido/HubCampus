// src/components/ui/SecondaryButton.jsx
import React from "react";
import theme from "../../theme/theme";

export default function SecondaryButton({ label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="rounded-md transition-all"
      style={{
        padding: "10px 18px",
        background: theme.colors.inputBg,
        border: `1px solid ${theme.colors.border}`,
        color: theme.colors.textPrimary,
      }}
      onMouseEnter={(e) =>
        (e.target.style.border = `1px solid ${theme.colors.teal}`)
      }
      onMouseLeave={(e) =>
        (e.target.style.border = `1px solid ${theme.colors.border}`)
      }
    >
      {label}
    </button>
  );
}
