// src/components/security/useAnyPermission.js
import { useNavigation } from "../../context/NavigationContext";

/**
 * Returns true if user has ANY of the permissions in the list.
 *
 * Example:
 *   useAnyPermission(["hr.employees:create", "hr.employees:update"])
 */
export default function useAnyPermission(keys = []) {
  const { permissions } = useNavigation();

  if (!Array.isArray(keys) || keys.length === 0) return false;

  return keys.some((key) => permissions.includes(key));
}
