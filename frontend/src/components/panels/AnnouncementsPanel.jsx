// src/components/panels/AnnouncementsPanel.jsx
import React from "react";

export default function AnnouncementsPanel() {
  const mockAnnouncements = [
    {
      id: 1,
      title: "System Update Scheduled",
      desc: "The Hub will undergo maintenance this Friday from 8–10 PM.",
    },
    {
      id: 2,
      title: "New Purchasing Workflow",
      desc: "A simplified PO approval process is now available.",
    },
    {
      id: 3,
      title: "Inventory Audit Reminder",
      desc: "Quarterly inventory audit is scheduled next week.",
    },
  ];

  return (
    <div
      className="
        w-full 
        bg-white/5 backdrop-blur-xl 
        border border-white/10 
        rounded-2xl 
        p-6
      "
    >
      {/* TITLE - Teal */}
      <h2 className="text-teal-300 text-xl font-semibold mb-4">
        Announcements
      </h2>

      <div className="flex flex-col gap-4">
        {mockAnnouncements.map((a) => (
          <div
            key={a.id}
            className="
              p-4 rounded-xl 
              bg-white/5 
              border border-white/10
              hover:bg-white/10 transition cursor-pointer
            "
          >
            {/* MAIN HEADING - White */}
            <div className="text-white font-medium text-lg">{a.title}</div>

            {/* DESCRIPTION - Soft white */}
            <div className="text-white/70 text-sm mt-1">{a.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
