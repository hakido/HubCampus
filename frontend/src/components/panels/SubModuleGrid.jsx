// src/components/panels/SubModuleGrid.jsx

import React from "react";
import { useNavigation } from "../../context/NavigationContext";
import { entityIcons } from "../../config/entityIcons";

/**
 * This component is now *very* simple.
 * It uses `submoduleList` generated inside NavigationContext,
 * which already includes:
 *   - entities
 *   - subentities
 *   - RBAC filtering
 *   - correct labels
 *   - correct paths
 */
export default function SubModuleGrid() {
  const { currentModule, submoduleList, openSubmodule } = useNavigation();

  if (!currentModule) return null;

  return (
    <div
      className="
        w-full grid gap-10 mt-10
        grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5
      "
    >
      {submoduleList.map((sub) => {
        const iconKey = sub.key.includes(".")
          ? sub.key.split(".").pop()   // subentity
          : sub.key;                   // entity

        const Icon = entityIcons[iconKey] || entityIcons.default;

        return (
          <button
            key={sub.key}
            onClick={() => openSubmodule(sub.key, sub.path)}
            className="
              group flex flex-col items-center 
              select-none transition-all duration-200
            "
          >
            {/* ICON TILE */}
            <div
              className="
                h-20 w-20 rounded-2xl border flex items-center justify-center
                glass-soft transition-all duration-300 ease-out
                shadow-[0_4px_18px_rgba(0,0,0,0.35)]
                bg-white/10 border-white/20
                group-hover:bg-[#00D1D1] group-hover:border-transparent
                group-hover:scale-[1.05] group-hover:shadow-[0_0_14px_rgba(0,209,209,0.45)]
              "
            >
              <Icon
                className="
                  w-8 h-8 text-teal-300 
                  group-hover:text-[#003640] transition
                "
              />
            </div>

            {/* UNDERLINE */}
            <div
              className="
                w-12 h-[3px] rounded-full mt-3 mb-1 
                bg-teal-400/80 opacity-80 group-hover:bg-teal-300 transition
              "
            />

            {/* LABEL */}
            <div
              className="
                text-sm text-white/90 group-hover:text-teal-300 transition
              "
            >
              {sub.label}
            </div>
          </button>
        );
      })}
    </div>
  );
}
