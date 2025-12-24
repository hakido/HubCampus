import { useNavigation } from "../../context/NavigationContext";

export default function usePermission(key) {
  const { permissions } = useNavigation();

  if (!key) return false;

  // wildcard: full admin support
  if (permissions.includes("*")) return true;

  // exact match
  if (permissions.includes(key)) return true;

  // prefix match → e.g. "system.permissions:*"
  const prefix = key.split(":")[0];
  if (permissions.includes(prefix + ":*")) return true;

  return false;
}
