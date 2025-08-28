"use client";

import { ReactNode } from "react";
import { useAuth } from "@/contexts/auth-context";
import { RoleName } from "@/lib/permissions";

interface RoleGateProps {
  roles: RoleName | RoleName[];
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * Component that conditionally renders children based on user roles
 * @param roles - Single role or array of roles required
 * @param children - Content to render if user has required role
 * @param fallback - Content to render if user doesn't have role (default: null)
 */
export function RoleGate({ roles, children, fallback = null }: RoleGateProps) {
  const { isRole } = useAuth();

  const roleList = Array.isArray(roles) ? roles : [roles];
  const hasRole = roleList.some((role) => isRole(role));

  return hasRole ? <>{children}</> : <>{fallback}</>;
}
