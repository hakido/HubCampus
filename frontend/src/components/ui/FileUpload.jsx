// src/components/ui/FileUpload.jsx
import React from "react";
import { Upload } from "lucide-react";
import theme from "../../theme/theme";

export default function FileUpload({
  label,
  file,
  onChange,
  accept = "*",
  error,
}) {
  return (
    <div className="w-full mb-4">
      {label && (
        <label
          className="block mb-1"
          style={{ color: theme.colors.textSecondary }}
        >
          {label}
        </label>
      )}

      <label
        className="flex flex-col items-center justify-center rounded-md cursor-pointer transition-all"
        style={{
          background: theme.colors.inputBg,
          border: `1px solid ${error ? theme.colors.danger : theme.colors.border}`,
          padding: "20px",
          textAlign: "center",
        }}
        onMouseEnter={(e) =>
          (e.currentTarget.style.border = `1px solid ${theme.colors.teal}`)
        }
        onMouseLeave={(e) =>
          (e.currentTarget.style.border = `1px solid ${
            error ? theme.colors.danger : theme.colors.border
          }`)
        }
      >
        <Upload
          size={28}
          style={{ color: theme.colors.textMuted, marginBottom: "8px" }}
        />

        <span
          style={{
            color: theme.colors.textPrimary,
            marginBottom: "6px",
            fontSize: theme.fonts.size.sm,
          }}
        >
          {file ? "Change File" : "Click to Upload File"}
        </span>

        <span
          style={{
            color: theme.colors.textMuted,
            fontSize: theme.fonts.size.xs,
          }}
        >
          {file ? file.name : "Accepted formats: any"}
        </span>

        <input
          type="file"
          accept={accept}
          onChange={(e) => onChange(e.target.files[0])}
          className="hidden"
        />
      </label>

      {error && (
        <p className="mt-1 text-sm" style={{ color: theme.colors.danger }}>
          {error}
        </p>
      )}
    </div>
  );
}
