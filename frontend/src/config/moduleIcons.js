// src/config/moduleIcons.js
// The Hub Campus - Module Icons

import {
  Cog,
  GraduationCap,
  BookOpen,
  Users,
  Calendar,
  ClipboardList,
  BarChart,
  Settings,
} from "lucide-react";

/**
 * Icons for top-level modules
 * Add more as you build new modules
 */
export const moduleIcons = {
  // Core System
  system: Cog,

  // Add academic modules here as you develop them:
  // academic: GraduationCap,
  // courses: BookOpen,
  // students: Users,
  // faculty: Users,
  // timetable: Calendar,
  // attendance: ClipboardList,
  // reports: BarChart,

  // Fallback
  default: Cog,
};
