// src/layout/CenterPanel.jsx

import React from "react";
import { useNavigation, MODES } from "../context/NavigationContext";
import SubModuleGrid from "../components/panels/SubModuleGrid";
import WorkspaceHeader from "../components/panels/WorkspaceHeader";
import WorkSpacePanel from "../components/panels/WorkSpacePanel";


// ⭐ Add Announcements panel
import AnnouncementsPanel from "../components/panels/AnnouncementsPanel";

export default function CenterPanel() {
  const { mode, currentModule } = useNavigation();

  // ------------------------------------------------------------
  // HOME MODE → Show Announcements instead of hint
  // ------------------------------------------------------------
  if (mode === MODES.HOME) {
    return (
      <div
        className="
          w-full 
          bg-white/5 backdrop-blur-xl 
          border border-white/10 
          rounded-2xl 
          p-0 mt-6 overflow-hidden
        "
      >
        <AnnouncementsPanel />
      </div>
    );
  }

  // ------------------------------------------------------------
  // MODULE MODE → Show submodule grid
  // ------------------------------------------------------------
  if (mode === MODES.MODULE) {
    return (
      <div
        className="
          w-full 
          bg-white/5 backdrop-blur-xl 
          border border-white/10 
          rounded-2xl 
          p-6 mt-6
        "
      >
        <SubModuleGrid />
      </div>
    );
  }

  // ------------------------------------------------------------
  // WORKSPACE MODE → Header + Outlet area
  // ------------------------------------------------------------
  if (mode === MODES.WORKSPACE) {
    return (
      <div
        className="
          w-full h-full
          bg-white/5 backdrop-blur-xl
          border border-white/10
          border-b-2 border-b-white/20
          rounded-2xl
          mt-2
          mb-2
          flex flex-col
          overflow-hidden
        "
      >
        {/* Scrollable Content - only this scrolls */}
        <div className="flex-1 min-h-0 p-6">
          <WorkSpacePanel />
        </div>
      </div>
    );
  }

  return null;
}
