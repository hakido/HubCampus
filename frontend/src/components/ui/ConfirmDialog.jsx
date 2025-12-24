import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../../context/ThemeContext";

const ConfirmDialog = ({ open, title, message, onConfirm, onCancel }) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  // ESC key closes dialog
  useEffect(() => {
    const handleKey = (e) => e.key === "Escape" && onCancel?.();
    if (open) window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onCancel]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="
            fixed inset-0 z-50
            bg-black/60
            backdrop-blur-sm
            flex items-center justify-center
          "
          onClick={onCancel}
        >
          {/* Dialog box */}
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className={`
              w-full max-w-md p-6 rounded-2xl border shadow-xl
              transition-colors duration-300
              ${
                isDark
                  ? "bg-[#1a2433]/90 border-teal-700/40 shadow-teal-900/20 backdrop-blur-xl text-gray-100"
                  : "bg-white border-gray-300 shadow-gray-300/40 text-gray-800"
              }
            `}
          >
            {/* Title */}
            <h3 className="text-xl font-semibold mb-3">{title}</h3>

            {/* Message */}
            <p
              className={`
                text-sm mb-6
                ${isDark ? "text-gray-300" : "text-gray-600"}
              `}
            >
              {message}
            </p>

            {/* Actions */}
            <div className="flex justify-end gap-3">

              {/* Cancel */}
              <button
                onClick={onCancel}
                className={`
                  px-4 py-2 text-sm rounded-lg transition
                  ${
                    isDark
                      ? "text-gray-300 hover:text-white hover:bg-gray-700/50"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                  }
                `}
              >
                Cancel
              </button>

              {/* Confirm */}
              <button
                onClick={onConfirm}
                className="
                  px-4 py-2 text-sm rounded-lg
                  bg-red-600 hover:bg-red-700
                  text-white
                  shadow-md shadow-red-900/30
                  transition
                "
              >
                Confirm
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmDialog;
