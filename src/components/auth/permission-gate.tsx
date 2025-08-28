"use client";

import { ReactNode } from "react";
import { useAuth } from "@/contexts/auth-context";
import { Permission } from "@/lib/permissions";

interface PermissionGateProps {
  permissions: Permission | Permission[];
  children: ReactNode;
  fallback?: ReactNode;
  requireAll?: boolean;
}

/**
 * Component that conditionally renders children based on user permissions
 * @param permissions - Single permission or array of permissions required
 * @param children - Content to render if user has required permissions
 * @param fallback - Content to render if user doesn't have permissions (default: null)
 * @param requireAll - If true, user must have ALL permissions. If false, user needs ANY permission (default: false)
 */
export function PermissionGate({
  permissions,
  children,
  fallback = null,
  requireAll = false,
}: PermissionGateProps) {
  const { hasPermission } = useAuth();

  const permissionList = Array.isArray(permissions)
    ? permissions
    : [permissions];

  const hasAccess = requireAll
    ? permissionList.every((permission) => hasPermission(permission))
    : permissionList.some((permission) => hasPermission(permission));

  return hasAccess ? <>{children}</> : <>{fallback}</>;
}
