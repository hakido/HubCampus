// src/modules/system/masterdata/MasterDataView.jsx
import React, { useState } from "react";
import { Database } from "lucide-react";
import { Navigate } from "react-router-dom";

import { usePageTitle } from "../../../hooks/usePageTitle";
import usePermission from "../../../components/security/usePermission";

import LookupMasterTab from "./LookupMasterTab";
import SystemConfigTab from "./SystemConfigTab";

export default function MasterDataView() {
  const [activeTab, setActiveTab] = useState("lookup");

  // 🔐 RBAC
  const canRead = usePermission("system.systemSettings:read");

  // Set page title and icon
  usePageTitle("Master Data", <Database className="w-6 h-6" />);

  // 🔐 Protect whole page
  if (!canRead) {
    return <Navigate to="/app/unauthorized" replace />;
  }

  return (
    <div className="max-w-7xl pb-20">
      {/* TABS */}
      <div className="flex gap-6 border-b border-white/10 mb-6">
        <button
          onClick={() => setActiveTab("lookup")}
          className={`pb-3 px-1 text-sm font-medium transition ${
            activeTab === "lookup"
              ? "text-teal-300 border-b-2 border-teal-300"
              : "text-gray-400 hover:text-gray-200"
          }`}
        >
          Lookup Data
        </button>

        <button
          onClick={() => setActiveTab("config")}
          className={`pb-3 px-1 text-sm font-medium transition ${
            activeTab === "config"
              ? "text-teal-300 border-b-2 border-teal-300"
              : "text-gray-400 hover:text-gray-200"
          }`}
        >
          System Config
        </button>
      </div>

      {/* TAB CONTENT */}
      <div className="mt-6">
        {activeTab === "lookup" && <LookupMasterTab />}
        {activeTab === "config" && <SystemConfigTab />}
      </div>
    </div>
  );
}
