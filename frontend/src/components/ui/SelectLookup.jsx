// src/components/ui/SelectLookup.jsx
import { useState, useRef, useEffect } from "react";
import { Search, X, ChevronDown, Check } from "lucide-react";

/**
 * SelectLookup - A searchable select/multi-select dropdown component
 *
 * @param {string} label - Field label
 * @param {Array} options - Array of options: [{ id, name, description? }]
 * @param {Array|string} value - Selected ID(s): string for single, array for multi
 * @param {Function} onChange - Callback: (newValue) => void
 * @param {boolean} multiple - Enable multi-select mode (default: false)
 * @param {string} placeholder - Placeholder text
 * @param {string} searchPlaceholder - Search input placeholder
 * @param {string} emptyText - Text when no options available
 * @param {boolean} disabled - Disable the component
 * @param {boolean} required - Show required indicator
 * @param {boolean} clearable - Allow clearing selection (single mode)
 */
export default function SelectLookup({
  label,
  options = [],
  value,
  onChange,
  multiple = false,
  placeholder = "Select...",
  searchPlaceholder = "Search...",
  emptyText = "No options available",
  disabled = false,
  required = false,
  clearable = true,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef(null);

  // Normalize value to array for internal handling
  const selectedIds = multiple
    ? (value || [])
    : (value ? [value] : []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setSearch("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close on Escape
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        setSearch("");
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      return () => document.removeEventListener("keydown", handleEsc);
    }
  }, [isOpen]);

  // Filter options based on search
  const filteredOptions = options.filter((opt) =>
    opt.name.toLowerCase().includes(search.toLowerCase())
  );

  // Get selected items for display
  const selectedItems = options.filter((opt) => selectedIds.includes(opt.id));

  const handleSelect = (id) => {
    if (multiple) {
      // Multi-select: toggle selection
      const newSelected = selectedIds.includes(id)
        ? selectedIds.filter((s) => s !== id)
        : [...selectedIds, id];
      onChange(newSelected);
    } else {
      // Single-select: replace selection and close
      onChange(id);
      setIsOpen(false);
      setSearch("");
    }
  };

  const handleRemove = (id, e) => {
    e.stopPropagation();
    if (multiple) {
      onChange(selectedIds.filter((s) => s !== id));
    } else {
      onChange(null);
    }
  };

  const handleClearAll = (e) => {
    e.stopPropagation();
    onChange(multiple ? [] : null);
  };

  return (
    <div className="w-full" ref={containerRef}>
      {label && (
        <label className="block text-sm font-medium text-gray-300 mb-2">
          {label}
          {required && <span className="text-rose-400 ml-1">*</span>}
        </label>
      )}

      {/* Selected Tags + Trigger */}
      <div
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`
          min-h-[42px] px-3 py-2 rounded-lg
          bg-gray-800 border border-white/10
          flex flex-wrap items-center gap-2
          cursor-pointer transition
          ${disabled ? "opacity-50 cursor-not-allowed" : "hover:border-white/20"}
          ${isOpen ? "border-teal-400" : ""}
        `}
      >
        {/* Display selected items */}
        {selectedItems.length > 0 ? (
          multiple ? (
            // Multi-select: show tags
            <>
              {selectedItems.map((item) => (
                <span
                  key={item.id}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-teal-500/20 text-teal-300 text-sm border border-teal-500/30"
                >
                  {item.name}
                  {!disabled && (
                    <button
                      type="button"
                      onClick={(e) => handleRemove(item.id, e)}
                      className="hover:text-white transition"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </span>
              ))}

              {/* Clear All */}
              {!disabled && selectedItems.length > 1 && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="text-gray-500 hover:text-gray-300 text-xs ml-auto"
                >
                  Clear all
                </button>
              )}
            </>
          ) : (
            // Single-select: show text
            <div className="flex items-center justify-between w-full">
              <span className="text-white">{selectedItems[0].name}</span>
              {clearable && !disabled && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="text-gray-500 hover:text-gray-300 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          )
        ) : (
          <span className="text-gray-500">{placeholder}</span>
        )}

        {/* Dropdown Icon */}
        <ChevronDown
          className={`w-4 h-4 text-gray-400 ${
            multiple || selectedItems.length === 0 ? "ml-auto" : ""
          } transition-transform flex-shrink-0 ${isOpen ? "rotate-180" : ""}`}
        />
      </div>

      {/* Dropdown */}
      {isOpen && !disabled && (
        <div className="relative z-50">
          <div className="absolute w-full mt-1 bg-gray-800 border border-white/10 rounded-lg shadow-xl overflow-hidden">
            {/* Search Input */}
            <div className="p-2 border-b border-white/10">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={searchPlaceholder}
                  autoFocus
                  className="w-full pl-9 pr-3 py-2 bg-gray-900 border border-white/10 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:border-teal-400"
                />
              </div>
            </div>

            {/* Options List */}
            <div className="max-h-60 overflow-y-auto">
              {filteredOptions.length === 0 ? (
                <div className="p-4 text-center text-gray-500 text-sm">
                  {options.length === 0 ? emptyText : "No matches found"}
                </div>
              ) : (
                filteredOptions.map((opt) => {
                  const isSelected = selectedIds.includes(opt.id);
                  return (
                    <div
                      key={opt.id}
                      onClick={() => handleSelect(opt.id)}
                      className={`
                        flex items-center gap-3 px-3 py-2 cursor-pointer transition
                        ${isSelected ? "bg-teal-500/10" : "hover:bg-white/5"}
                      `}
                    >
                      {/* Checkbox/Radio indicator */}
                      {multiple ? (
                        <div
                          className={`
                            w-5 h-5 rounded border flex items-center justify-center flex-shrink-0
                            ${
                              isSelected
                                ? "bg-teal-500 border-teal-500"
                                : "border-gray-600 bg-gray-900"
                            }
                          `}
                        >
                          {isSelected && <Check className="w-3 h-3 text-white" />}
                        </div>
                      ) : (
                        <div
                          className={`
                            w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0
                            ${
                              isSelected
                                ? "border-teal-500"
                                : "border-gray-600"
                            }
                          `}
                        >
                          {isSelected && (
                            <div className="w-3 h-3 rounded-full bg-teal-500" />
                          )}
                        </div>
                      )}

                      {/* Option content */}
                      <div className="flex-1 min-w-0">
                        <div className="text-white text-sm font-medium truncate">
                          {opt.name}
                        </div>
                        {opt.description && (
                          <div className="text-gray-500 text-xs truncate">
                            {opt.description}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer with selection count (multi-select only) */}
            {multiple && options.length > 0 && (
              <div className="px-3 py-2 border-t border-white/10 text-xs text-gray-500">
                {selectedIds.length} of {options.length} selected
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
