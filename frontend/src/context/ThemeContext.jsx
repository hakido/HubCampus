// src/context/ThemeContext.jsx
// Enhanced Theme Context with color presets + dark/light mode support
// NON-BREAKING: Existing components continue to work while new ones can use CSS variables

import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import { themePresets, getThemeColors, generateCSSVariables } from "../theme/themePresets";

const ThemeContext = createContext();

// Default theme configuration
const DEFAULT_THEME = "oceanTeal";
const DEFAULT_MODE = "dark";

export function ThemeProvider({ children }) {
  // Theme preset (oceanTeal, royalBlue, sunsetOrange, slateGrey, amberGold)
  const [themeKey, setThemeKey] = useState(DEFAULT_THEME);
  // Mode (dark or light)
  const [mode, setMode] = useState(DEFAULT_MODE);

  // Load saved preferences from localStorage on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem("themeKey");
    const savedMode = localStorage.getItem("themeMode");

    if (savedTheme && themePresets[savedTheme]) {
      setThemeKey(savedTheme);
    }
    if (savedMode && (savedMode === "dark" || savedMode === "light")) {
      setMode(savedMode);
    }
  }, []);

  // Get current theme colors based on themeKey + mode
  const colors = useMemo(() => {
    return getThemeColors(themeKey, mode);
  }, [themeKey, mode]);

  // Generate CSS variables for the current theme
  const cssVariables = useMemo(() => {
    return generateCSSVariables(colors);
  }, [colors]);

  // Inject CSS variables into document root
  useEffect(() => {
    const root = document.documentElement;

    // Apply all CSS variables
    Object.entries(cssVariables).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });

    // Also set data attributes for potential Tailwind dark mode
    root.setAttribute("data-theme", themeKey);
    root.setAttribute("data-mode", mode);

    // Apply background to body for immediate visual feedback
    document.body.style.backgroundColor = colors.appBg;
    document.body.style.color = colors.textPrimary;
  }, [cssVariables, colors, themeKey, mode]);

  // Toggle between dark and light mode
  const toggleMode = () => {
    const newMode = mode === "dark" ? "light" : "dark";
    setMode(newMode);
    localStorage.setItem("themeMode", newMode);
  };

  // Set a specific mode
  const setThemeMode = (newMode) => {
    if (newMode === "dark" || newMode === "light") {
      setMode(newMode);
      localStorage.setItem("themeMode", newMode);
    }
  };

  // Set a specific theme preset
  const setThemePreset = (newThemeKey) => {
    if (themePresets[newThemeKey]) {
      setThemeKey(newThemeKey);
      localStorage.setItem("themeKey", newThemeKey);
    }
  };

  // Set both theme and mode at once
  const setTheme = (newThemeKey, newMode) => {
    if (themePresets[newThemeKey]) {
      setThemeKey(newThemeKey);
      localStorage.setItem("themeKey", newThemeKey);
    }
    if (newMode === "dark" || newMode === "light") {
      setMode(newMode);
      localStorage.setItem("themeMode", newMode);
    }
  };

  // Get list of available themes for UI
  const availableThemes = useMemo(() => {
    return Object.values(themePresets).map((t) => ({
      key: t.key,
      name: t.name,
      description: t.description,
      preview: t.preview,
    }));
  }, []);

  // Context value - backwards compatible + new features
  const value = {
    // === NEW: Full theme control ===
    themeKey,           // Current theme preset key (e.g., "oceanTeal")
    mode,               // Current mode ("dark" or "light")
    colors,             // Current resolved colors object
    cssVariables,       // Current CSS variables object
    availableThemes,    // List of available theme presets

    // === NEW: Theme setters ===
    setThemePreset,     // Set theme preset (e.g., setThemePreset("royalBlue"))
    setThemeMode,       // Set mode (e.g., setThemeMode("light"))
    setTheme,           // Set both at once (e.g., setTheme("royalBlue", "light"))
    toggleMode,         // Toggle dark/light

    // === LEGACY: Backwards compatibility ===
    theme: mode,        // Old components expect `theme` to be the mode
    toggleTheme: toggleMode, // Old name for toggle function
  };

  return (
    <ThemeContext.Provider value={value}>
      {/* Keep dark class for Tailwind dark mode compatibility */}
      <div className={mode === "dark" ? "dark" : ""}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

// Main hook
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}

// Convenience hook for just colors (for components that only need colors)
export function useThemeColors() {
  const { colors } = useTheme();
  return colors;
}

export default ThemeContext;
