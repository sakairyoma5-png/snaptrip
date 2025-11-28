import { useState, useEffect } from "react";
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
import { OwnerLoginPage } from "@/pages/OwnerLoginPage";
import { OwnerRegisterPage } from "@/pages/OwnerRegisterPage";
import { OwnerSubscribePage } from "@/pages/OwnerSubscribePage";
import { OwnerDashboardPage } from "@/pages/OwnerDashboardPage";
import NotFound from "@/pages/not-found";

type NavItem = "home" | "discover" | "chat" | "profile";

function UserRouter() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/discover" component={DiscoverPage} />
      <Route path="/chat" component={ChatPage} />
      <Route path="/profile" component={ProfilePage} />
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

function AppLayout() {
  const [location, setLocation] = useLocation();
  const [activeNav, setActiveNav] = useState<NavItem>("home");

  const isOwnerRoute = location.startsWith("/owner");

  useEffect(() => {
    const pathToNav: Record<string, NavItem> = {
      "/": "home",
      "/discover": "discover",
      "/chat": "chat",
      "/profile": "profile",
    };
    setActiveNav(pathToNav[location] || "home");
  }, [location]);

  const handleNavigate = (item: NavItem) => {
    const navToPath: Record<NavItem, string> = {
      home: "/",
      discover: "/discover",
      chat: "/chat",
      profile: "/profile",
    };
    setLocation(navToPath[item]);
    setActiveNav(item);
  };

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
  useEffect(() => {
    const stored = localStorage.getItem("snaptrip-theme");
    if (stored === "dark") {
      document.documentElement.classList.add("dark");
    } else if (!stored && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      document.documentElement.classList.add("dark");
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <AppLayout />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
