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

interface FeaturedCollection {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string;
  isPublished: boolean;
  isAcceptingApplications: boolean;
  applicationFee: number;
  featureFee: number;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
}

interface FeatureApplication {
  id: string;
  featureId: string;
  spotId: string;
  ownerId: string;
  message: string | null;
  status: string;
  isPaid: boolean;
  createdAt: string;
  spotName?: string;
  ownerName?: string;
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

  const { data: features, isLoading: featuresLoading } = useQuery<FeaturedCollection[]>({
    queryKey: ["/api/admin/features"],
    queryFn: async () => {
      const res = await fetch("/api/admin/features", { headers: getAuthHeaders() });
      if (!res.ok) throw new Error("Failed to fetch features");
      return res.json();
    },
    enabled: activeTab === "features",
  });

  const [featureDialogOpen, setFeatureDialogOpen] = useState(false);
  const [featureForm, setFeatureForm] = useState({
    title: "",
    description: "",
    imageUrl: "",
    applicationFee: "0",
    featureFee: "20000",
    startDate: "",
    endDate: "",
    isActive: false,
    isAcceptingApplications: true,
  });
  const [editingFeature, setEditingFeature] = useState<FeaturedCollection | null>(null);
  const [selectedFeatureId, setSelectedFeatureId] = useState<string | null>(null);
  const [featureApplications, setFeatureApplications] = useState<FeatureApplication[]>([]);
  const [applicationsLoading, setApplicationsLoading] = useState(false);

  const resetFeatureForm = () => {
    setFeatureForm({
      title: "",
      description: "",
      imageUrl: "",
      applicationFee: "0",
      featureFee: "20000",
      startDate: "",
      endDate: "",
      isActive: false,
      isAcceptingApplications: true,
    });
    setEditingFeature(null);
  };

  const createFeatureMutation = useMutation({
    mutationFn: async (data: typeof featureForm) => {
      const payload = {
        title: data.title,
        description: data.description,
        imageUrl: data.imageUrl,
        applicationFee: parseInt(data.applicationFee) || 0,
        featureFee: parseInt(data.featureFee),
        startDate: data.startDate || null,
        endDate: data.endDate || null,
        isActive: data.isActive,
        isAcceptingApplications: data.isAcceptingApplications,
      };
      const res = await fetch("/api/admin/features", {
        method: "POST",
        headers: { ...getAuthHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/features"] });
      setFeatureDialogOpen(false);
      resetFeatureForm();
      toast({ title: "作成完了", description: "特集を作成しました" });
    },
  });

  const updateFeatureMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<FeaturedCollection> }) => {
      const res = await fetch(`/api/admin/features/${id}`, {
        method: "PUT",
        headers: { ...getAuthHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/features"] });
      toast({ title: "更新完了", description: "特集を更新しました" });
    },
  });

  const deleteFeatureMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/admin/features/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to delete");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/features"] });
      toast({ title: "削除完了", description: "特集を削除しました" });
    },
  });

  const fetchApplications = async (featureId: string) => {
    setApplicationsLoading(true);
    try {
      const res = await fetch(`/api/admin/features/${featureId}/applications`, { headers: getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        setFeatureApplications(data);
      }
    } finally {
      setApplicationsLoading(false);
    }
  };

  const approveApplicationMutation = useMutation({
    mutationFn: async ({ featureId, appId }: { featureId: string; appId: string }) => {
      const res = await fetch(`/api/admin/features/${featureId}/applications/${appId}/approve`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to approve");
      return res.json();
    },
    onSuccess: () => {
      if (selectedFeatureId) fetchApplications(selectedFeatureId);
      toast({ title: "承認完了", description: "応募を承認しました" });
    },
  });

  const rejectApplicationMutation = useMutation({
    mutationFn: async ({ featureId, appId }: { featureId: string; appId: string }) => {
      const res = await fetch(`/api/admin/features/${featureId}/applications/${appId}/reject`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to reject");
      return res.json();
    },
    onSuccess: () => {
      if (selectedFeatureId) fetchApplications(selectedFeatureId);
      toast({ title: "却下完了", description: "応募を却下しました" });
    },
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
            <TabsTrigger value="features" data-testid="tab-features">
              <Sparkles className="h-4 w-4 mr-1" />
              特集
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

          <TabsContent value="features">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">特集管理</h2>
              <Dialog open={featureDialogOpen} onOpenChange={(open) => {
                setFeatureDialogOpen(open);
                if (!open) resetFeatureForm();
              }}>
                <DialogTrigger asChild>
                  <Button data-testid="button-create-feature">
                    <Plus className="h-4 w-4 mr-1" />
                    特集を作成
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{editingFeature ? "特集を編集" : "新規特集を作成"}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
                    <div>
                      <Label>タイトル *</Label>
                      <Input
                        value={featureForm.title}
                        onChange={(e) => setFeatureForm(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="例: 夏のひんやりカフェ特集"
                        data-testid="input-feature-title"
                      />
                    </div>
                    <div>
                      <Label>説明</Label>
                      <Textarea
                        value={featureForm.description}
                        onChange={(e) => setFeatureForm(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="特集の説明文"
                        data-testid="input-feature-description"
                      />
                    </div>
                    <div>
                      <Label>画像URL *</Label>
                      <Input
                        value={featureForm.imageUrl}
                        onChange={(e) => setFeatureForm(prev => ({ ...prev, imageUrl: e.target.value }))}
                        placeholder="https://..."
                        data-testid="input-feature-image"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>応募料（円）</Label>
                        <Input
                          type="number"
                          value={featureForm.applicationFee}
                          onChange={(e) => setFeatureForm(prev => ({ ...prev, applicationFee: e.target.value }))}
                          placeholder="0（無料）"
                          data-testid="input-application-fee"
                        />
                      </div>
                      <div>
                        <Label>掲載料（円）</Label>
                        <Input
                          type="number"
                          value={featureForm.featureFee}
                          onChange={(e) => setFeatureForm(prev => ({ ...prev, featureFee: e.target.value }))}
                          placeholder="20000"
                          data-testid="input-feature-fee"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>掲載開始日</Label>
                        <Input
                          type="date"
                          value={featureForm.startDate}
                          onChange={(e) => setFeatureForm(prev => ({ ...prev, startDate: e.target.value }))}
                          data-testid="input-feature-start-date"
                        />
                      </div>
                      <div>
                        <Label>掲載終了日</Label>
                        <Input
                          type="date"
                          value={featureForm.endDate}
                          onChange={(e) => setFeatureForm(prev => ({ ...prev, endDate: e.target.value }))}
                          data-testid="input-feature-end-date"
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <Switch
                          id="feature-active"
                          checked={featureForm.isActive}
                          onCheckedChange={(checked) => setFeatureForm(prev => ({ ...prev, isActive: checked }))}
                          data-testid="switch-feature-active"
                        />
                        <Label htmlFor="feature-active">公開する</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          id="feature-accepting"
                          checked={featureForm.isAcceptingApplications}
                          onCheckedChange={(checked) => setFeatureForm(prev => ({ ...prev, isAcceptingApplications: checked }))}
                          data-testid="switch-feature-accepting"
                        />
                        <Label htmlFor="feature-accepting">応募受付中</Label>
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      onClick={() => {
                        if (editingFeature) {
                          updateFeatureMutation.mutate({
                            id: editingFeature.id,
                            data: {
                              title: featureForm.title,
                              description: featureForm.description,
                              imageUrl: featureForm.imageUrl,
                              applicationFee: parseInt(featureForm.applicationFee) || 0,
                              featureFee: parseInt(featureForm.featureFee),
                              startDate: featureForm.startDate || null,
                              endDate: featureForm.endDate || null,
                              isActive: featureForm.isActive,
                              isAcceptingApplications: featureForm.isAcceptingApplications,
                            },
                          });
                          setFeatureDialogOpen(false);
                          resetFeatureForm();
                        } else {
                          createFeatureMutation.mutate(featureForm);
                        }
                      }}
                      disabled={!featureForm.title || !featureForm.imageUrl || createFeatureMutation.isPending || updateFeatureMutation.isPending}
                      data-testid="button-submit-feature"
                    >
                      {editingFeature ? "更新" : "作成"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {featuresLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : features && features.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {features.map((feature) => (
                  <Card key={feature.id}>
                    <CardContent className="py-4">
                      <div className="flex gap-4">
                        <img
                          src={feature.imageUrl}
                          alt={feature.title}
                          className="w-24 h-24 rounded-lg object-cover"
                        />
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{feature.title}</p>
                            {feature.isPublished && (
                              <Badge>公開中</Badge>
                            )}
                            {feature.isAcceptingApplications && (
                              <Badge variant="outline">応募受付中</Badge>
                            )}
                          </div>
                          {feature.description && (
                            <p className="text-sm text-muted-foreground line-clamp-2">{feature.description}</p>
                          )}
                          <p className="text-xs text-muted-foreground">掲載料: ¥{feature.featureFee.toLocaleString()}</p>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant={feature.isPublished ? "outline" : "default"}
                              onClick={() => updateFeatureMutation.mutate({
                                id: feature.id,
                                data: { isPublished: !feature.isPublished }
                              })}
                              data-testid={`button-toggle-publish-${feature.id}`}
                            >
                              {feature.isPublished ? "非公開にする" : "公開する"}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateFeatureMutation.mutate({
                                id: feature.id,
                                data: { isAcceptingApplications: !feature.isAcceptingApplications }
                              })}
                              data-testid={`button-toggle-accepting-${feature.id}`}
                            >
                              {feature.isAcceptingApplications ? "応募締切" : "応募再開"}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedFeatureId(feature.id);
                                fetchApplications(feature.id);
                              }}
                              data-testid={`button-view-applications-${feature.id}`}
                            >
                              応募を見る
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => {
                                setEditingFeature(feature);
                                setFeatureForm({
                                  title: feature.title,
                                  description: feature.description || "",
                                  imageUrl: feature.imageUrl,
                                  applicationFee: (feature.applicationFee || 0).toString(),
                                  featureFee: feature.featureFee.toString(),
                                  startDate: feature.startDate ? feature.startDate.split("T")[0] : "",
                                  endDate: feature.endDate ? feature.endDate.split("T")[0] : "",
                                  isActive: feature.isActive || false,
                                  isAcceptingApplications: feature.isAcceptingApplications || false,
                                });
                                setFeatureDialogOpen(true);
                              }}
                              data-testid={`button-edit-feature-${feature.id}`}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => deleteFeatureMutation.mutate(feature.id)}
                              data-testid={`button-delete-feature-${feature.id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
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
                  <p>特集がありません</p>
                </CardContent>
              </Card>
            )}

            {selectedFeatureId && (
              <div className="mt-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold">応募一覧</h3>
                  <Button variant="ghost" size="sm" onClick={() => setSelectedFeatureId(null)}>
                    閉じる
                  </Button>
                </div>
                {applicationsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : featureApplications.length > 0 ? (
                  <div className="space-y-3">
                    {featureApplications.map((app) => (
                      <Card key={app.id}>
                        <CardContent className="py-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">{app.spotName}</p>
                              <p className="text-sm text-muted-foreground">オーナー: {app.ownerName}</p>
                              {app.message && (
                                <p className="text-sm mt-1">{app.message}</p>
                              )}
                              <Badge variant={
                                app.status === "approved" ? "default" :
                                app.status === "rejected" ? "destructive" : "secondary"
                              } className="mt-2">
                                {app.status === "pending" ? "審査中" :
                                 app.status === "approved" ? "承認済" :
                                 app.status === "rejected" ? "却下" : app.status}
                              </Badge>
                            </div>
                            {app.status === "pending" && (
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  onClick={() => approveApplicationMutation.mutate({
                                    featureId: selectedFeatureId,
                                    appId: app.id
                                  })}
                                  data-testid={`button-approve-app-${app.id}`}
                                >
                                  <Check className="h-4 w-4 mr-1" />
                                  承認
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => rejectApplicationMutation.mutate({
                                    featureId: selectedFeatureId,
                                    appId: app.id
                                  })}
                                  data-testid={`button-reject-app-${app.id}`}
                                >
                                  <X className="h-4 w-4 mr-1" />
                                  却下
                                </Button>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardContent className="py-8 text-center text-muted-foreground">
                      <p>応募がありません</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
