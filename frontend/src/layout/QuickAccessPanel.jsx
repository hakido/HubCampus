// src/components/layout/QuickAccessPanel.jsx

import React from "react";
import { useNavigation } from "../context/NavigationContext";
import { Megaphone, Mail, Calendar, User } from "lucide-react";

export default function QuickAccessPanel() {
  const { quickPanelMode, openQuickItem } = useNavigation();
  const expanded = quickPanelMode === "expanded";

  const quickItems = [
    { key: "announcements", label: "Announcements", icon: Megaphone },
    { key: "messages", label: "My Messages", icon: Mail },
    { key: "calendar", label: "My Calendar", icon: Calendar },
    { key: "profile", label: "My Profile", icon: User },
  ];

  return (
    <div
      className="
        hidden sm:flex
        flex-col gap-3
        pl-2
        mt-[92px]
      "
    >
      {quickItems.map((item) => (
        <QuickItem
          key={item.key}
          label={item.label}
          icon={item.icon}
          expanded={expanded}
          onClick={() => openQuickItem(item.key)}
        />
      ))}
    </div>
  );
}

function QuickItem({ label, icon: Icon, expanded, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`
        flex flex-col items-center justify-center
        cursor-pointer select-none
        rounded-2xl
        bg-white/5 hover:bg-white/10
        border border-white/10 backdrop-blur-xl
        transition-all
        text-center

        ${expanded ? "w-36 h-24 px-3 py-3" : "w-12 h-12 p-2"}
      `}
    >
      {/* ICON */}
      <Icon
        size={expanded ? 26 : 20}
        className="text-teal-300 mb-1"
      />

      {/* LABEL */}
      {expanded && (
        <span className="text-white text-[11px] font-medium leading-tight">
          {label}
        </span>
      )}
    </div>
  );
}
