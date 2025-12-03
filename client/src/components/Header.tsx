import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./ThemeToggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sparkles, Bell, Store, User, LogOut } from "lucide-react";
import { useUser } from "@/App";
import { useToast } from "@/hooks/use-toast";

interface UserData {
  id: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
}

interface HeaderProps {
  showNotifications?: boolean;
}

export function Header({ showNotifications = true }: HeaderProps) {
  const { logout } = useUser();
  const { toast } = useToast();
  const [location] = useLocation();
  const [renderKey, setRenderKey] = useState(0);
  const [user, setUser] = useState<UserData | null>(() => {
    const userData = localStorage.getItem("userData");
    const token = localStorage.getItem("userToken");
    if (userData && token) {
      try {
        return JSON.parse(userData);
      } catch {
        return null;
      }
    }
    return null;
  });

  useEffect(() => {
    const checkUser = () => {
      const userData = localStorage.getItem("userData");
      const token = localStorage.getItem("userToken");
      if (userData && token) {
        try {
          setUser(JSON.parse(userData));
        } catch {
          setUser(null);
        }
      } else {
        setUser(null);
      }
    };

    checkUser();

    const handleUserChange = () => {
      checkUser();
      setRenderKey(k => k + 1);
    };
    window.addEventListener("user-state-changed", handleUserChange);
    window.addEventListener("storage", handleUserChange);

    return () => {
      window.removeEventListener("user-state-changed", handleUserChange);
      window.removeEventListener("storage", handleUserChange);
    };
  }, []);

  useEffect(() => {
    const userData = localStorage.getItem("userData");
    const token = localStorage.getItem("userToken");
    if (userData && token) {
      try {
        setUser(JSON.parse(userData));
      } catch {
        setUser(null);
      }
    } else {
      setUser(null);
    }
  }, [location]);

  const handleLogout = () => {
    localStorage.removeItem("userToken");
    localStorage.removeItem("userData");
    logout();
    setUser(null);
    setRenderKey(k => k + 1);
    toast({
      title: "ログアウトしました",
      description: "またのご利用をお待ちしています",
    });
  };

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b">
      <div className="flex items-center justify-between h-14 px-4">
        <Link href="/">
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg">Snaptrip</span>
          </div>
        </Link>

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
          
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="button-user-menu">
                  <Avatar className="h-7 w-7">
                    <AvatarImage src={user.avatarUrl || undefined} />
                    <AvatarFallback className="text-xs">
                      {(user.displayName || user.username).charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <div className="px-2 py-1.5">
                  <p className="text-sm font-medium">{user.displayName || user.username}</p>
                  <p className="text-xs text-muted-foreground">@{user.username}</p>
                </div>
                <DropdownMenuSeparator />
                <Link href="/profile">
                  <DropdownMenuItem data-testid="menu-profile">
                    <User className="mr-2 h-4 w-4" />
                    プロフィール
                  </DropdownMenuItem>
                </Link>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} data-testid="menu-logout">
                  <LogOut className="mr-2 h-4 w-4" />
                  ログアウト
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link href="/login">
              <Button variant="ghost" size="sm" className="gap-1.5" data-testid="button-login">
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">ログイン</span>
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
