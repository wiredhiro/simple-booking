"use client";

import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

export function LogoutButton() {
  const handleLogout = async () => {
    await signOut({ callbackUrl: "/" });
  };

  return (
    <Button
      type="button"
      variant="ghost"
      className="w-full mt-3 justify-start text-muted-foreground"
      onClick={handleLogout}
    >
      <LogOut className="h-4 w-4 mr-2" />
      ログアウト
    </Button>
  );
}
