// src/components/ui/DataTable.jsx
import React from "react";
import theme from "../../theme/theme";

export default function DataTable({
  columns = [],   // [{ key: "name", label: "Name" }]
  data = [],      // [{ name: "John", role: "Admin" }]
  actions,        // JSX: buttons or icon actions per row
  emptyText = "No records found",
}) {
  return (
    <div
      className="w-full overflow-hidden rounded-lg"
      style={{
        background: theme.colors.panelBg,
        border: `1px solid ${theme.colors.border}`,
      }}
    >
      <table className="w-full border-collapse">
        {/* HEADER */}
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className="py-3 px-4 text-left text-sm font-semibold sticky top-0"
                style={{
                  background: theme.colors.hoverBg,
                  color: theme.colors.textPrimary,
                  borderBottom: `1px solid ${theme.colors.border}`,
                }}
              >
                {col.label}
              </th>
            ))}

            {actions && (
              <th
                className="py-3 px-4 text-sm font-semibold sticky top-0"
                style={{
                  background: theme.colors.hoverBg,
                  color: theme.colors.textPrimary,
                  borderBottom: `1px solid ${theme.colors.border}`,
                  width: "120px",
                }}
              >
                Actions
              </th>
            )}
          </tr>
        </thead>

        {/* BODY */}
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length + (actions ? 1 : 0)}
                className="text-center py-6"
                style={{ color: theme.colors.textMuted }}
              >
                {emptyText}
              </td>
            </tr>
          ) : (
            data.map((row, idx) => (
              <tr
                key={idx}
                className="transition-all"
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = theme.colors.hoverBg)
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "transparent")
                }
                style={{
                  borderBottom: `1px solid ${theme.colors.border}`,
                }}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className="py-3 px-4 text-sm"
                    style={{ color: theme.colors.textPrimary }}
                  >
                    {row[col.key]}
                  </td>
                ))}

                {actions && (
                  <td className="py-3 px-4">{actions(row)}</td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
