// src/components/panels/QuickItemPanel.jsx
import React from "react";
import { useNavigation } from "../../context/NavigationContext";

export default function QuickItemPanel() {
  const { currentModule } = useNavigation();

  return (
    <div
      className="
        w-full h-full flex flex-col
        bg-white/5 backdrop-blur-xl 
        border border-white/10 
        rounded-2xl p-6
      "
    >
      <h2 className="text-teal-300 text-xl font-semibold mb-3 capitalize">
        {currentModule}
      </h2>

      <p className="text-teal-400/80">
        This is a placeholder panel for {currentModule}.  
        You can customize this later.
      </p>
    </div>
  );
}
