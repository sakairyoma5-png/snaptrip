import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./ThemeToggle";
import { Sparkles, Bell, Store } from "lucide-react";

interface HeaderProps {
  showNotifications?: boolean;
}

export function Header({ showNotifications = true }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b">
      <div className="flex items-center justify-between h-14 px-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg">Snaptrip</span>
        </div>

        <div className="flex items-center gap-1">
          <Link href="/owner/login">
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs" data-testid="button-owner-portal">
              <Store className="h-4 w-4" />
              <span className="hidden sm:inline">店舗オーナー</span>
            </Button>
          </Link>
          {showNotifications && (
            <Button variant="ghost" size="icon" data-testid="button-notifications">
              <Bell className="h-5 w-5" />
            </Button>
          )}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
