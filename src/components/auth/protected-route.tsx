"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Permission, RoleName } from "@/lib/permissions";

interface ProtectedRouteProps {
  children: ReactNode;
  requiredPermissions?: Permission[];
  requiredRoles?: RoleName[];
  fallback?: ReactNode;
}

/**
 * Component that protects routes based on authentication, permissions, and roles
 * @param children - Content to render if user has access
 * @param requiredPermissions - Permissions required to access this route
 * @param requiredRoles - Roles required to access this route
 * @param fallback - Content to show while checking auth (default: loading message)
 */
export function ProtectedRoute({
  children,
  requiredPermissions = [],
  requiredRoles = [],
  fallback = <div>Loading...</div>,
}: ProtectedRouteProps) {
  const { user, isAuthenticated, isLoading, hasPermission, isRole } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return; // Wait for auth state to load

    if (!isAuthenticated || !user) {
      router.push("/");
      return;
    }

    // Check role requirements
    if (
      requiredRoles.length > 0 &&
      !requiredRoles.some((role) => isRole(role))
    ) {
      router.push("/unauthorized");
      return;
    }

    // Check permission requirements
    if (
      requiredPermissions.length > 0 &&
      !requiredPermissions.some((permission) => hasPermission(permission))
    ) {
      router.push("/unauthorized");
      return;
    }
  }, [
    isAuthenticated,
    user,
    isLoading,
    router,
    requiredPermissions,
    requiredRoles,
    hasPermission,
    isRole,
  ]);

  if (isLoading) return <>{fallback}</>;

  if (!isAuthenticated || !user) return <>{fallback}</>;

  // Additional permission/role checks
  if (requiredRoles.length > 0 && !requiredRoles.some((role) => isRole(role))) {
    return <>{fallback}</>;
  }

  if (
    requiredPermissions.length > 0 &&
    !requiredPermissions.some((permission) => hasPermission(permission))
  ) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
