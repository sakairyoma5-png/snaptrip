import { useState, useEffect, createContext, useContext } from "react";
import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { HomePage } from "@/pages/HomePage";
import { DiscoverPage } from "@/pages/DiscoverPage";
import { ChatPage } from "@/pages/ChatPage";
import { ProfilePage } from "@/pages/ProfilePage";
import { LoginPage } from "@/pages/LoginPage";
import { MapPage } from "@/pages/MapPage";
import { OwnerLoginPage } from "@/pages/OwnerLoginPage";
import { OwnerRegisterPage } from "@/pages/OwnerRegisterPage";
import { OwnerSubscribePage } from "@/pages/OwnerSubscribePage";
import { OwnerDashboardPage } from "@/pages/OwnerDashboardPage";
import { AdminLoginPage } from "@/pages/AdminLoginPage";
import { AdminDashboardPage } from "@/pages/AdminDashboardPage";
import { FeatureDetailPage } from "@/pages/FeatureDetailPage";
import NotFound from "@/pages/not-found";

interface UserData {
  id: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
}

interface UserContextType {
  user: UserData | null;
  setUser: (user: UserData | null) => void;
  logout: () => void;
}

export const UserContext = createContext<UserContextType>({
  user: null,
  setUser: () => {},
  logout: () => {},
});

type NavItem = "home" | "discover" | "map" | "chat" | "profile";

export function useUser() {
  return useContext(UserContext);
}

function UserRouter() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/discover" component={DiscoverPage} />
      <Route path="/map" component={MapPage} />
      <Route path="/chat" component={ChatPage} />
      <Route path="/profile" component={ProfilePage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/feature/:id" component={FeatureDetailPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function OwnerRouter() {
  return (
    <Switch>
      <Route path="/owner/login" component={OwnerLoginPage} />
      <Route path="/owner/register" component={OwnerRegisterPage} />
      <Route path="/owner/subscribe" component={OwnerSubscribePage} />
      <Route path="/owner/dashboard" component={OwnerDashboardPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AdminRouter() {
  return (
    <Switch>
      <Route path="/admin/login" component={AdminLoginPage} />
      <Route path="/admin/dashboard" component={AdminDashboardPage} />
      <Route path="/admin" component={AdminLoginPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppLayout() {
  const [location, setLocation] = useLocation();
  const [activeNav, setActiveNav] = useState<NavItem>("home");

  const isOwnerRoute = location.startsWith("/owner");
  const isAdminRoute = location.startsWith("/admin");

  useEffect(() => {
    const pathToNav: Record<string, NavItem> = {
      "/": "home",
      "/discover": "discover",
      "/map": "map",
      "/chat": "chat",
      "/profile": "profile",
    };
    setActiveNav(pathToNav[location] || "home");
  }, [location]);

  const handleNavigate = (item: NavItem) => {
    const navToPath: Record<NavItem, string> = {
      home: "/",
      discover: "/discover",
      map: "/map",
      chat: "/chat",
      profile: "/profile",
    };
    setLocation(navToPath[item]);
    setActiveNav(item);
  };

  if (isAdminRoute) {
    return <AdminRouter />;
  }

  if (isOwnerRoute) {
    return <OwnerRouter />;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <UserRouter />
      </main>
      <BottomNav active={activeNav} onNavigate={handleNavigate} />
    </div>
  );
}

function App() {
  const [user, setUser] = useState<UserData | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("snaptrip-theme");
    if (stored === "dark") {
      document.documentElement.classList.add("dark");
    } else if (!stored && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      document.documentElement.classList.add("dark");
    }
  }, []);

  useEffect(() => {
    const userData = localStorage.getItem("userData");
    const token = localStorage.getItem("userToken");
    if (userData && token) {
      try {
        setUser(JSON.parse(userData));
      } catch {
        localStorage.removeItem("userData");
        localStorage.removeItem("userToken");
      }
    }
  }, []);

  const logout = () => {
    localStorage.removeItem("userToken");
    localStorage.removeItem("userData");
    setUser(null);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <UserContext.Provider value={{ user, setUser, logout }}>
          <Toaster />
          <AppLayout />
        </UserContext.Provider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
