// src/components/layout/AISearchBar.jsx
import React, { useState } from "react";
import { useNavigation } from "../context/NavigationContext";
import { Sparkles } from "lucide-react"; // AI Icon

export default function AISearchBar() {
  const { updateAI, mode, currentModule } = useNavigation();

  const [focused, setFocused] = useState(false);
  const [inputValue, setInputValue] = useState("");

  // Context-sensitive placeholders
  const placeholderByMode = {
    HOME: "Hi, I'm Axel — your AI Assistant. Ask me anything…",
    MODULE: `Ask Axel about ${currentModule || "this module"}…`,
    WORKSPACE: "Ask Axel for help with this page…",
    QUICK: "What do you need help with?",
  };

  const placeholder =
    placeholderByMode[mode] ||
    "Hi, I'm Axel — your AI Assistant. Ask me anything…";

  const onSubmit = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    updateAI(inputValue);
    setInputValue("");
    setFocused(false);
  };

  return (
    <div className="w-full mt-4 mb-4">
      <form onSubmit={onSubmit}>
        <div
          className={`
            relative
            w-full flex items-center
            rounded-2xl
            px-6 py-4
            bg-white/5
            border border-white/10
            backdrop-blur-2xl
            transition-all duration-300

            ${
              focused
                ? "shadow-[0_0_25px_rgba(45,212,191,0.35)] border-teal-400/50"
                : "shadow-none"
            }
          `}
        >
          {/* ======================== */}
          {/* LEFT AI ICON               */}
          {/* ======================== */}
          <Sparkles
            size={20}
            className="
              text-teal-300
              absolute left-5
              pointer-events-none
              opacity-80
            "
          />

          {/* ======================== */}
          {/* INPUT FIELD              */}
          {/* ======================== */}
          <input
            type="text"
            value={inputValue}
            onFocus={() => setFocused(true)}
            onBlur={() => !inputValue && setFocused(false)}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={!focused ? placeholder : ""}
            className="
              w-full
              bg-transparent
              outline-none
              text-white
              placeholder-teal-300/40
              text-base md:text-lg
              font-light
              tracking-wide
              pl-10          /* space for AI icon */
              pr-10          /* space for pulsing dot */
            "
          />

          {/* ======================== */}
          {/* FLOATING PULSING DOT     */}
          {/* Appears when typing     */}
          {/* ======================== */}
          {inputValue.length > 0 && (
            <div
              className="
                absolute right-5
                w-3 h-3 rounded-full
                bg-teal-300
                animate-pulse
                opacity-80
              "
            ></div>
          )}

          {/* ======================== */}
          {/* ASK AXEL BUTTON          */}
          {/* ======================== */}
          <button
            type="submit"
            className="
              ml-3
              px-5 py-2
              rounded-xl
              bg-gradient-to-r from-teal-700/40 to-teal-500/40
              hover:from-teal-700/55 hover:to-teal-500/55

              text-white font-medium
              text-sm md:text-base
              transition
              border border-teal-300/40
              shadow-[0_0_10px_rgba(45,212,191,0.25)]
              whitespace-nowrap
            "
          >
            Ask Axel
          </button>
        </div>
      </form>
    </div>
  );
}
