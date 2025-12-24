// src/components/ui/PrimaryButton.jsx
import React from "react";
import theme from "../../theme/theme";

export default function PrimaryButton({ label, onClick, disabled, type = "button" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="rounded-md font-medium transition-all"
      style={{
        padding: "10px 18px",
        background: theme.colors.teal,
        color: "#0d1b2a",
        opacity: disabled ? 0.5 : 1,
      }}
      onMouseEnter={(e) => {
        if (!disabled)
          e.target.style.boxShadow = theme.shadows.glow;
      }}
      onMouseLeave={(e) => (e.target.style.boxShadow = "none")}
    >
      {label}
    </button>
  );
}
