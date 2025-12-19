import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Shield,
  Users,
  Store,
  UtensilsCrossed,
  BarChart3,
  Check,
  X,
  Eye,
  EyeOff,
  LogOut,
  Loader2,
  AlertCircle,
  Sparkles,
  Plus,
  Trash2,
  Pencil,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { Spot, Menu, StoreOwner } from "@shared/schema";

interface PlatformStats {
  totalUsers: number;
  totalOwners: number;
  pendingOwners: number;
  activeSubscriptions: number;
  totalSpots: number;
  hiddenSpots: number;
  totalMenus: number;
  hiddenMenus: number;
  totalViews: number;
  totalFavorites: number;
}

interface OwnerData {
  id: string;
  email: string;
  displayName: string;
  phone: string | null;
  subscriptionStatus: string;
  isApproved: boolean;
  createdAt: string;
}

interface SpotWithOwner extends Spot {
  ownerName?: string;
}

interface MenuWithSpot extends Menu {
  spotName?: string;
  ownerName?: string;
}

interface InstagramFeatureApp {
  id: string;
  ownerId: string;
  spotId: string;
  message: string | null;
  status: string;
  price: number;
  isPaid: boolean;
  completedAt: string | null;
  createdAt: string;
  spotName?: string;
  ownerName?: string;
  ownerEmail?: string;
}

export function AdminDashboardPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [adminData, setAdminData] = useState<{ displayName: string } | null>(null);
  const [activeTab, setActiveTab] = useState("stats");

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    const data = localStorage.getItem("adminData");
    if (!token || !data) {
      setLocation("/admin/login");
      return;
    }
    try {
      setAdminData(JSON.parse(data));
    } catch {
      setLocation("/admin/login");
    }
  }, [setLocation]);

  const getAuthHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
  });

  const { data: stats, isLoading: statsLoading } = useQuery<PlatformStats>({
    queryKey: ["/api/admin/stats"],
    queryFn: async () => {
      const res = await fetch("/api/admin/stats", { headers: getAuthHeaders() });
      if (!res.ok) throw new Error("Failed to fetch stats");
      return res.json();
    },
    enabled: !!localStorage.getItem("adminToken"),
  });

  const { data: owners, isLoading: ownersLoading } = useQuery<OwnerData[]>({
    queryKey: ["/api/admin/owners"],
    queryFn: async () => {
      const res = await fetch("/api/admin/owners", { headers: getAuthHeaders() });
      if (!res.ok) throw new Error("Failed to fetch owners");
      return res.json();
    },
    enabled: activeTab === "owners",
  });

  const { data: pendingOwners, isLoading: pendingLoading } = useQuery<OwnerData[]>({
    queryKey: ["/api/admin/owners/pending"],
    queryFn: async () => {
      const res = await fetch("/api/admin/owners/pending", { headers: getAuthHeaders() });
      if (!res.ok) throw new Error("Failed to fetch pending owners");
      return res.json();
    },
    enabled: activeTab === "owners",
  });

  const { data: allSpots, isLoading: spotsLoading } = useQuery<SpotWithOwner[]>({
    queryKey: ["/api/admin/spots"],
    queryFn: async () => {
      const res = await fetch("/api/admin/spots", { headers: getAuthHeaders() });
      if (!res.ok) throw new Error("Failed to fetch spots");
      return res.json();
    },
    enabled: activeTab === "spots",
  });

  const { data: allMenus, isLoading: menusLoading } = useQuery<MenuWithSpot[]>({
    queryKey: ["/api/admin/menus"],
    queryFn: async () => {
      const res = await fetch("/api/admin/menus", { headers: getAuthHeaders() });
      if (!res.ok) throw new Error("Failed to fetch menus");
      return res.json();
    },
    enabled: activeTab === "menus",
  });

  const { data: instagramApps, isLoading: instagramLoading } = useQuery<InstagramFeatureApp[]>({
    queryKey: ["/api/admin/instagram-features"],
    queryFn: async () => {
      const res = await fetch("/api/admin/instagram-features", { headers: getAuthHeaders() });
      if (!res.ok) throw new Error("Failed to fetch instagram features");
      return res.json();
    },
    enabled: activeTab === "instagram",
  });

  const approveMutation = useMutation({
    mutationFn: async (ownerId: string) => {
      const res = await fetch(`/api/admin/owners/${ownerId}/approve`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to approve");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/owners"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/owners/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ title: "承認完了", description: "オーナーを承認しました" });
    },
    onError: () => {
      toast({ title: "エラー", description: "承認に失敗しました", variant: "destructive" });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async (ownerId: string) => {
      const res = await fetch(`/api/admin/owners/${ownerId}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to reject");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/owners"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/owners/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ title: "削除完了", description: "オーナーを削除しました" });
    },
    onError: () => {
      toast({ title: "エラー", description: "削除に失敗しました", variant: "destructive" });
    },
  });

  const hideSpotMutation = useMutation({
    mutationFn: async (spotId: string) => {
      const res = await fetch(`/api/admin/spots/${spotId}/hide`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to hide");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/spots"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ title: "非表示", description: "スポットを非表示にしました" });
    },
  });

  const unhideSpotMutation = useMutation({
    mutationFn: async (spotId: string) => {
      const res = await fetch(`/api/admin/spots/${spotId}/unhide`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to unhide");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/spots"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ title: "表示", description: "スポットを表示しました" });
    },
  });

  const hideMenuMutation = useMutation({
    mutationFn: async (menuId: string) => {
      const res = await fetch(`/api/admin/menus/${menuId}/hide`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to hide");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/menus"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ title: "非表示", description: "メニューを非表示にしました" });
    },
  });

  const unhideMenuMutation = useMutation({
    mutationFn: async (menuId: string) => {
      const res = await fetch(`/api/admin/menus/${menuId}/unhide`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to unhide");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/menus"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ title: "表示", description: "メニューを表示しました" });
    },
  });

  const approveInstagramMutation = useMutation({
    mutationFn: async (appId: string) => {
      const res = await fetch(`/api/admin/instagram-features/${appId}/approve`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to approve");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/instagram-features"] });
      toast({ title: "承認完了", description: "インスタ特集応募を承認しました" });
    },
    onError: () => {
      toast({ title: "エラー", description: "承認に失敗しました", variant: "destructive" });
    },
  });

  const rejectInstagramMutation = useMutation({
    mutationFn: async (appId: string) => {
      const res = await fetch(`/api/admin/instagram-features/${appId}/reject`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to reject");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/instagram-features"] });
      toast({ title: "却下完了", description: "インスタ特集応募を却下しました" });
    },
    onError: () => {
      toast({ title: "エラー", description: "却下に失敗しました", variant: "destructive" });
    },
  });

  const completeInstagramMutation = useMutation({
    mutationFn: async (appId: string) => {
      const res = await fetch(`/api/admin/instagram-features/${appId}/complete`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to complete");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/instagram-features"] });
      toast({ title: "掲載完了", description: "インスタ特集を掲載完了としました。オーナーに支払い請求を行ってください。" });
    },
    onError: () => {
      toast({ title: "エラー", description: "完了処理に失敗しました", variant: "destructive" });
    },
  });

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminData");
    setLocation("/admin/login");
  };

  if (!adminData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background border-b">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg">Snaptrip 管理画面</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">{adminData.displayName}</span>
            <Button variant="outline" size="sm" onClick={handleLogout} data-testid="button-admin-logout">
              <LogOut className="h-4 w-4 mr-1" />
              ログアウト
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="stats" data-testid="tab-stats">
              <BarChart3 className="h-4 w-4 mr-1" />
              統計
            </TabsTrigger>
            <TabsTrigger value="owners" data-testid="tab-owners">
              <Users className="h-4 w-4 mr-1" />
              オーナー
              {stats && stats.pendingOwners > 0 && (
                <Badge variant="destructive" className="ml-1 px-1.5 py-0 text-xs">
                  {stats.pendingOwners}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="spots" data-testid="tab-spots">
              <Store className="h-4 w-4 mr-1" />
              スポット
            </TabsTrigger>
            <TabsTrigger value="menus" data-testid="tab-menus">
              <UtensilsCrossed className="h-4 w-4 mr-1" />
              メニュー
            </TabsTrigger>
            <TabsTrigger value="instagram" data-testid="tab-instagram">
              <Sparkles className="h-4 w-4 mr-1" />
              インスタ特集
            </TabsTrigger>
          </TabsList>

          <TabsContent value="stats">
            {statsLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : stats ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      ユーザー数
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold" data-testid="text-total-users">{stats.totalUsers}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      オーナー数
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold" data-testid="text-total-owners">{stats.totalOwners}</p>
                    {stats.pendingOwners > 0 && (
                      <p className="text-sm text-orange-600">{stats.pendingOwners}件承認待ち</p>
                    )}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      有効サブスク
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold text-green-600" data-testid="text-active-subs">{stats.activeSubscriptions}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      スポット数
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold" data-testid="text-total-spots">{stats.totalSpots}</p>
                    {stats.hiddenSpots > 0 && (
                      <p className="text-sm text-orange-600">{stats.hiddenSpots}件非表示</p>
                    )}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      メニュー数
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold" data-testid="text-total-menus">{stats.totalMenus}</p>
                    {stats.hiddenMenus > 0 && (
                      <p className="text-sm text-orange-600">{stats.hiddenMenus}件非表示</p>
                    )}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      総閲覧数
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold" data-testid="text-total-views">{stats.totalViews.toLocaleString()}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      総お気に入り
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold" data-testid="text-total-favorites">{stats.totalFavorites.toLocaleString()}</p>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>統計情報の取得に失敗しました</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="owners">
            {pendingOwners && pendingOwners.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-orange-500" />
                  承認待ちオーナー ({pendingOwners.length})
                </h3>
                <div className="space-y-3">
                  {pendingOwners.map((owner) => (
                    <Card key={owner.id}>
                      <CardContent className="py-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{owner.displayName}</p>
                            <p className="text-sm text-muted-foreground">{owner.email}</p>
                            {owner.phone && <p className="text-sm text-muted-foreground">{owner.phone}</p>}
                            <p className="text-xs text-muted-foreground mt-1">
                              登録: {new Date(owner.createdAt).toLocaleDateString('ja-JP')}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => approveMutation.mutate(owner.id)}
                              disabled={approveMutation.isPending}
                              data-testid={`button-approve-${owner.id}`}
                            >
                              <Check className="h-4 w-4 mr-1" />
                              承認
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => rejectMutation.mutate(owner.id)}
                              disabled={rejectMutation.isPending}
                              data-testid={`button-reject-${owner.id}`}
                            >
                              <X className="h-4 w-4 mr-1" />
                              削除
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            <h3 className="text-lg font-semibold mb-3">全オーナー一覧</h3>
            {ownersLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : owners && owners.length > 0 ? (
              <div className="space-y-3">
                {owners.map((owner) => (
                  <Card key={owner.id}>
                    <CardContent className="py-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{owner.displayName}</p>
                            {owner.isApproved ? (
                              <Badge variant="outline" className="text-green-600 border-green-600">
                                承認済み
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-orange-600 border-orange-600">
                                未承認
                              </Badge>
                            )}
                            <Badge
                              variant={owner.subscriptionStatus === "active" ? "default" : "secondary"}
                            >
                              {owner.subscriptionStatus === "active" ? "有効" : "未契約"}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{owner.email}</p>
                        </div>
                        <div className="flex gap-2">
                          {!owner.isApproved && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => approveMutation.mutate(owner.id)}
                              disabled={approveMutation.isPending}
                            >
                              <Check className="h-4 w-4 mr-1" />
                              承認
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              if (confirm("このオーナーを削除しますか？")) {
                                rejectMutation.mutate(owner.id);
                              }
                            }}
                            disabled={rejectMutation.isPending}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>オーナーがいません</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="spots">
            {spotsLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : allSpots && allSpots.length > 0 ? (
              <div className="space-y-3">
                {allSpots.map((spot) => (
                  <Card key={spot.id} className={spot.isHidden ? "opacity-60" : ""}>
                    <CardContent className="py-4">
                      <div className="flex items-center gap-4">
                        <img
                          src={spot.imageUrl}
                          alt={spot.name}
                          className="w-16 h-16 rounded-lg object-cover"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{spot.name}</p>
                            {spot.isHidden && (
                              <Badge variant="secondary">非表示</Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{spot.location}</p>
                          {spot.ownerName && (
                            <p className="text-xs text-muted-foreground">
                              オーナー: {spot.ownerName}
                            </p>
                          )}
                        </div>
                        <div>
                          {spot.isHidden ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => unhideSpotMutation.mutate(spot.id)}
                              disabled={unhideSpotMutation.isPending}
                              data-testid={`button-unhide-spot-${spot.id}`}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              表示
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => hideSpotMutation.mutate(spot.id)}
                              disabled={hideSpotMutation.isPending}
                              data-testid={`button-hide-spot-${spot.id}`}
                            >
                              <EyeOff className="h-4 w-4 mr-1" />
                              非表示
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <Store className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>スポットがありません</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="menus">
            {menusLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : allMenus && allMenus.length > 0 ? (
              <div className="space-y-3">
                {allMenus.map((menu) => (
                  <Card key={menu.id} className={menu.isHidden ? "opacity-60" : ""}>
                    <CardContent className="py-4">
                      <div className="flex items-center gap-4">
                        <img
                          src={menu.imageUrl}
                          alt={menu.name}
                          className="w-16 h-16 rounded-lg object-cover"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{menu.name}</p>
                            {menu.isHidden && (
                              <Badge variant="secondary">非表示</Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            ¥{menu.price.toLocaleString()} | {menu.spotName}
                          </p>
                          {menu.ownerName && (
                            <p className="text-xs text-muted-foreground">
                              オーナー: {menu.ownerName}
                            </p>
                          )}
                        </div>
                        <div>
                          {menu.isHidden ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => unhideMenuMutation.mutate(menu.id)}
                              disabled={unhideMenuMutation.isPending}
                              data-testid={`button-unhide-menu-${menu.id}`}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              表示
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => hideMenuMutation.mutate(menu.id)}
                              disabled={hideMenuMutation.isPending}
                              data-testid={`button-hide-menu-${menu.id}`}
                            >
                              <EyeOff className="h-4 w-4 mr-1" />
                              非表示
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <UtensilsCrossed className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>メニューがありません</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="instagram">
            {instagramLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : instagramApps && instagramApps.length > 0 ? (
              <div className="space-y-3">
                {instagramApps.map((app) => (
                  <Card key={app.id}>
                    <CardContent className="py-4">
                      <div className="flex items-start gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap mb-2">
                            <p className="font-medium">{app.spotName || "店舗"}</p>
                            <Badge variant={
                              app.status === "approved" ? "default" :
                              app.status === "completed" ? "secondary" :
                              app.status === "rejected" ? "destructive" : "outline"
                            }>
                              {app.status === "pending" ? "審査中" :
                               app.status === "approved" ? "承認済み" :
                               app.status === "completed" ? "掲載完了" :
                               app.status === "rejected" ? "却下" : app.status}
                            </Badge>
                            {app.status === "completed" && !app.isPaid && (
                              <Badge variant="destructive">支払い待ち</Badge>
                            )}
                            {app.status === "completed" && app.isPaid && (
                              <Badge variant="secondary">支払済み</Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            オーナー: {app.ownerName} ({app.ownerEmail})
                          </p>
                          {app.message && (
                            <p className="text-sm text-muted-foreground mt-2 p-2 bg-muted rounded">
                              {app.message}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground mt-2">
                            応募日: {new Date(app.createdAt).toLocaleDateString('ja-JP')}
                            {app.completedAt && ` | 完了日: ${new Date(app.completedAt).toLocaleDateString('ja-JP')}`}
                          </p>
                          <p className="text-sm font-medium mt-1">
                            料金: ¥{app.price.toLocaleString()}
                          </p>
                        </div>
                        <div className="flex flex-col gap-2">
                          {app.status === "pending" && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => approveInstagramMutation.mutate(app.id)}
                                disabled={approveInstagramMutation.isPending}
                                data-testid={`button-approve-instagram-${app.id}`}
                              >
                                <Check className="h-4 w-4 mr-1" />
                                承認
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => rejectInstagramMutation.mutate(app.id)}
                                disabled={rejectInstagramMutation.isPending}
                                data-testid={`button-reject-instagram-${app.id}`}
                              >
                                <X className="h-4 w-4 mr-1" />
                                却下
                              </Button>
                            </>
                          )}
                          {app.status === "approved" && (
                            <Button
                              size="sm"
                              onClick={() => completeInstagramMutation.mutate(app.id)}
                              disabled={completeInstagramMutation.isPending}
                              data-testid={`button-complete-instagram-${app.id}`}
                            >
                              <Check className="h-4 w-4 mr-1" />
                              掲載完了
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>インスタ特集応募がありません</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
