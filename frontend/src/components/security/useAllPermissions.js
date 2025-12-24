// src/components/security/useAllPermissions.js
import { useNavigation } from "../../context/NavigationContext";

/**
 * Returns true only if user has ALL permissions in the list.
 *
 * Example:
 *   useAllPermissions([
 *     "inventory.items:read",
 *     "inventory.items.attributes:read"
 *   ])
 */
export default function useAllPermissions(keys = []) {
  const { permissions } = useNavigation();

  if (!Array.isArray(keys) || keys.length === 0) return false;

  return keys.every((key) => permissions.includes(key));
}
