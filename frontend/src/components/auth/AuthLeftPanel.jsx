// src/components/auth/AuthLeftPanel.jsx
import React from "react";
import HubLogo from "../branding/HubLogo";
import AiAssistantIcon from "../branding/AiAssistantIcon";

export default function AuthLeftPanel() {
  return (
    <div
      className="
        h-full w-full
        flex flex-col
        px-10 py-10
      "
      style={{
        background:
          "linear-gradient(160deg, rgba(0,40,55,0.85) 0%, rgba(5,15,25,1) 80%)",
      }}
    >
      {/* HEADER */}
      <div className="flex justify-between items-center mb-8">
        <div className="w-[140px]">
          <HubLogo className="drop-shadow-[0_0_8px_rgba(0,200,200,0.25)]" />
        </div>

        <span className="text-teal-400/80 text-xs tracking-wide">
          ERP for SMB Manufacturing
        </span>
      </div>

      {/* HERO SECTION */}
      <div className="mt-2 mb-8">
        <h1 className="text-3xl font-semibold text-teal-300 leading-snug">
          Operate smarter. One Hub for production, sales, and inventory.
        </h1>

        <p className="mt-4 text-teal-500/80 text-base leading-relaxed max-w-[90%]">
          Minimal, fast, and role-aware. Log in to access your personalized
          workspace.
        </p>
      </div>

      {/* METRICS */}
      <div className="grid grid-cols-2 gap-4 mt-4 mb-10">
        <MetricCard label="Live OEE" value="78%" />
        <MetricCard label="Open WOs" value="12" />
        <MetricCard label="Sales Orders" value="34" />
        <MetricCard label="Low Stock" value="9 SKUs" />
      </div>

      {/* FOOTER */}
      <div className="text-teal-500/70 text-sm flex items-center gap-2 mt-auto mb-2">
        <AiAssistantIcon size={28} />
        <span>AI assistant enabled after sign-in</span>
      </div>
    </div>
  );
}

function MetricCard({ label, value }) {
  return (
    <div
      className="
        p-4 rounded-2xl
        bg-white/5 backdrop-blur-xl
        border border-teal-500/20
        shadow-[0_0_12px_rgba(0,200,200,0.10)]
      "
    >
      <div className="text-teal-400 text-sm font-medium">{label}</div>
      <div className="text-teal-300 text-2xl font-semibold mt-1">{value}</div>
    </div>
  );
}
