import { ProtectedRoute } from "@/components/auth/protected-route";
import { VendorsPageClient } from "@/components/vendors/vendors-page-client";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// ISR: Revalidate every 5 minutes as per frontend rules
export const revalidate = 300;

interface Vendor {
  id: number;
  name: string;
  email: string;
  description?: string;
  address?: string;
  phone?: string;
  status: string;
  createdAt: string;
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

async function getVendors() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    const response = await fetch(
      `${
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api"
      }/vendors`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        next: { revalidate: 300 }, // ISR: 5-minute cache
      }
    );

    if (!response.ok) {
      // Handle permission-related errors gracefully
      if (response.status === 403) {
        console.warn("User does not have permission to access vendors");
        return [];
      }
      throw new Error(`Failed to fetch vendors: ${response.status}`);
    }

    const vendors = await response.json();
    return vendors;
  } catch (error) {
    console.error("Error fetching vendors:", error);
    return [];
  }
}

export default async function VendorsPage() {
  const currentUser = await getCurrentUser();

  // Check if user has permission to access vendors (administrators only)
  if (!currentUser?.role?.name || currentUser.role.name !== "administrator") {
    redirect("/unauthorized");
  }

  const vendors = await getVendors();

  return (
    <ProtectedRoute>
      <VendorsPageClient vendors={vendors} currentUser={currentUser} />
    </ProtectedRoute>
  );
}
