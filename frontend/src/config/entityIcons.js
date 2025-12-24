// src/config/entityIcons.js
// The Hub Campus - Entity Icons

import {
  Users,
  ShieldCheck,
  ClipboardList,
  Building,
  FileText,
  Settings,
  Lock,
  Key,
} from "lucide-react";

/**
 * Entity icons for The Hub Campus
 * Add more as you build new modules
 */
export const entityIcons = {
  // Fallback
  default: FileText,

  // SYSTEM
  users: Users,
  roles: ShieldCheck,
  permissions: Lock,
  departments: Building,
  attachments: FileText,

  // Add academic entities here as you develop them:
  // programmes: GraduationCap,
  // courses: BookOpen,
  // students: Users,
  // faculty: Users,
  // timetable: Calendar,
  // attendance: ClipboardList,
};
