"use client";

import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { LogOut, Home, Package, Users, Store } from "lucide-react";
import Link from "next/link";
import { PermissionGate } from "@/components/auth/permission-gate";
import { RoleGate } from "@/components/auth/role-gate";
import { PERMISSIONS, ROLES } from "@/lib/permissions";

export function Navigation() {
  const { isAuthenticated, logout, user } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-14 items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/" className="font-bold text-xl">
              Fuel.me
            </Link>

            {isAuthenticated && (
              <>
                <Link href="/home">
                  <Button variant="ghost" size="sm" className="gap-2">
                    <Home className="h-4 w-4" />
                    Home
                  </Button>
                </Link>

                <PermissionGate permissions={PERMISSIONS.ORDERS_READ}>
                  <Link href="/orders">
                    <Button variant="ghost" size="sm" className="gap-2">
                      <Package className="h-4 w-4" />
                      Orders
                    </Button>
                  </Link>
                </PermissionGate>

                <PermissionGate permissions={PERMISSIONS.USERS_READ}>
                  <Link href="/users">
                    <Button variant="ghost" size="sm" className="gap-2">
                      <Users className="h-4 w-4" />
                      Users
                    </Button>
                  </Link>
                </PermissionGate>

                <RoleGate roles={ROLES.ADMINISTRATOR}>
                  <Link href="/vendors">
                    <Button variant="ghost" size="sm" className="gap-2">
                      <Store className="h-4 w-4" />
                      Vendors
                    </Button>
                  </Link>
                </RoleGate>
              </>
            )}
          </div>

          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="flex items-center space-x-2">
                <span className="text-sm text-muted-foreground">
                  Welcome, {user?.email} ({user?.role?.name || "user"})
                </span>

                <Link href={`/users/${user?.id}`}>
                  <Button variant="ghost" size="sm">
                    My Profile
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="gap-2"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </nav>
  );
}
