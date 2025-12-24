// src/layout/MainLayout.jsx

import React from "react";
import { useNavigation } from "../context/NavigationContext";

import TopHeader from "./TopHeader";
import AISearchBar from "./AISearchBar";
import QuickAccessPanel from "./QuickAccessPanel";
import Dock from "./Dock";
import CenterPanel from "./CenterPanel";
import AIResultsPanel from "./AIResultsPanel";

export default function MainLayout() {
  const { navMap } = useNavigation();

  return (
    <div className="w-full h-screen flex flex-col text-white overflow-hidden">

      {/* -------------------------------------------------- */}
      {/* TOP HEADER                                         */}
      {/* -------------------------------------------------- */}
      <TopHeader />

      <div className="flex flex-row flex-1 overflow-hidden">

        {/* -------------------------------------------------- */}
        {/* LEFT QUICK ACCESS PANEL                            */}
        {/* -------------------------------------------------- */}
        <div className="pt-[92px] flex-shrink-0">
          <QuickAccessPanel />
        </div>

        {/* -------------------------------------------------- */}
        {/* CENTER COLUMN - 3 Fixed Blocks                      */}
        {/* -------------------------------------------------- */}
        <div className="flex-1 flex flex-col overflow-hidden pb-8">

          {/* BLOCK 1: AI SEARCH BAR - Auto Height */}
          <div className="w-full max-w-[1200px] px-4 md:px-8 mx-auto pt-2 flex-shrink-0">
            <AISearchBar />
          </div>

          {/* BLOCK 2: CENTER PANEL CONTAINER */}
          <div className="flex-1 w-full max-w-[1200px] px-4 md:px-8 mx-auto min-h-0 overflow-hidden pb-3">
            <CenterPanel />
          </div>

          {/* BLOCK 3: DOCK - Auto Height, stays above Windows taskbar */}
          <div className="w-full flex justify-center pointer-events-none flex-shrink-0 mt-8">
            <div className="w-full max-w-[1200px] px-4 md:px-8 pointer-events-auto">
              <Dock />
            </div>
          </div>

        </div>

        {/* -------------------------------------------------- */}
        {/* RIGHT AI RESULTS PANEL                              */}
        {/* -------------------------------------------------- */}
        <AIResultsPanel />
      </div>
    </div>
  );
}
