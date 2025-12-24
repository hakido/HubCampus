// src/theme/themePresets.js
// 5 Color Theme Options - Each with Dark and Light variants

/**
 * THEME PRESETS FOR THE HUB
 *
 * Each theme has:
 * - name: Display name
 * - key: Unique identifier
 * - dark: Dark mode colors
 * - light: Light mode colors
 *
 * Primary accent colors define the brand feel
 * All other colors are carefully balanced for contrast & accessibility
 */

export const themePresets = {
  // ═══════════════════════════════════════════════════════════════════
  // 1. OCEAN TEAL (Current Default)
  // ═══════════════════════════════════════════════════════════════════
  oceanTeal: {
    name: "Ocean Teal",
    key: "oceanTeal",
    description: "Current default - Professional teal with deep blue backgrounds",
    preview: {
      primary: "#14B8A6",
      background: "#0C111D",
    },
    dark: {
      // Backgrounds
      appBg: "#0C111D",
      panelBg: "#111827",
      inputBg: "#0F172A",
      hoverBg: "#1A2234",
      // Borders
      border: "#1E293B",
      borderLight: "#334155",
      // Text
      textPrimary: "#F1F5F9",
      textSecondary: "#94A3B8",
      textMuted: "#64748B",
      // Primary Accent (Teal)
      primary: "#14B8A6",
      primaryLight: "#2DD4BF",
      primaryDark: "#0D9488",
      primaryGlow: "rgba(45, 212, 191, 0.45)",
      // Status
      danger: "#EF4444",
      warning: "#F59E0B",
      success: "#10B981",
      info: "#3B82F6",
    },
    light: {
      // Backgrounds
      appBg: "#F8FAFC",
      panelBg: "#FFFFFF",
      inputBg: "#F1F5F9",
      hoverBg: "#E2E8F0",
      // Borders
      border: "#E2E8F0",
      borderLight: "#CBD5E1",
      // Text
      textPrimary: "#0F172A",
      textSecondary: "#475569",
      textMuted: "#94A3B8",
      // Primary Accent (Teal)
      primary: "#0D9488",
      primaryLight: "#14B8A6",
      primaryDark: "#0F766E",
      primaryGlow: "rgba(20, 184, 166, 0.25)",
      // Status
      danger: "#DC2626",
      warning: "#D97706",
      success: "#059669",
      info: "#2563EB",
    },
  },

  // ═══════════════════════════════════════════════════════════════════
  // 2. ROYAL BLUE
  // ═══════════════════════════════════════════════════════════════════
  royalBlue: {
    name: "Royal Blue",
    key: "royalBlue",
    description: "Classic corporate blue - Trust & professionalism",
    preview: {
      primary: "#3B82F6",
      background: "#0F172A",
    },
    dark: {
      // Backgrounds
      appBg: "#0F172A",
      panelBg: "#1E293B",
      inputBg: "#0F172A",
      hoverBg: "#1E3A5F",
      // Borders
      border: "#334155",
      borderLight: "#475569",
      // Text
      textPrimary: "#F1F5F9",
      textSecondary: "#94A3B8",
      textMuted: "#64748B",
      // Primary Accent (Blue)
      primary: "#3B82F6",
      primaryLight: "#60A5FA",
      primaryDark: "#2563EB",
      primaryGlow: "rgba(59, 130, 246, 0.45)",
      // Status
      danger: "#EF4444",
      warning: "#F59E0B",
      success: "#10B981",
      info: "#06B6D4",
    },
    light: {
      // Backgrounds
      appBg: "#F8FAFC",
      panelBg: "#FFFFFF",
      inputBg: "#EFF6FF",
      hoverBg: "#DBEAFE",
      // Borders
      border: "#E2E8F0",
      borderLight: "#BFDBFE",
      // Text
      textPrimary: "#0F172A",
      textSecondary: "#475569",
      textMuted: "#94A3B8",
      // Primary Accent (Blue)
      primary: "#2563EB",
      primaryLight: "#3B82F6",
      primaryDark: "#1D4ED8",
      primaryGlow: "rgba(37, 99, 235, 0.25)",
      // Status
      danger: "#DC2626",
      warning: "#D97706",
      success: "#059669",
      info: "#0891B2",
    },
  },

  // ═══════════════════════════════════════════════════════════════════
  // 3. SUNSET ORANGE
  // ═══════════════════════════════════════════════════════════════════
  sunsetOrange: {
    name: "Sunset Orange",
    key: "sunsetOrange",
    description: "Warm & energetic - Great for creative/retail industries",
    preview: {
      primary: "#F97316",
      background: "#1C1412",
    },
    dark: {
      // Backgrounds (Warm dark)
      appBg: "#1C1412",
      panelBg: "#292018",
      inputBg: "#1F1814",
      hoverBg: "#3D2E1F",
      // Borders
      border: "#44362A",
      borderLight: "#5C4A3A",
      // Text
      textPrimary: "#FEF3E2",
      textSecondary: "#D6C4B0",
      textMuted: "#9C8B7A",
      // Primary Accent (Orange)
      primary: "#F97316",
      primaryLight: "#FB923C",
      primaryDark: "#EA580C",
      primaryGlow: "rgba(249, 115, 22, 0.45)",
      // Status
      danger: "#EF4444",
      warning: "#FBBF24",
      success: "#10B981",
      info: "#3B82F6",
    },
    light: {
      // Backgrounds
      appBg: "#FFFBEB",
      panelBg: "#FFFFFF",
      inputBg: "#FEF3C7",
      hoverBg: "#FDE68A",
      // Borders
      border: "#FDE68A",
      borderLight: "#FCD34D",
      // Text
      textPrimary: "#1C1412",
      textSecondary: "#78350F",
      textMuted: "#A16207",
      // Primary Accent (Orange)
      primary: "#EA580C",
      primaryLight: "#F97316",
      primaryDark: "#C2410C",
      primaryGlow: "rgba(234, 88, 12, 0.25)",
      // Status
      danger: "#DC2626",
      warning: "#D97706",
      success: "#059669",
      info: "#2563EB",
    },
  },

  // ═══════════════════════════════════════════════════════════════════
  // 4. SLATE GREY
  // ═══════════════════════════════════════════════════════════════════
  slateGrey: {
    name: "Slate Grey",
    key: "slateGrey",
    description: "Minimal & sophisticated - Clean professional look",
    preview: {
      primary: "#64748B",
      background: "#0F1419",
    },
    dark: {
      // Backgrounds (Neutral dark)
      appBg: "#0F1419",
      panelBg: "#1C2128",
      inputBg: "#161B22",
      hoverBg: "#262C36",
      // Borders
      border: "#30363D",
      borderLight: "#484F58",
      // Text
      textPrimary: "#F0F6FC",
      textSecondary: "#8B949E",
      textMuted: "#6E7681",
      // Primary Accent (Grey/Silver)
      primary: "#64748B",
      primaryLight: "#94A3B8",
      primaryDark: "#475569",
      primaryGlow: "rgba(100, 116, 139, 0.45)",
      // Status
      danger: "#F87171",
      warning: "#FBBF24",
      success: "#34D399",
      info: "#38BDF8",
    },
    light: {
      // Backgrounds
      appBg: "#F6F8FA",
      panelBg: "#FFFFFF",
      inputBg: "#F3F4F6",
      hoverBg: "#E5E7EB",
      // Borders
      border: "#D1D5DB",
      borderLight: "#E5E7EB",
      // Text
      textPrimary: "#1F2328",
      textSecondary: "#57606A",
      textMuted: "#6E7781",
      // Primary Accent (Grey/Silver)
      primary: "#475569",
      primaryLight: "#64748B",
      primaryDark: "#334155",
      primaryGlow: "rgba(71, 85, 105, 0.25)",
      // Status
      danger: "#DC2626",
      warning: "#D97706",
      success: "#059669",
      info: "#0284C7",
    },
  },

  // ═══════════════════════════════════════════════════════════════════
  // 5. AMBER GOLD (Softer, warmer alternative to harsh yellow)
  // ═══════════════════════════════════════════════════════════════════
  amberGold: {
    name: "Amber Gold",
    key: "amberGold",
    description: "Warm & refined - Elegant, approachable feel",
    preview: {
      primary: "#D97706",
      background: "#18160F",
    },
    dark: {
      // Backgrounds (Warm dark - muted)
      appBg: "#18160F",
      panelBg: "#211F17",
      inputBg: "#1C1A13",
      hoverBg: "#2A2720",
      // Borders
      border: "#3D3A2F",
      borderLight: "#4A4639",
      // Text
      textPrimary: "#F5F5F4",
      textSecondary: "#A8A29E",
      textMuted: "#78716C",
      // Primary Accent (Amber - softer than yellow)
      primary: "#D97706",
      primaryLight: "#F59E0B",
      primaryDark: "#B45309",
      primaryGlow: "rgba(217, 119, 6, 0.35)",
      // Status
      danger: "#F87171",
      warning: "#FB923C",
      success: "#34D399",
      info: "#38BDF8",
    },
    light: {
      // Backgrounds (Warm cream - soft on eyes)
      appBg: "#FFFBF5",
      panelBg: "#FFFFFF",
      inputBg: "#FEF7ED",
      hoverBg: "#FFEDD5",
      // Borders
      border: "#FED7AA",
      borderLight: "#FDBA74",
      // Text
      textPrimary: "#292524",
      textSecondary: "#57534E",
      textMuted: "#78716C",
      // Primary Accent (Amber)
      primary: "#B45309",
      primaryLight: "#D97706",
      primaryDark: "#92400E",
      primaryGlow: "rgba(180, 83, 9, 0.20)",
      // Status
      danger: "#DC2626",
      warning: "#EA580C",
      success: "#059669",
      info: "#0284C7",
    },
  },
};

// ═══════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════

/**
 * Get all available themes as an array (for dropdown/selector)
 */
export const getThemeOptions = () => {
  return Object.values(themePresets).map((t) => ({
    key: t.key,
    name: t.name,
    description: t.description,
    preview: t.preview,
  }));
};

/**
 * Get theme colors by key and mode
 * @param {string} themeKey - e.g., "oceanTeal", "royalBlue"
 * @param {string} mode - "dark" or "light"
 */
export const getThemeColors = (themeKey = "oceanTeal", mode = "dark") => {
  const theme = themePresets[themeKey] || themePresets.oceanTeal;
  return theme[mode] || theme.dark;
};

/**
 * Generate CSS custom properties from theme colors
 * Includes Tailwind-compatible teal-{shade} variables
 */
export const generateCSSVariables = (colors) => {
  // Generate teal shade palette based on primary color
  // This allows teal-300, teal-400, teal-500 etc. to work in Tailwind
  const primaryShades = generatePrimaryShades(colors.primary, colors.primaryLight, colors.primaryDark);

  return {
    // Core app colors
    "--color-app-bg": colors.appBg,
    "--color-panel-bg": colors.panelBg,
    "--color-input-bg": colors.inputBg,
    "--color-hover-bg": colors.hoverBg,
    "--color-border": colors.border,
    "--color-border-light": colors.borderLight,
    "--color-text-primary": colors.textPrimary,
    "--color-text-secondary": colors.textSecondary,
    "--color-text-muted": colors.textMuted,

    // Primary accent colors
    "--color-primary": colors.primary,
    "--color-primary-light": colors.primaryLight,
    "--color-primary-dark": colors.primaryDark,
    "--color-primary-glow": colors.primaryGlow,

    // Tailwind teal-{shade} compatible variables
    "--color-primary-50": primaryShades[50],
    "--color-primary-100": primaryShades[100],
    "--color-primary-200": primaryShades[200],
    "--color-primary-300": primaryShades[300],
    "--color-primary-400": primaryShades[400],
    "--color-primary-500": colors.primary,        // teal-500 = primary
    "--color-primary-600": primaryShades[600],
    "--color-primary-700": primaryShades[700],
    "--color-primary-800": primaryShades[800],
    "--color-primary-900": primaryShades[900],

    // Status colors
    "--color-danger": colors.danger,
    "--color-warning": colors.warning,
    "--color-success": colors.success,
    "--color-info": colors.info,
  };
};

/**
 * Generate a full shade palette from primary colors
 * Creates lighter and darker shades for Tailwind compatibility
 */
function generatePrimaryShades(primary, primaryLight, primaryDark) {
  // Parse the primary color
  const hex = primary.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  // Helper to mix color with white or black
  const mix = (color, mixColor, weight) => {
    return Math.round(color * (1 - weight) + mixColor * weight);
  };

  // Helper to convert RGB to hex
  const toHex = (r, g, b) => {
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  };

  return {
    50: toHex(mix(r, 255, 0.95), mix(g, 255, 0.95), mix(b, 255, 0.95)),
    100: toHex(mix(r, 255, 0.85), mix(g, 255, 0.85), mix(b, 255, 0.85)),
    200: toHex(mix(r, 255, 0.70), mix(g, 255, 0.70), mix(b, 255, 0.70)),
    300: toHex(mix(r, 255, 0.50), mix(g, 255, 0.50), mix(b, 255, 0.50)),
    400: primaryLight,  // Use theme's primaryLight for 400
    500: primary,       // Base primary color
    600: toHex(mix(r, 0, 0.15), mix(g, 0, 0.15), mix(b, 0, 0.15)),
    700: primaryDark,   // Use theme's primaryDark for 700
    800: toHex(mix(r, 0, 0.40), mix(g, 0, 0.40), mix(b, 0, 0.40)),
    900: toHex(mix(r, 0, 0.55), mix(g, 0, 0.55), mix(b, 0, 0.55)),
  };
}

/**
 * Generate shadow values based on primary color
 */
export const generateShadows = (primaryGlow) => {
  return {
    card: "0 8px 20px rgba(0, 0, 0, 0.35)",
    glow: `0 0 20px ${primaryGlow}`,
    inputFocus: `0 0 0 3px ${primaryGlow}`,
  };
};

export default themePresets;
