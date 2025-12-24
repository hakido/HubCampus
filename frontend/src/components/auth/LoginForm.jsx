// src/components/auth/LoginForm.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import authService from "../../services/authService";
import TextInput from "../ui/TextInput";
import PrimaryButton from "../ui/PrimaryButton";

export default function LoginForm() {
  const navigate = useNavigate();

  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // ---------------------------------------------------------
  const handleLogin = async () => {
    setLoading(true);
    setErrorMsg("");

    try {
      await authService.login(userId, password);

      // Optional: remember username
      if (remember) {
        localStorage.setItem("hub_user_id", userId);
      }

      // Directly go to RBAC setup
      navigate("/setup/rbac", { replace: true });

    } catch (err) {
      console.error("Login failed:", err);
      setErrorMsg(err.message || "Invalid credentials. Please try again.");
    }

    setLoading(false);
  };

  // ---------------------------------------------------------
  return (
    <div className="flex flex-col w-full gap-4">

      <TextInput
        label="Email / User ID"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
        placeholder="Enter your user ID"
      />

      <TextInput
        label="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Enter your password"
      />

      <div className="flex justify-between items-center text-sm">
        <label className="flex items-center gap-2 cursor-pointer text-teal-400/80">
          <input
            type="checkbox"
            checked={remember}
            onChange={() => setRemember(!remember)}
            className="accent-teal-400 h-4 w-4"
          />
          Remember me
        </label>

        <button className="text-teal-400/80 hover:text-teal-300 transition">
          Forgot password?
        </button>
      </div>

      {errorMsg && (
        <p className="text-sm text-red-400">
          {errorMsg}
        </p>
      )}

      <PrimaryButton
        label={loading ? "Signing in…" : "Sign in"}
        onClick={handleLogin}
        disabled={loading}
      />
    </div>
  );
}
