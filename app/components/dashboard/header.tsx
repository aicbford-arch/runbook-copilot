"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LogIn, LogOut } from "lucide-react";

export function DashboardHeader() {
  const { data: session } = useSession();

  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-card px-6">
      <div className="flex items-center gap-4">
        <h2 className="text-sm font-medium text-muted-foreground">
          Welcome back
          {session?.user?.name ? `, ${session.user.name}` : ""}
        </h2>
      </div>
      <div className="flex items-center gap-3">
        {session?.user?.teamId && (
          <Badge variant="outline" className="text-xs">
            Team: {session.user.teamId}
          </Badge>
        )}
        
        {session ? (
          <>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-xs font-semibold text-primary">
                {session?.user?.name?.charAt(0)?.toUpperCase() ?? "?"}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => signOut({ callbackUrl: '/' })}
                className="flex items-center gap-1"
              >
                <LogOut className="h-3 w-3" />
                Sign Out
              </Button>
            </div>
          </>
        ) : (
          <Button
            size="sm"
            onClick={() => signIn('auth0')}
            className="flex items-center gap-1"
          >
            <LogIn className="h-3 w-3" />
            Sign In
          </Button>
        )}
      </div>
    </header>
  );
}
