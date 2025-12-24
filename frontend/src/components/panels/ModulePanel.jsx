// src/components/panels/ModulePanel.jsx

import React from "react";
import { useNavigation } from "../../context/NavigationContext";
import { PRIMARY_MODULES } from "../../config/moduleConfig";
import SubModuleGrid from "./SubModuleGrid";

export default function ModulePanel({ navMap = {} }) {
  const { currentModule } = useNavigation();

  const moduleMeta = PRIMARY_MODULES.find((m) => m.key === currentModule);
  const moduleTitle =
    moduleMeta?.displayName || moduleMeta?.label || currentModule;
  const moduleDescription = moduleMeta?.description || "";
  const Icon = moduleMeta?.icon;

  return (
    <div
      className="
        w-full
        bg-white/5 backdrop-blur-xl
        border border-white/10
        rounded-3xl p-8 md:p-10
        shadow-[0_8px_32px_rgba(0,0,0,0.35)]
        animate-fadeIn
        mb-10
      "
    >
      {/* ------------------------------------------ */}
      {/* MODULE TITLE + ICON                        */}
      {/* ------------------------------------------ */}
      <div className="flex items-center gap-4 mb-2">
        {Icon && (
          <div
            className="
              h-12 w-12 rounded-2xl
              flex items-center justify-center
              bg-teal-500/10 border border-teal-300/20
            "
          >
            <Icon className="w-6 h-6 text-teal-300" />
          </div>
        )}

        <h2 className="text-teal-300 text-3xl font-semibold tracking-wide">
          {moduleTitle}
        </h2>
      </div>

      {/* ------------------------------------------ */}
      {/* GLOW UNDERLINE                             */}
      {/* ------------------------------------------ */}
      <div
        className="
          w-32 h-[3px] rounded-full bg-teal-400/70
          mb-4
          shadow-[0_0_12px_rgba(45,212,191,0.9)]
        "
      ></div>

      {/* ------------------------------------------ */}
      {/* DESCRIPTION                                 */}
      {/* ------------------------------------------ */}
      {moduleDescription && (
        <p className="text-white/70 mb-6 text-[15px] leading-relaxed">
          {moduleDescription}
        </p>
      )}

      {/* ------------------------------------------ */}
      {/* SUBMODULE GRID (RBAC FILTERED)             */}
      {/* ------------------------------------------ */}
      <SubModuleGrid navMap={navMap} />
    </div>
  );
}
