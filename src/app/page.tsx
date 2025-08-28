"use client";

import { useRouter } from "next/navigation";
import { RedirectIfAuthenticated } from "@/components/auth/redirect-if-authenticated";
import { AuthTabs } from "@/components/auth/auth-tabs";

export default function AuthPage() {
  const router = useRouter();

  const handleAuthSuccess = () => {
    router.push("/home");
  };

  return (
    <RedirectIfAuthenticated>
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <div className="w-full max-w-md">
          <AuthTabs onSuccess={handleAuthSuccess} />
        </div>
      </div>
    </RedirectIfAuthenticated>
  );
}
