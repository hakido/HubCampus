// src/modules/system/roles/RolePermissions.jsx
import React, { useEffect, useState, useRef } from "react";
import axios from "../../../utils/axiosInstance";
import { Navigate } from "react-router-dom";
import PrimaryButton from "../../../components/ui/PrimaryButton";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

// 🔐 Permission Guard
import usePermission from "../../../components/security/usePermission";

export default function RolePermissions({ roleId }) {
  console.log("🟣 [RolePermissions] Received roleId prop:", roleId);

  const [config, setConfig] = useState(null);
  const [selected, setSelected] = useState(new Set());
  const [activeModule, setActiveModule] = useState(null);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [roleName, setRoleName] = useState("");

  const scrollRef = useRef(null);
  const rowRefs = useRef({});
  const tabsRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const ACTIONS = ["create", "read", "update", "delete", "assign", "transfer"];
  const LETTERS = { create: "C", read: "R", update: "U", delete: "D", assign: "A", transfer: "T" };
  const ACTION_NAMES = {
    create: "Create",
    read: "Read",
    update: "Update",
    delete: "Delete",
    assign: "Assign",
    transfer: "Transfer"
  };

  // 🔐 Current user permissions (✅ FIXED: using colons not dots)
  const canAssign = usePermission("system.roles:assign");
  const canUpdate = usePermission("system.roles:update");
  const canRead = usePermission("system.roles:read");

  // Role is admin? (cannot edit)
  const isAdmin = roleName.toLowerCase() === "administrator";

  // 🔐 If user cannot view permissions at all
  if (!canRead && !canAssign && !canUpdate) {
    return <Navigate to="/app/unauthorized" replace />;
  }

  // ✨ Load permissions matrix + role data
  useEffect(() => {
    const load = async () => {
      try {
        const [entitiesRes, roleRes] = await Promise.all([
          axios.get("system/permissions/entities"),
          axios.get(`system/roles/${roleId}`)
        ]);

        setConfig(entitiesRes.data);
        setRoleName(roleRes.data.name);

        const modules = Object.keys(entitiesRes.data);
        if (modules.length > 0) setActiveModule(modules[0]);

        const isAdminRole = roleRes.data.name.toLowerCase() === "administrator";
        const names = roleRes.data.permissions.map((p) => p.name);
        let selectedSet = new Set(names);

        // 🔐 ADMIN ROLE = Always fully selected
        if (isAdminRole) {
          const fullSet = new Set();
          Object.entries(entitiesRes.data).forEach(([moduleKey, mod]) => {
            Object.entries(mod.entities).forEach(([entityKey, entity]) => {
              entity.actions.forEach((action) => {
                fullSet.add(`${moduleKey}.${entityKey}:${action}`);
              });

              Object.entries(entity.subentities).forEach(([subKey, sub]) => {
                sub.actions.forEach((action) => {
                  fullSet.add(`${moduleKey}.${entityKey}.${subKey}:${action}`);
                });
              });
            });
          });
          selectedSet = fullSet;
        }

        setSelected(selectedSet);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [roleId]);

  // 🔐 Toggle permissions (blocked if admin or no permission)
  const toggle = (permissionKey) => {
    if (isAdmin) return; // block admin role edits
    if (!canUpdate && !canAssign) return; // block unauthorized edit

    setDirty(true);
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(permissionKey) ? next.delete(permissionKey) : next.add(permissionKey);
      return next;
    });
  };

  // 🔐 Save permissions (only if user has update or assign)
  const save = async () => {
    if (!canUpdate && !canAssign) return;

    setSaving(true);
    await axios.post(`system/roles/${roleId}/permissions/sync`, {
      permissions: [...selected],
    });
    setSaving(false);
    setDirty(false);
  };

  // Check scroll position for tabs
  const checkScroll = () => {
    if (tabsRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = tabsRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
    }
  };

  // Scroll tabs left/right
  const scrollTabs = (direction) => {
    if (tabsRef.current) {
      const scrollAmount = 200;
      tabsRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
      setTimeout(checkScroll, 100);
    }
  };

  // Check scroll on mount and when config changes
  useEffect(() => {
    if (config) {
      setTimeout(checkScroll, 100);
    }
  }, [config, activeModule]);

  if (loading || !config)
    return <p className="text-gray-400 p-8">Loading permissions…</p>;

  const currentEntities = config[activeModule].entities;

  const canEditPermissions = (canUpdate || canAssign) && !isAdmin;

  return (
    <div className="flex flex-col h-full">

      {/* COMPACT HEADER - Sticky with Tabs */}
      <div className="sticky top-0 z-20 bg-gray-900/95 backdrop-blur-sm pb-3">
        {/* Role Name - Compact */}
        <div className="flex items-center justify-end mb-3">
          <div className="text-teal-300 text-sm font-medium">Role: {roleName}</div>
        </div>

        {/* MODULE TABS WITH NAVIGATION */}
        <div className="relative border-b border-white/10">
        {/* Left Arrow */}
        {canScrollLeft && (
          <button
            onClick={() => scrollTabs("left")}
            className="absolute left-0 top-0 h-full z-10 px-2 bg-gradient-to-r from-gray-900 to-transparent hover:from-gray-800"
          >
            <ChevronLeft className="w-5 h-5 text-teal-400" />
          </button>
        )}

        {/* Tabs Container */}
        <div
          ref={tabsRef}
          onScroll={checkScroll}
          className="flex gap-4 pb-2 overflow-x-hidden scroll-smooth px-8"
        >
          {Object.entries(config).map(([key, mod]) => (
            <button
              key={key}
              onClick={() => setActiveModule(key)}
              className={`px-5 py-2 rounded-t-xl whitespace-nowrap transition ${
                activeModule === key
                  ? "bg-teal-600 text-white shadow-lg shadow-teal-500/30"
                  : "text-gray-300 hover:text-teal-300"
              }`}
            >
              {mod.label}
            </button>
          ))}
        </div>

        {/* Right Arrow */}
        {canScrollRight && (
          <button
            onClick={() => scrollTabs("right")}
            className="absolute right-0 top-0 h-full z-10 px-2 bg-gradient-to-l from-gray-900 to-transparent hover:from-gray-800"
          >
            <ChevronRight className="w-5 h-5 text-teal-400" />
          </button>
        )}
      </div>

      {/* ACTION HEADER */}
      <div className="grid grid-cols-7 text-gray-400 font-semibold text-xs mt-3 px-4">
        <div></div>
        {ACTIONS.map((a) => (
          <div key={a} className="text-center">{LETTERS[a]}</div>
        ))}
      </div>
    </div>

    {/* PERMISSIONS TABLE */}
    <div ref={scrollRef} className="flex-1 overflow-y-auto pr-2 space-y-2 pt-3">

        {Object.entries(currentEntities).map(([entityKey, entity]) => (
          <div
            key={entityKey}
            ref={(el) => (rowRefs.current[entityKey] = el)}
            className="bg-gray-900/40 border border-white/10 rounded-xl p-4"
          >
            <div className="grid grid-cols-7 items-center">
              <div className="text-teal-300 font-semibold">{entity.label}</div>

              {ACTIONS.map((action) => {
                const permKey = `${activeModule}.${entityKey}:${action}`;
                const supported = entity.actions.includes(action);
                const isOn = selected.has(permKey);

                if (!supported)
                  return <div key={action} className="text-center text-gray-600">-</div>;

                return (
                  <div key={action} className="flex justify-center">
                    <div
                      onClick={() => canEditPermissions && toggle(permKey)}
                      className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold transition ${
                        isOn
                          ? "bg-teal-400 text-black shadow-lg shadow-teal-500/40"
                          : "border border-teal-400/40 text-teal-300"
                      } ${
                        canEditPermissions
                          ? "cursor-pointer hover:scale-110 hover:bg-teal-600/20"
                          : "opacity-40 cursor-not-allowed"
                      }`}
                    >
                      {LETTERS[action]}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* SUBENTITIES */}
            {Object.entries(entity.subentities).map(([subKey, sub]) => (
              <div
                key={subKey}
                ref={(el) => (rowRefs.current[`${entityKey}.${subKey}`] = el)}
                className="grid grid-cols-7 items-center pl-6 mt-3 border-l border-white/10"
              >
                <div className="text-teal-200">{sub.label}</div>

                {ACTIONS.map((action) => {
                  const permKey = `${activeModule}.${entityKey}.${subKey}:${action}`;
                  const supported = sub.actions.includes(action);
                  const isOn = selected.has(permKey);

                  if (!supported)
                    return <div key={action} className="text-center text-gray-600">-</div>;

                  return (
                    <div key={action} className="flex justify-center">
                      <div
                        onClick={() => canEditPermissions && toggle(permKey)}
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold transition ${
                          isOn
                            ? "bg-teal-400 text-black shadow-lg shadow-teal-500/40"
                            : "border border-teal-400/40 text-teal-300"
                        } ${
                          canEditPermissions
                            ? "cursor-pointer hover:scale-110 hover:bg-teal-600/20"
                            : "opacity-40 cursor-not-allowed"
                        }`}
                      >
                        {LETTERS[action]}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        ))}

      </div>

      {/* SAVE BAR */}
      {canEditPermissions && dirty && (
        <div className="flex justify-end gap-3 pt-6 mt-6 border-t border-white/10">
          <button
            type="button"
            onClick={() => setDirty(false)}
            className="px-5 py-2 rounded-lg border border-white/20 text-gray-300 hover:bg-gray-800 transition"
          >
            Cancel
          </button>
          <PrimaryButton
            label={saving ? "Saving…" : "Save Changes"}
            onClick={save}
            disabled={saving}
          />
        </div>
      )}
    </div>
  );
}
