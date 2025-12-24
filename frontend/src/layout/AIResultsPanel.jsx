// src/components/layout/AIResultsPanel.jsx
import React from "react";
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useNavigation } from "../context/NavigationContext";

// Simple markdown-like renderer for bold text
const renderText = (text) => {
  if (!text) return null;

  // Split by **bold** patterns
  const parts = text.split(/(\*\*[^*]+\*\*)/g);

  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <span key={i} className="font-semibold text-teal-300">
          {part.slice(2, -2)}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
};

export default function AIResultsPanel() {
  const navigate = useNavigate();
  const { aiPanelOpen, aiResponse, aiAction, toggleAiPanel } = useNavigation();

  const handleAction = () => {
    if (aiAction?.type === "navigate" && aiAction.path) {
      navigate(aiAction.path);
    }
  };

  return (
    <div
      className={`
        hidden md:flex
        flex-shrink-0
        transition-all duration-300 ease-out
        ${aiPanelOpen ? "w-[480px] xl:w-[520px]" : "w-[42px]"}
        h-full
        overflow-hidden
        relative
      `}
    >

      {/* COLLAPSED TAB */}
      <div
        onClick={toggleAiPanel}
        className={`
          absolute left-0 top-1/2 -translate-y-1/2
          h-48 w-[42px]
          bg-white/5 backdrop-blur-xl
          border border-white/10
          rounded-r-2xl
          flex flex-col items-center justify-center
          cursor-pointer select-none
          transition-all
          ${aiPanelOpen ? "opacity-0 pointer-events-none" : "opacity-100"}
        `}
      >
        <ChevronLeft size={18} className="text-teal-300 mb-2" />
        <div
          className="text-teal-200 text-[11px] tracking-widest uppercase whitespace-nowrap"
          style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
        >
          Axel's Answers
        </div>
      </div>

      {/* EXPANDED PANEL */}
      <div
        className={`
          flex flex-col
          w-full h-full
          bg-gradient-to-b from-gray-900/95 to-gray-950/95
          backdrop-blur-2xl
          border-l border-white/10
          shadow-[-4px_0_30px_rgba(0,0,0,0.3)]
          transition-all duration-300
          ${aiPanelOpen ? "opacity-100" : "opacity-0 pointer-events-none"}
        `}
      >

        {/* HEADER */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-teal-500/20 to-blue-500/20 border border-teal-400/30">
              <Sparkles size={18} className="text-teal-300" />
            </div>
            <h2 className="text-white text-lg font-semibold tracking-wide">
              Axel's Answers
            </h2>
          </div>

          <button
            onClick={toggleAiPanel}
            className="
              p-2 rounded-lg
              bg-white/5 hover:bg-white/10
              border border-white/10
              transition
            "
            title="Close panel"
          >
            <ChevronRight size={18} className="text-gray-400 hover:text-white" />
          </button>
        </div>

        {/* RESPONSE BODY */}
        <div className="flex-1 overflow-y-auto p-6">
          <div
            className="
              p-5
              rounded-xl
              bg-white/5
              border border-white/10
              text-gray-200
              text-[15px]
              leading-7
              whitespace-pre-wrap
              break-words
            "
          >
            {aiResponse ? (
              renderText(aiResponse)
            ) : (
              <span className="text-gray-500 italic">
                Ask Axel a question to get started...
              </span>
            )}
          </div>

          {/* ACTION BUTTON */}
          {aiAction?.type === "navigate" && (
            <button
              onClick={handleAction}
              className="
                mt-4 w-full
                flex items-center justify-center gap-3
                px-5 py-3.5
                rounded-xl
                bg-gradient-to-r from-teal-600 to-blue-600
                hover:from-teal-500 hover:to-blue-500
                text-white font-semibold text-base
                transition-all
                shadow-lg shadow-teal-500/20
                hover:shadow-xl hover:shadow-teal-500/30
                group
              "
            >
              Take me there
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
