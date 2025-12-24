// src/components/ui/IconButton.jsx
import React from "react";
import theme from "../../theme/theme";

export default function IconButton({ icon: Icon, onClick, color }) {
  return (
    <button
      onClick={onClick}
      className="p-2 rounded-md transition-all"
      style={{
        background: theme.colors.inputBg,
        border: `1px solid ${theme.colors.border}`,
      }}
      onMouseEnter={(e) =>
        (e.currentTarget.style.border = `1px solid ${theme.colors.teal}`)
      }
      onMouseLeave={(e) =>
        (e.currentTarget.style.border = `1px solid ${theme.colors.border}`)
      }
    >
      <Icon size={18} color={color || theme.colors.textSecondary} />
    </button>
  );
}
