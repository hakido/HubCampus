// src/components/ui/ThemePicker.jsx
// Compact theme picker for settings pages or header dropdowns
// Uses the new ThemeContext API

import { useState } from "react";
import { useTheme } from "../../context/ThemeContext";
import { themePresets } from "../../theme/themePresets";
import { Check, Sun, Moon, Palette, ChevronDown } from "lucide-react";

/**
 * Compact Theme Picker Component
 * Can be used in settings page or as a dropdown in header
 *
 * Usage:
 *   <ThemePicker />
 *   <ThemePicker variant="dropdown" />
 *   <ThemePicker variant="full" />
 */
export default function ThemePicker({ variant = "full" }) {
  const { themeKey, mode, setThemePreset, setThemeMode, colors } = useTheme();

  if (variant === "dropdown") {
    return <ThemeDropdown />;
  }

  if (variant === "compact") {
    return <ThemeCompact />;
  }

  // Full variant - shows all options
  return (
    <div
      className="p-4 rounded-xl border"
      style={{ backgroundColor: colors.panelBg, borderColor: colors.border }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <Palette className="w-5 h-5" style={{ color: colors.primary }} />
        <h3 className="font-semibold" style={{ color: colors.textPrimary }}>
          Theme Settings
        </h3>
      </div>

      {/* Mode Toggle */}
      <div className="mb-4">
        <label
          className="block text-sm mb-2"
          style={{ color: colors.textSecondary }}
        >
          Appearance
        </label>
        <div
          className="inline-flex p-1 rounded-lg"
          style={{ backgroundColor: colors.inputBg }}
        >
          <button
            onClick={() => setThemeMode("light")}
            className="flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all"
            style={{
              backgroundColor: mode === "light" ? colors.primary : "transparent",
              color: mode === "light" ? "#fff" : colors.textSecondary,
            }}
          >
            <Sun className="w-4 h-4" />
            Light
          </button>
          <button
            onClick={() => setThemeMode("dark")}
            className="flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all"
            style={{
              backgroundColor: mode === "dark" ? colors.primary : "transparent",
              color: mode === "dark" ? "#fff" : colors.textSecondary,
            }}
          >
            <Moon className="w-4 h-4" />
            Dark
          </button>
        </div>
      </div>

      {/* Color Presets */}
      <div>
        <label
          className="block text-sm mb-2"
          style={{ color: colors.textSecondary }}
        >
          Color Theme
        </label>
        <div className="grid grid-cols-5 gap-2">
          {Object.values(themePresets).map((theme) => {
            const isSelected = themeKey === theme.key;
            const previewColor = theme[mode].primary;

            return (
              <button
                key={theme.key}
                onClick={() => setThemePreset(theme.key)}
                className="relative p-3 rounded-lg border-2 transition-all hover:scale-105"
                style={{
                  borderColor: isSelected ? previewColor : colors.border,
                  backgroundColor: isSelected
                    ? previewColor + "15"
                    : colors.inputBg,
                }}
                title={theme.name}
              >
                <div
                  className="w-6 h-6 rounded-full mx-auto"
                  style={{ backgroundColor: previewColor }}
                />
                {isSelected && (
                  <Check
                    className="absolute top-1 right-1 w-3 h-3"
                    style={{ color: previewColor }}
                  />
                )}
                <p
                  className="text-xs mt-2 truncate"
                  style={{ color: colors.textSecondary }}
                >
                  {theme.name.split(" ")[0]}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * Compact inline theme picker (just color dots + mode toggle)
 */
function ThemeCompact() {
  const { themeKey, mode, setThemePreset, toggleMode, colors } = useTheme();

  return (
    <div className="flex items-center gap-3">
      {/* Color dots */}
      <div className="flex items-center gap-1">
        {Object.values(themePresets).map((theme) => {
          const isSelected = themeKey === theme.key;
          const previewColor = theme[mode].primary;

          return (
            <button
              key={theme.key}
              onClick={() => setThemePreset(theme.key)}
              className={`w-6 h-6 rounded-full border-2 transition-all hover:scale-110 ${
                isSelected ? "ring-2 ring-offset-2" : ""
              }`}
              style={{
                backgroundColor: previewColor,
                borderColor: isSelected ? previewColor : "transparent",
                ringColor: previewColor,
              }}
              title={theme.name}
            />
          );
        })}
      </div>

      {/* Mode toggle */}
      <button
        onClick={toggleMode}
        className="p-2 rounded-lg transition-colors"
        style={{
          backgroundColor: colors.inputBg,
          color: colors.textSecondary,
        }}
        title={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      >
        {mode === "dark" ? (
          <Sun className="w-4 h-4" />
        ) : (
          <Moon className="w-4 h-4" />
        )}
      </button>
    </div>
  );
}

/**
 * Dropdown theme picker for headers
 */
function ThemeDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const { themeKey, mode, setThemePreset, setThemeMode, colors } = useTheme();
  const currentTheme = themePresets[themeKey];

  return (
    <div className="relative">
      {/* Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg transition-colors"
        style={{
          backgroundColor: colors.inputBg,
          color: colors.textPrimary,
        }}
      >
        <div
          className="w-4 h-4 rounded-full"
          style={{ backgroundColor: colors.primary }}
        />
        <span className="text-sm">{currentTheme?.name}</span>
        <ChevronDown
          className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
          style={{ color: colors.textMuted }}
        />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* Menu */}
          <div
            className="absolute right-0 mt-2 w-64 p-3 rounded-xl border shadow-xl z-50"
            style={{
              backgroundColor: colors.panelBg,
              borderColor: colors.border,
            }}
          >
            {/* Mode Toggle */}
            <div className="flex gap-1 mb-3">
              <button
                onClick={() => setThemeMode("light")}
                className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm transition-all"
                style={{
                  backgroundColor:
                    mode === "light" ? colors.primary : colors.inputBg,
                  color: mode === "light" ? "#fff" : colors.textSecondary,
                }}
              >
                <Sun className="w-4 h-4" />
                Light
              </button>
              <button
                onClick={() => setThemeMode("dark")}
                className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm transition-all"
                style={{
                  backgroundColor:
                    mode === "dark" ? colors.primary : colors.inputBg,
                  color: mode === "dark" ? "#fff" : colors.textSecondary,
                }}
              >
                <Moon className="w-4 h-4" />
                Dark
              </button>
            </div>

            {/* Themes */}
            <div className="space-y-1">
              {Object.values(themePresets).map((theme) => {
                const isSelected = themeKey === theme.key;
                const previewColor = theme[mode].primary;

                return (
                  <button
                    key={theme.key}
                    onClick={() => {
                      setThemePreset(theme.key);
                      setIsOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors"
                    style={{
                      backgroundColor: isSelected
                        ? colors.hoverBg
                        : "transparent",
                    }}
                  >
                    <div
                      className="w-5 h-5 rounded-full"
                      style={{ backgroundColor: previewColor }}
                    />
                    <span
                      className="flex-1 text-left text-sm"
                      style={{ color: colors.textPrimary }}
                    >
                      {theme.name}
                    </span>
                    {isSelected && (
                      <Check
                        className="w-4 h-4"
                        style={{ color: colors.primary }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// Export variants for direct import
export { ThemeCompact, ThemeDropdown };
