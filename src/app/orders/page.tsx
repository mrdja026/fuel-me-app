import { ProtectedRoute } from "@/components/auth/protected-route";
import { OrdersPageClient } from "@/components/orders/orders-page-client";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// ISR: Revalidate every 5 minutes as per frontend rules
export const revalidate = 300;

interface Order {
  id: number;
  title: string;
  description: string;
  amount: number;
  status: string;
  createdAt: string;
  user?: {
    id: number;
    email: string;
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

async function getOrders() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    const response = await fetch(
      `${
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api"
      }/orders`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        next: { revalidate: 300 }, // ISR: 5-minute cache
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch orders");
    }

    const orders = await response.json();
    return orders;
  } catch (error) {
    console.error("Error fetching orders:", error);
    return [];
  }
}

export default async function OrdersPage() {
  const currentUser = await getCurrentUser();
  const orders = await getOrders();

  return (
    <ProtectedRoute>
      <OrdersPageClient orders={orders} currentUser={currentUser} />
    </ProtectedRoute>
  );
}
