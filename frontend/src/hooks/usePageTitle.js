// src/hooks/usePageTitle.js
import { useEffect } from "react";

/**
 * Hook to set the page title and icon that WorkSpacePanel will display
 * @param {string} title - The title to display (e.g., "Edit Role", "Create Attachment")
 * @param {React.Component} [icon] - Optional icon component to display (e.g., Shield, FileText)
 */
export function usePageTitle(title, icon = null) {
  useEffect(() => {
    if (title) {
      // Dispatch custom event that WorkSpacePanel can listen to
      window.dispatchEvent(new CustomEvent("page-title-change", { detail: { title, icon } }));
    }

    // Cleanup: reset title when component unmounts
    return () => {
      window.dispatchEvent(new CustomEvent("page-title-change", { detail: { title: null, icon: null } }));
    };
  }, [title, icon]);
}
