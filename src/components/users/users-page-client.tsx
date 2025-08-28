"use client";

import { useState } from "react";
import { PermissionGate } from "@/components/auth/permission-gate";
import { RoleGate } from "@/components/auth/role-gate";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PERMISSIONS, ROLES } from "@/lib/permissions";
import {
  Plus,
  Edit,
  Trash2,
  Crown,
  Users as UsersIcon,
  User as UserIcon,
} from "lucide-react";
import Link from "next/link";

interface User {
  id: number;
  email: string;
  dateRegistered: string;
  role?: {
    id: number;
    name: string;
    permissions: string[];
  };
}

interface UsersPageClientProps {
  users: User[];
  currentUser: User;
}

export function UsersPageClient({
  users: initialUsers,
  currentUser,
}: UsersPageClientProps) {
  const [users, setUsers] = useState<User[]>(initialUsers);

  const handleDelete = (userId: number) => {
    console.log(`Deleting user ${userId}`);
    // In real app, this would call the API
    setUsers(users.filter((user) => user.id !== userId));
  };

  const getRoleIcon = (roleName: string) => {
    switch (roleName) {
      case "administrator":
        return <Crown className="h-4 w-4 text-yellow-500" />;
      case "customer":
        return <UsersIcon className="h-4 w-4 text-blue-500" />;
      case "user":
        return <UserIcon className="h-4 w-4 text-gray-500" />;
      default:
        return <UserIcon className="h-4 w-4 text-gray-500" />;
    }
  };

  const getRoleBadgeColor = (roleName: string) => {
    switch (roleName) {
      case "administrator":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "customer":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "user":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const isUser = currentUser.role?.name === ROLES.USER;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Users</h1>
          <p className="text-muted-foreground">
            {isUser ? "Your profile information" : "Manage system users"}
          </p>
        </div>

        <PermissionGate permissions={PERMISSIONS.USERS_CREATE}>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Create New User
          </Button>
        </PermissionGate>
      </div>

      <div className="grid gap-4">
        {users.map((user) => (
          <Card key={user.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  {getRoleIcon(user.role?.name || "user")}
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {user.email}
                      {user.id === currentUser?.id && (
                        <span className="text-sm font-normal text-muted-foreground">
                          (You)
                        </span>
                      )}
                    </CardTitle>
                    <CardDescription>
                      Registered:{" "}
                      {new Date(user.dateRegistered).toLocaleDateString()}
                    </CardDescription>
                  </div>
                </div>
                <div className="flex gap-2">
                  <PermissionGate
                    permissions={[
                      PERMISSIONS.USERS_UPDATE,
                      PERMISSIONS.USERS_UPDATE_OWN,
                    ]}
                  >
                    <Link href={`/users/${user.id}`}>
                      <Button variant="outline" size="sm" className="gap-2">
                        <Edit className="h-4 w-4" />
                        Edit
                      </Button>
                    </Link>
                  </PermissionGate>

                  <PermissionGate permissions={PERMISSIONS.USERS_DELETE}>
                    {user.id !== currentUser?.id && (
                      <Button
                        variant="destructive"
                        size="sm"
                        className="gap-2"
                        onClick={() => handleDelete(user.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </Button>
                    )}
                  </PermissionGate>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm font-medium">Role</p>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium border ${getRoleBadgeColor(
                      user.role?.name || "user"
                    )}`}
                  >
                    {getRoleIcon(user.role?.name || "user")}
                    {user.role?.name || "user"}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium">Permissions</p>
                  <p className="text-sm text-muted-foreground">
                    {user.role?.permissions.length || 0} permissions
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium">User ID</p>
                  <p className="text-sm font-mono">#{user.id}</p>
                </div>
              </div>

              {/* Show permissions for administrators */}
              <RoleGate roles={ROLES.ADMINISTRATOR}>
                <div className="mt-4">
                  <p className="text-sm font-medium mb-2">User Permissions:</p>
                  <div className="flex flex-wrap gap-1">
                    {user.role?.permissions.map((permission) => (
                      <span
                        key={permission}
                        className="inline-block px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                      >
                        {permission}
                      </span>
                    ))}
                  </div>
                </div>
              </RoleGate>
            </CardContent>
          </Card>
        ))}
      </div>

      {users.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">No users found</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
