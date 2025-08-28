import { ProtectedRoute } from "@/components/auth/protected-route";
import { UsersPageClient } from "@/components/users/users-page-client";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ROLES } from "@/lib/permissions";

// ISR: Revalidate every 5 minutes as per frontend rules
export const revalidate = 300;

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

async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  if (!token) {
    redirect("/");
  }

  try {
    const response = await fetch(
      `${
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api"
      }/auth/me`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      redirect("/");
    }

    const currentUser = await response.json();
    return currentUser;
  } catch {
    redirect("/");
  }
}

async function getUsers(currentUser: User) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api"}/users`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        next: { revalidate: 300 }, // ISR: 5-minute cache
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch users");
    }

    const users = await response.json();
    return users;
  } catch (error) {
    console.error("Error fetching users:", error);
    return [];
  }
}

export default async function UsersPage() {
  const currentUser = await getCurrentUser();
  const users = await getUsers(currentUser);

  return (
    <ProtectedRoute>
      <UsersPageClient users={users} currentUser={currentUser} />
    </ProtectedRoute>
  );
}
