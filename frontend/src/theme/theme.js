// src/theme/theme.js

const theme = {
  colors: {
    // Backgrounds
    appBg: "#0C111D",         // main app background
    panelBg: "#111827",       // cards, containers
    inputBg: "#0F172A",       // input background
    hoverBg: "#1A2234",

    // Borders
    border: "#1E293B",

    // Text
    textPrimary: "#F1F5F9",
    textSecondary: "#94A3B8",
    textMuted: "#64748B",
    textError: "#F87171",

    // Brand (Teal Family)
    teal: "#14B8A6",
    tealLight: "#2DD4BF",
    tealGlow: "rgba(45, 212, 191, 0.45)",

    // Others
    danger: "#EF4444",
    warning: "#F59E0B",
    success: "#10B981",
  },

  radii: {
    xs: "4px",
    sm: "6px",
    md: "10px",
    lg: "14px",
    xl: "18px",
    full: "9999px",
  },

  shadows: {
    card: "0 8px 20px rgba(0, 0, 0, 0.35)",
    glow: "0 0 20px rgba(45, 212, 191, 0.40)",
    inputFocus: "0 0 0 3px rgba(20, 184, 166, 0.35)",
  },

  fonts: {
    base: "'Inter', sans-serif",
    size: {
      xs: "12px",
      sm: "14px",
      md: "16px",
      lg: "18px",
      xl: "24px",
    },
  },

  spacing: {
    xs: "4px",
    sm: "8px",
    md: "12px",
    lg: "16px",
    xl: "24px",
    xxl: "32px",
  },

  transitions: {
    fast: "120ms ease",
    normal: "180ms ease",
    slow: "260ms ease",
  },

  opacity: {
    glass: "0.65",
    divider: "0.15",
  },

  // Aurora Background (Reusable)
  backgrounds: {
    aurora: `
      radial-gradient(at 20% 30%, rgba(29, 78, 216, 0.25), transparent 50%),
      radial-gradient(at 80% 70%, rgba(16, 185, 129, 0.35), transparent 60%),
      #0C111D
    `,
  },
};

export default theme;
