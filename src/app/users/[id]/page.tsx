import { ProtectedRoute } from "@/components/auth/protected-route";
import { UserProfilePageClient } from "@/components/users/user-profile-page-client";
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

interface UserProfilePageProps {
  params: {
    id: string;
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
        cache: "no-store", // Always fetch fresh data for auth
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

async function getUserProfile(userId: number, currentUser: User) {
  // Check if current user can access this profile
  const canAccess = () => {
    // Administrators can access all profiles
    if (currentUser.role?.name === ROLES.ADMINISTRATOR) return true;
    // Customer role can access all profiles
    if (currentUser.role?.name === ROLES.CUSTOMER) return true;
    // User role can only access their own profile
    if (currentUser.role?.name === ROLES.USER) return currentUser.id === userId;
    return false;
  };

  if (!canAccess()) {
    redirect("/unauthorized");
  }

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    const response = await fetch(
      `${
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api"
      }/users/${userId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        next: { revalidate: 300 }, // ISR: 5-minute cache
      }
    );

    if (!response.ok) {
      redirect("/unauthorized");
    }

    const user = await response.json();
    return user;
  } catch {
    redirect("/unauthorized");
  }
}

export default async function UserProfilePage({
  params,
}: UserProfilePageProps) {
  const userId = parseInt(params.id);
  const currentUser = await getCurrentUser();
  const user = await getUserProfile(userId, currentUser);

  return (
    <ProtectedRoute>
      <UserProfilePageClient user={user} currentUser={currentUser} />
    </ProtectedRoute>
  );
}
