// src/components/auth/AuthRightPanel.jsx
import React from "react";

export default function AuthRightPanel({ children }) {
  return (
    <div
      className="
        h-full w-full
        flex flex-col
        px-10 py-10
        text-teal-200
        min-h-full            /* 🔥 ensures full-height fill */
      "
      style={{
        background:
          "linear-gradient(160deg, rgba(0,40,55,0.85) 0%, rgba(5,15,25,1) 80%)",
      }}
    >
      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-teal-300">Welcome back</h1>
        <p className="mt-1 text-teal-500/70">Sign in to The Hub ERP</p>
      </div>

      {/* LOGIN FORM */}
      <div className="w-full max-w-md">
        {children}
      </div>

      {/* SECONDARY LOGIN OPTIONS */}
      <div className="mt-8 flex gap-4 max-w-md w-full flex-wrap">
        <button
          className="
            flex-1 flex items-center gap-3
            border border-white/10 bg-white/5
            rounded-xl px-4 py-3
            hover:bg-white/10 transition text-left
          "
        >
          <span className="text-xl">📧</span>
          <span className="text-teal-300">Email Link</span>
        </button>

        <button
          className="
            flex-1 flex items-center gap-3
            border border-white/10 bg-white/5
            rounded-xl px-4 py-3
            hover:bg-white/10 transition text-left
          "
        >
          <span className="text-xl">🛡️</span>
          <span className="text-teal-300">SSO / SAML</span>
        </button>
      </div>

      {/* FOOTER CTA */}
      {/* FOOTER CTA */}
      <div className="mt-8 w-full max-w-md flex flex-col items-center gap-3">

        {/* Text stays left-aligned but spans full width */}
        <div className="w-full text-sm text-teal-500/70">
          New to The Hub?
        </div>
        {/* Centered button */}
        <button
          className="
            px-4 py-2 rounded-xl
            bg-teal-600/20 border border-teal-400/20
            text-teal-300 hover:bg-teal-600/30 transition
          "
        >
          Create account
        </button>
      </div>
    </div>
  );
}
