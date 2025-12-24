// src/components/panels/WorkSpacePanel.jsx

import { useEffect, useState } from "react";
import { useNavigation } from "../../context/NavigationContext";
import { useLocation } from "react-router-dom";

// Move this outside the component to avoid recreation on every render
const moduleScreens = import.meta.glob("../../modules/**/*.jsx");

export default function WorkSpacePanel() {
  const {
    currentModule,
    currentSubmodule,
    submoduleList,
    hasPermission,
    openModule,
    openSubmodule,
  } = useNavigation();

  const location = useLocation();

  const [Component, setComponent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pageTitle, setPageTitle] = useState(null);
  const [pageIcon, setPageIcon] = useState(null);

  /* --------------------------------------------------------
   * Listen for page title changes from components
   * -------------------------------------------------------- */
  useEffect(() => {
    const handleTitleChange = (event) => {
      setPageTitle(event.detail.title);
      setPageIcon(event.detail.icon);
    };

    window.addEventListener("page-title-change", handleTitleChange);
    return () => window.removeEventListener("page-title-change", handleTitleChange);
  }, []);

  /* --------------------------------------------------------
   * 1. Locate Active Submodule
   * -------------------------------------------------------- */
  const active = currentModule && currentSubmodule
    ? submoduleList.find((s) => s.key === currentSubmodule)
    : null;

  /* --------------------------------------------------------
   * 2. Detect Mode (list vs form)
   * -------------------------------------------------------- */
  let mode = "list";
  let componentPath = null;

  if (active) {
    // Check form_path first (e.g., /app/system/roles/new)
    if (active.form_path && location.pathname.startsWith(active.form_path)) {
      mode = "form";
    }
    // Check edit_path (e.g., /app/system/users/edit)
    else if (
      active.edit_path &&
      location.pathname === active.edit_path
    ) {
      mode = "form";
    }

    componentPath =
      mode === "list" ? active.list_component : active.form_component;
  }

  /* --------------------------------------------------------
   * 3. Dynamic Import Loader (useEffect)
   * -------------------------------------------------------- */
  useEffect(() => {
    // Reset state
    setComponent(null);
    setLoading(true);

    if (!componentPath) {
      setLoading(false);
      return;
    }

    const fullPath = `../../modules/${componentPath}.jsx`;
    const loader = moduleScreens[fullPath];

    if (!loader) {
      console.warn("[WSP] Loader not found for:", fullPath);
      setLoading(false);
      return;
    }

    loader()
      .then((mod) => {
        if (typeof mod.default === 'function') {
          setComponent(() => mod.default);
        } else {
          console.error("[WSP] mod.default is not a function!");
        }
      })
      .catch((err) => {
        console.error("[WSP] Dynamic import FAILED:", err);
      })
      .finally(() => setLoading(false));
  }, [componentPath]);

  /* --------------------------------------------------------
   * 4. Render Logic
   * -------------------------------------------------------- */

  // Guard: No module/submodule selected
  if (!currentModule || !currentSubmodule) {
    return null;
  }

  // Guard: Submodule not found
  if (!active) {
    return (
      <div className="p-6 rounded-2xl bg-red-500/10 border border-red-700/30">
        <div className="text-red-300 text-lg">Unknown Submodule</div>
      </div>
    );
  }

  // Guard: RBAC check
  const readKey = active.permissions?.read;

  if (readKey && !hasPermission(readKey)) {
    return (
      <div className="w-full h-full overflow-auto bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 animate-fadeIn">
        <h2 className="text-red-300 text-xl font-semibold mb-4">Access Denied</h2>
        <div className="text-white/70 text-[15px] leading-relaxed">
          You do not have permission to view{" "}
          <span className="text-teal-300">{active.label}</span>.
        </div>
      </div>
    );
  }

  /* --------------------------------------------------------
   * 5. Main Render
   * -------------------------------------------------------- */
  return (
    <div className="w-full h-full overflow-y-auto animate-fadeIn">
      {/* Page title with breadcrumbs */}
      {active && (
        <div className={`flex items-center mb-4 ${pageTitle ? 'justify-between' : 'justify-end'}`}>
          {/* Page Title (set by component via usePageTitle hook) */}
          {pageTitle && (
            <div className="flex items-center gap-3">
              {pageIcon && <span className="text-teal-400">{pageIcon}</span>}
              <h1 className="text-lg font-semibold text-white">
                {pageTitle}
              </h1>
            </div>
          )}

          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-sm">
            <span
              onClick={() => openModule(currentModule)}
              className="px-3 py-1 rounded-lg bg-teal-400/20 text-teal-300 hover:bg-teal-400/30 cursor-pointer transition capitalize"
            >
              {currentModule}
            </span>
            <span className="text-white/40">›</span>
            <span
              onClick={() => openSubmodule(currentSubmodule, active.list_path)}
              className="px-3 py-1 rounded-lg bg-teal-400/10 text-teal-200 hover:bg-teal-400/20 cursor-pointer transition"
            >
              {active.label}
            </span>
          </div>
        </div>
      )}

      {loading && <div className="text-white/70 animate-pulse">Loading component...</div>}

      {!loading && Component && <Component />}

      {!loading && !Component && (
        <div className="text-red-400">
          Unable to load component: <b>{componentPath}</b>
        </div>
      )}
    </div>
  );
}
