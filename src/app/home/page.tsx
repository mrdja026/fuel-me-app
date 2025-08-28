import { ProtectedRoute } from "@/components/auth/protected-route";
import { HomePageClient } from "@/components/home/home-page-client";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// ISR: Revalidate every 5 minutes as per frontend rules
export const revalidate = 300;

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

export default async function HomePage() {
  const user = await getCurrentUser();

  return (
    <ProtectedRoute>
      <HomePageClient user={user} />
    </ProtectedRoute>
  );
}
