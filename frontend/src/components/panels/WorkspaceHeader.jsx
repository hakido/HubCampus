// src/components/panels/WorkspaceHeader.jsx

import React from "react";
import { useNavigation } from "../../context/NavigationContext";
import SelectInput from "../../components/ui/SelectInput";

export default function WorkspaceHeader() {
  const {
    currentModule,
    currentSubmodule,
    submoduleList,
    openSubmodule,
    openModule,
    getModuleLabel,
    getSubmoduleLabel,
  } = useNavigation();

  if (!currentModule || !currentSubmodule) return null;

  const moduleLabel = getModuleLabel();
  const entityLabel = getSubmoduleLabel();

  // ------------------------------------------------------------
  // Build dropdown options using RBAC-filtered submoduleList
  // ------------------------------------------------------------
  const switcherOptions = submoduleList.map((s) => ({
    value: s.key,
    label: s.label,
    path: s.path,
  }));

  const currentDropdownValue = currentSubmodule;

  return (
    <div
      className="
        w-full sticky top-0 z-30
        backdrop-blur-xl bg-white/10
        border-b border-white/20
        px-6 py-2
        flex items-center justify-between
      "
    >
      {/* ------------------------------------------------------------
          LEFT: BREADCRUMBS (PILLS)
          ------------------------------------------------------------ */}
      <div className="flex items-center gap-3 select-none">

        {/* MODULE PILL */}
        <span
          onClick={() => openModule(currentModule)}
          className="
            px-3 py-[6px] rounded-xl uppercase tracking-wide text-xs cursor-pointer
            bg-teal-400 text-[#003640]
            hover:bg-teal-300 transition
          "
        >
          {moduleLabel}
        </span>

        <span className="text-white/60 text-sm">›</span>

        {/* SUBMODULE PILL */}
        <span
          onClick={() => {
            const sub = switcherOptions.find((o) => o.value === currentSubmodule);
            if (sub) openSubmodule(sub.value, sub.path);
          }}
          className="
            px-3 py-[6px] rounded-xl uppercase tracking-wide text-xs cursor-pointer
            bg-teal-400/80 text-[#003640]
            hover:bg-teal-300 transition
          "
        >
          {entityLabel}
        </span>
      </div>

      {/* ------------------------------------------------------------
          RIGHT: SUBMODULE SWITCHER DROPDOWN
          ------------------------------------------------------------ */}
      <div style={{ width: "220px" }}>
        <SelectInput
          label={null}
          options={switcherOptions}
          value={currentDropdownValue}
          onChange={(val) => {
            const item = switcherOptions.find((o) => o.value === val);
            if (item) openSubmodule(item.value, item.path);
          }}
          placeholder="Go to…"
        />
      </div>
    </div>
  );
}
