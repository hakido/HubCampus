// src/context/NavigationContext.jsx
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
} from "react";
import { useNavigate, useLocation } from "react-router-dom";
import permissionService from "../services/permissionService";
import AxelService from "../services/axelService";

export const MODES = {
  HOME: "HOME",
  MODULE: "MODULE",
  WORKSPACE: "WORKSPACE",
};

const NavigationContext = createContext();
export const useNavigation = () => useContext(NavigationContext);

export function NavigationProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  /* ------------------------------------------------------------
   * STATE
   * ------------------------------------------------------------ */
  const [mode, setMode] = useState(MODES.HOME);
  const [currentModule, setCurrentModule] = useState(null);
  const [currentSubmodule, setCurrentSubmodule] = useState(null);
  const [currentPath, setCurrentPath] = useState(null);

  // Selected entity for edit forms (avoids showing ID in URL)
  const [selectedEntity, setSelectedEntity] = useState(null);

  const [permissions, setPermissions] = useState([]);
  const [navMap, setNavMap] = useState({});

  // AI Panel state
  const [aiPanelOpen, setAiPanelOpen] = useState(false);
  const [aiResponse, setAiResponse] = useState("");
  const [aiAction, setAiAction] = useState(null);

  console.log("🟦 [NAV] NavigationProvider Rendered");
  console.log("🧭 [NAV] Current State:", {
    mode,
    currentModule,
    currentSubmodule,
    currentPath,
    location: location.pathname,
  });

  /* ------------------------------------------------------------
   * PERMISSION HELPERS
   * ------------------------------------------------------------ */
  const hasPermission = (perm) =>
    perm && permissions.includes(perm);

  const hasModuleAccess = (moduleKey) =>
    permissions.includes(`${moduleKey}:read`);

  /* ------------------------------------------------------------
   * LOAD BACKEND NAVIGATION
   * ------------------------------------------------------------ */
  const loadNavigationFromBackend = async () => {
    try {
      console.log("🔵 [NAV] Requesting /permissions/navigation ...");
      const res = await permissionService.getNavigation();

      console.log("🟢 [NAV] Navigation loaded:", res.data);

      setNavMap(res.data || {});
    } catch (err) {
      console.error("❌ [NAV] Navigation load FAILED:", err);
    }
  };

  /* ------------------------------------------------------------
   * ACTION: Go Home
   * ------------------------------------------------------------ */
  const goHome = () => {
    console.log("🏠 [NAV] goHome() called");
    setMode(MODES.HOME);
    setCurrentModule(null);
    setCurrentSubmodule(null);
    setCurrentPath(null);
  };

  /* ------------------------------------------------------------
   * ACTION: Open Module
   * ------------------------------------------------------------ */
  const openModule = (moduleKey) => {
    console.log("📂 [NAV] openModule:", moduleKey);

    setCurrentModule(moduleKey);
    setCurrentSubmodule(null);
    setCurrentPath(null);
    setMode(MODES.MODULE);
  };

  /* ------------------------------------------------------------
   * ACTION: Open Submodule (from grid)
   * ------------------------------------------------------------ */
  const openSubmodule = (subKey, path) => {
    console.log("📁 [NAV] openSubmodule:", { subKey, path });

    setCurrentSubmodule(subKey);
    setCurrentPath(path);
    setMode(MODES.WORKSPACE);

    if (path) navigate(path);
  };

  /* ------------------------------------------------------------
   * ACTION: Explicit Workspace Open
   * ------------------------------------------------------------ */
  const openWorkspace = (path) => {
    console.log("🧩 [NAV] openWorkspace:", path);

    setMode(MODES.WORKSPACE);
    setCurrentPath(path);
    navigate(path);
  };

  /* ------------------------------------------------------------
   * ACTION: Open Edit Form (stores entity, navigates to /edit)
   * ------------------------------------------------------------ */
  const openEditForm = (entity, editPath) => {
    console.log("✏️ [NAV] openEditForm:", { entity, editPath });

    setSelectedEntity(entity);
    setMode(MODES.WORKSPACE);
    setCurrentPath(editPath);
    navigate(editPath);
  };

  /* ------------------------------------------------------------
   * ACTION: Clear Selected Entity
   * ------------------------------------------------------------ */
  const clearSelectedEntity = () => {
    setSelectedEntity(null);
  };

  /* ------------------------------------------------------------
   * AI PANEL ACTIONS
   * ------------------------------------------------------------ */
  const toggleAiPanel = () => {
    setAiPanelOpen((prev) => !prev);
  };

  const updateAI = (query) => {
    // Use AxelService to process the query
    const result = AxelService.ask(query, navMap, permissions);

    setAiResponse(result.text);
    setAiAction(result.action);

    // Always open panel to show response
    setAiPanelOpen(true);
  };

  /* ------------------------------------------------------------
   * SUBMODULE LIST (For SubModuleGrid + Dock)
   * ------------------------------------------------------------ */
  const submoduleList = useMemo(() => {
    console.log("🔍 [NAV] Building submoduleList…");
    console.log("🔍 [NAV] currentModule =", currentModule);

    if (!currentModule || !navMap[currentModule]) {
      console.log("⚠️ [NAV] No module loaded → empty submoduleList");
      return [];
    }

    const moduleData = navMap[currentModule];
    const list = [];

    console.log("📦 [NAV] Module data:", moduleData);

    Object.entries(moduleData.submodules || {}).forEach(
      ([subKey, info]) => {
        const p = info.permissions || {};

        const allowed =
          (p.read && hasPermission(p.read)) ||
          (p.create && hasPermission(p.create)) ||
          (p.update && hasPermission(p.update)) ||
          (p.delete && hasPermission(p.delete));

        console.log(`   - [NAV] Sub ${subKey}: allowed?`, allowed);

        if (allowed) {
          list.push({
            key: subKey,
            label: info.label,
            path: info.list_path,

            list_component: info.list_component,
            form_component: info.form_component,
            list_path: info.list_path,
            form_path: info.form_path,
            edit_path: info.edit_path,
            permissions: info.permissions,
          });
        }
      }
    );

    console.log("🟢 [NAV] Final submoduleList:", list);
    return list;
  }, [currentModule, navMap, permissions]);

  /* ------------------------------------------------------------
   * AUTO-DETECT FROM URL
   * ------------------------------------------------------------ */
  useEffect(() => {
    const path = location.pathname;
    console.log("🛰 [NAV] URL Changed:", path);

    if (!navMap || Object.keys(navMap).length === 0) {
      console.log("⏳ [NAV] navMap empty → skipping auto-detect");
      return;
    }

    if (!path.startsWith("/app/")) {
      console.log("⏭ [NAV] Path outside /app → ignoring");
      return;
    }

    const parts = path.replace("/app/", "").split("/");
    const moduleKey = parts[0] || null;
    const subKey = parts[1] || null;

    console.log("🧭 [NAV] Auto-detect →", { moduleKey, subKey });

    if (moduleKey && navMap[moduleKey]) {
      setCurrentModule(moduleKey);
      setMode(MODES.MODULE);

      if (subKey && navMap[moduleKey]?.submodules?.[subKey]) {
        setCurrentSubmodule(subKey);
        setCurrentPath(path);
        setMode(MODES.WORKSPACE);
        console.log("🟢 [NAV] Auto-switched to WORKSPACE");
      }
    }
  }, [location.pathname, navMap]);

  /* ------------------------------------------------------------
   * BREADCRUMBS
   * ------------------------------------------------------------ */
  const getModuleLabel = () =>
    currentModule ? navMap[currentModule]?.label || currentModule : "";

  const getSubmoduleLabel = () =>
    currentModule && currentSubmodule
      ? navMap[currentModule]?.submodules?.[currentSubmodule]?.label ||
        currentSubmodule
      : "";

  /* ------------------------------------------------------------
   * PROVIDER
   * ------------------------------------------------------------ */
  return (
    <NavigationContext.Provider
      value={{
        mode,
        currentModule,
        currentSubmodule,
        currentPath,

        // Selected entity for edit forms
        selectedEntity,
        setSelectedEntity,

        permissions,
        navMap,

        setPermissions,
        setNavMap,

        loadNavigationFromBackend,

        goHome,
        openModule,
        openSubmodule,
        openWorkspace,
        openEditForm,
        clearSelectedEntity,

        hasPermission,
        hasModuleAccess,

        submoduleList,
        getModuleLabel,
        getSubmoduleLabel,

        // AI Panel
        aiPanelOpen,
        aiResponse,
        aiAction,
        toggleAiPanel,
        updateAI,
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
}
