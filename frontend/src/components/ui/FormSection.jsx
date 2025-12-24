// src/components/ui/FormSection.jsx
import React from "react";
import theme from "../../theme/theme";

export default function FormSection({ title, children }) {
  return (
    <div className="mb-6">
      <h3 className="mb-3" style={{ color: theme.colors.textPrimary }}>
        {title}
      </h3>
      <div
        className="rounded-lg p-4"
        style={{
          background: theme.colors.panelBg,
          border: `1px solid ${theme.colors.border}`,
        }}
      >
        {children}
      </div>
    </div>
  );
}
