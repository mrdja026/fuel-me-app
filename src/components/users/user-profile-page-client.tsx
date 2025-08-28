"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { PermissionGate } from "@/components/auth/permission-gate";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PERMISSIONS, ROLES } from "@/lib/permissions";
import {
  Edit,
  Save,
  X,
  Crown,
  Users as UsersIcon,
  User as UserIcon,
  Calendar,
  Mail,
  Shield,
} from "lucide-react";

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

interface UserProfilePageClientProps {
  user: User;
  currentUser: User;
}

export function UserProfilePageClient({
  user: initialUser,
  currentUser,
}: UserProfilePageClientProps) {
  const [user, setUser] = useState<User>(initialUser);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    email: initialUser.email,
    roleId: initialUser.role?.id || 3,
  });
  const { isRole } = useAuth();

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = () => {
    console.log("Saving user:", editForm);
    // In real app, this would call the API
    setUser({
      ...user,
      email: editForm.email,
      role: {
        ...user.role!,
        id: editForm.roleId,
        name:
          editForm.roleId === 1
            ? "administrator"
            : editForm.roleId === 2
            ? "customer"
            : "user",
      },
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditForm({
      email: user.email,
      roleId: user.role?.id || 3,
    });
    setIsEditing(false);
  };

  const getRoleIcon = (roleName: string) => {
    switch (roleName) {
      case "administrator":
        return <Crown className="h-5 w-5 text-yellow-500" />;
      case "customer":
        return <UsersIcon className="h-5 w-5 text-blue-500" />;
      case "user":
        return <UserIcon className="h-5 w-5 text-gray-500" />;
      default:
        return <UserIcon className="h-5 w-5 text-gray-500" />;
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

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold">User Profile</h1>
            <p className="text-muted-foreground">
              {currentUser?.id === user.id
                ? "Your profile information"
                : `Profile for ${user.email}`}
            </p>
          </div>

          <PermissionGate
            permissions={[
              PERMISSIONS.USERS_UPDATE,
              PERMISSIONS.USERS_UPDATE_OWN,
            ]}
          >
            {!isEditing ? (
              <Button onClick={handleEdit} className="gap-2">
                <Edit className="h-4 w-4" />
                Edit Profile
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button onClick={handleSave} size="sm" className="gap-2">
                  <Save className="h-4 w-4" />
                  Save
                </Button>
                <Button
                  onClick={handleCancel}
                  variant="outline"
                  size="sm"
                  className="gap-2"
                >
                  <X className="h-4 w-4" />
                  Cancel
                </Button>
              </div>
            )}
          </PermissionGate>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              {getRoleIcon(user.role?.name || "user")}
              <div>
                <CardTitle className="flex items-center gap-2">
                  {user.email}
                  {currentUser?.id === user.id && (
                    <span className="text-sm font-normal text-muted-foreground">
                      (You)
                    </span>
                  )}
                </CardTitle>
                <CardDescription>User ID: #{user.id}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email Address
                </Label>
                {isEditing ? (
                  <Input
                    id="email"
                    type="email"
                    value={editForm.email}
                    onChange={(e) =>
                      setEditForm({ ...editForm, email: e.target.value })
                    }
                    className="mt-1"
                  />
                ) : (
                  <p className="mt-1 text-sm">{user.email}</p>
                )}
              </div>

              <div>
                <Label className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Registration Date
                </Label>
                <p className="mt-1 text-sm">
                  {new Date(user.dateRegistered).toLocaleDateString()}
                </p>
              </div>

              <div>
                <Label className="flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Role
                </Label>

                {isEditing && isRole(ROLES.ADMINISTRATOR) ? (
                  <select
                    value={editForm.roleId}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        roleId: parseInt(e.target.value),
                      })
                    }
                    className="mt-1 w-full p-2 border rounded-md"
                  >
                    <option value={1}>Administrator</option>
                    <option value={2}>Customer</option>
                    <option value={3}>User</option>
                  </select>
                ) : (
                  <div className="mt-1">
                    <span
                      className={`inline-flex items-center gap-2 px-3 py-1 rounded border ${getRoleBadgeColor(
                        user.role?.name || "user"
                      )}`}
                    >
                      {getRoleIcon(user.role?.name || "user")}
                      {user.role?.name || "user"}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <Label>Permissions Count</Label>
                <p className="mt-1 text-sm">
                  {user.role?.permissions.length || 0} permissions assigned
                </p>
              </div>
            </div>

            {/* Show permissions for administrators or own profile */}
            {(isRole(ROLES.ADMINISTRATOR) || currentUser?.id === user.id) && (
              <div>
                <Label className="text-base">Assigned Permissions</Label>
                <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2">
                  {user.role?.permissions.map((permission) => (
                    <div
                      key={permission}
                      className="flex items-center gap-2 p-2 bg-gray-50 rounded text-sm"
                    >
                      <Shield className="h-3 w-3 text-green-500" />
                      {permission}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentUser?.id === user.id && (
              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground">
                  This is your profile. You can edit your email address.
                  {!isRole(ROLES.ADMINISTRATOR) &&
                    " Contact an administrator to change your role."}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
