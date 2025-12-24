// src/components/auth/Login.jsx
import React from "react";
import AuthLeftPanel from "./AuthLeftPanel";
import AuthRightPanel from "./AuthRightPanel";
import LoginForm from "./LoginForm";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  return (
    <div
      className="
        w-full min-h-screen 
        flex items-center justify-center
        bg-[#050d16]
        overflow-hidden
      "
      style={{
        background:
          "linear-gradient(135deg, rgba(5,15,25,1) 0%, rgba(0,25,40,0.95) 100%)",
      }}
    >
      {/* OUTER PREMIUM CONTAINER */}
      <div
        className="
          w-[90%] max-w-[1400px]
          h-[80vh]                /* 🔥 fixed consistent height */
          rounded-3xl 
          border border-teal-500/20 
          bg-white/5 backdrop-blur-xl 
          shadow-[0_0_25px_rgba(0,0,0,0.35)]

          flex flex-col md:flex-row
          overflow-hidden
        "
      >
        {/* LEFT PANEL */}
        <div className="w-full md:w-1/2 overflow-hidden">
          <AuthLeftPanel />
        </div>

        {/* DIVIDER */}
        <div className="hidden md:block w-[1px] h-full bg-teal-500/20"></div>

        {/* RIGHT PANEL */}
        <div
          className="
            w-full md:w-1/2
            flex items-center justify-center
            px-10
          "
          style={{
            background:
              "linear-gradient(160deg, rgba(0,40,55,0.85) 0%, rgba(5,15,25,1) 80%)",
          }}
        >
          {/* 🔥 Inner wrapper ensures content does NOT stretch the panel */}
          <div className="w-full max-w-[420px] flex flex-col justify-center">
            <AuthRightPanel>
              <LoginForm onSuccess={() => navigate('/dashboard')} />
            </AuthRightPanel>
          </div>
        </div>
      </div>
    </div>
  );
}
