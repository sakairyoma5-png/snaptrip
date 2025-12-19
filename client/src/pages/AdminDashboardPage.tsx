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

interface FeatureCampaign {
  id: string;
  title: string;
  theme: string | null;
  description: string | null;
  coverImageUrl: string | null;
  maxSpots: number;
  maxPhotos: number;
  status: string;
  waveNumber: number | null;
  parentCampaignId: string | null;
  price: number;
  applicationDeadline: string | null;
  publishedAt: string | null;
  closedAt: string | null;
  createdAt: string;
  applicationCount?: number;
  selectedCount?: number;
}

interface FeatureApplication {
  id: string;
  campaignId: string;
  ownerId: string;
  spotId: string;
  photos: string[];
  message: string | null;
  status: string;
  slotNumber: number | null;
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

  const { data: featureCampaigns, isLoading: campaignsLoading, refetch: refetchCampaigns } = useQuery<FeatureCampaign[]>({
    queryKey: ["/api/admin/feature-campaigns"],
    queryFn: async () => {
      const res = await fetch("/api/admin/feature-campaigns", { headers: getAuthHeaders() });
      if (!res.ok) throw new Error("Failed to fetch feature campaigns");
      return res.json();
    },
    enabled: activeTab === "campaigns",
  });

  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(null);
  const [showCampaignDialog, setShowCampaignDialog] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<FeatureCampaign | null>(null);
  const [campaignForm, setCampaignForm] = useState({
    title: "",
    theme: "",
    description: "",
    coverImageUrl: "",
    maxSpots: 3,
    maxPhotos: 3,
  });

  const { data: campaignApplications, isLoading: applicationsLoading } = useQuery<FeatureApplication[]>({
    queryKey: ["/api/admin/feature-campaigns", selectedCampaignId, "applications"],
    queryFn: async () => {
      const res = await fetch(`/api/admin/feature-campaigns/${selectedCampaignId}/applications`, { headers: getAuthHeaders() });
      if (!res.ok) throw new Error("Failed to fetch applications");
      return res.json();
    },
    enabled: !!selectedCampaignId,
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

  // Campaign mutations
  const createCampaignMutation = useMutation({
    mutationFn: async (data: typeof campaignForm) => {
      const res = await fetch("/api/admin/feature-campaigns", {
        method: "POST",
        headers: { ...getAuthHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create campaign");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/feature-campaigns"] });
      setShowCampaignDialog(false);
      setCampaignForm({ title: "", theme: "", description: "", coverImageUrl: "", maxSpots: 3, maxPhotos: 3 });
      toast({ title: "作成完了", description: "特集キャンペーンを作成しました" });
    },
    onError: () => {
      toast({ title: "エラー", description: "作成に失敗しました", variant: "destructive" });
    },
  });

  const updateCampaignMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<typeof campaignForm> }) => {
      const res = await fetch(`/api/admin/feature-campaigns/${id}`, {
        method: "PUT",
        headers: { ...getAuthHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update campaign");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/feature-campaigns"] });
      setShowCampaignDialog(false);
      setEditingCampaign(null);
      setCampaignForm({ title: "", theme: "", description: "", coverImageUrl: "", maxSpots: 3, maxPhotos: 3 });
      toast({ title: "更新完了", description: "特集キャンペーンを更新しました" });
    },
    onError: () => {
      toast({ title: "エラー", description: "更新に失敗しました", variant: "destructive" });
    },
  });

  const publishCampaignMutation = useMutation({
    mutationFn: async (campaignId: string) => {
      const res = await fetch(`/api/admin/feature-campaigns/${campaignId}/publish`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to publish");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/feature-campaigns"] });
      toast({ title: "公開完了", description: "特集キャンペーンを公開しました" });
    },
    onError: () => {
      toast({ title: "エラー", description: "公開に失敗しました", variant: "destructive" });
    },
  });

  const closeCampaignMutation = useMutation({
    mutationFn: async (campaignId: string) => {
      const res = await fetch(`/api/admin/feature-campaigns/${campaignId}/close`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to close");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/feature-campaigns"] });
      toast({ title: "終了完了", description: "特集キャンペーンを終了しました" });
    },
    onError: () => {
      toast({ title: "エラー", description: "終了に失敗しました", variant: "destructive" });
    },
  });

  const deleteCampaignMutation = useMutation({
    mutationFn: async (campaignId: string) => {
      const res = await fetch(`/api/admin/feature-campaigns/${campaignId}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to delete");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/feature-campaigns"] });
      toast({ title: "削除完了", description: "特集キャンペーンを削除しました" });
    },
    onError: () => {
      toast({ title: "エラー", description: "削除に失敗しました", variant: "destructive" });
    },
  });

  const createWaveMutation = useMutation({
    mutationFn: async (campaignId: string) => {
      const res = await fetch(`/api/admin/feature-campaigns/${campaignId}/create-wave`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to create wave");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/feature-campaigns"] });
      toast({ title: "作成完了", description: "第二弾を作成しました" });
    },
    onError: () => {
      toast({ title: "エラー", description: "作成に失敗しました", variant: "destructive" });
    },
  });

  // Application mutations
  const selectApplicationMutation = useMutation({
    mutationFn: async (appId: string) => {
      const res = await fetch(`/api/admin/feature-applications/${appId}/select`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to select");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/feature-campaigns", selectedCampaignId, "applications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/feature-campaigns"] });
      toast({ title: "選出完了", description: "応募を選出しました" });
    },
    onError: () => {
      toast({ title: "エラー", description: "選出に失敗しました", variant: "destructive" });
    },
  });

  const rejectApplicationMutation = useMutation({
    mutationFn: async (appId: string) => {
      const res = await fetch(`/api/admin/feature-applications/${appId}/reject`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to reject");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/feature-campaigns", selectedCampaignId, "applications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/feature-campaigns"] });
      toast({ title: "却下完了", description: "応募を却下しました" });
    },
    onError: () => {
      toast({ title: "エラー", description: "却下に失敗しました", variant: "destructive" });
    },
  });

  const completeApplicationMutation = useMutation({
    mutationFn: async (appId: string) => {
      const res = await fetch(`/api/admin/feature-applications/${appId}/complete`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to complete");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/feature-campaigns", selectedCampaignId, "applications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/feature-campaigns"] });
      toast({ title: "掲載完了", description: "掲載完了としました。オーナーに支払い請求を行ってください。" });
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
            <TabsTrigger value="campaigns" data-testid="tab-campaigns">
              <Sparkles className="h-4 w-4 mr-1" />
              特集キャンペーン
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

          <TabsContent value="campaigns">
            <div className="mb-4 flex justify-between items-center">
              <h3 className="text-lg font-semibold">特集キャンペーン管理</h3>
              <Dialog open={showCampaignDialog} onOpenChange={(open) => {
                setShowCampaignDialog(open);
                if (!open) {
                  setEditingCampaign(null);
                  setCampaignForm({ title: "", theme: "", description: "", coverImageUrl: "", maxSpots: 3, maxPhotos: 3 });
                }
              }}>
                <DialogTrigger asChild>
                  <Button data-testid="button-create-campaign">
                    <Plus className="h-4 w-4 mr-1" />
                    新規キャンペーン
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{editingCampaign ? "キャンペーン編集" : "新規キャンペーン作成"}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div>
                      <Label htmlFor="campaign-title">タイトル</Label>
                      <Input
                        id="campaign-title"
                        value={campaignForm.title}
                        onChange={(e) => setCampaignForm(f => ({ ...f, title: e.target.value }))}
                        placeholder="例: 春のお花見カフェ特集"
                        data-testid="input-campaign-title"
                      />
                    </div>
                    <div>
                      <Label htmlFor="campaign-theme">テーマ</Label>
                      <Input
                        id="campaign-theme"
                        value={campaignForm.theme}
                        onChange={(e) => setCampaignForm(f => ({ ...f, theme: e.target.value }))}
                        placeholder="例: 桜、お花見、和風"
                        data-testid="input-campaign-theme"
                      />
                    </div>
                    <div>
                      <Label htmlFor="campaign-description">説明</Label>
                      <Textarea
                        id="campaign-description"
                        value={campaignForm.description}
                        onChange={(e) => setCampaignForm(f => ({ ...f, description: e.target.value }))}
                        placeholder="キャンペーンの詳細説明"
                        data-testid="input-campaign-description"
                      />
                    </div>
                    <div>
                      <Label htmlFor="campaign-image">カバー画像URL</Label>
                      <Input
                        id="campaign-image"
                        value={campaignForm.coverImageUrl}
                        onChange={(e) => setCampaignForm(f => ({ ...f, coverImageUrl: e.target.value }))}
                        placeholder="https://..."
                        data-testid="input-campaign-image"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="campaign-max-spots">最大選出数</Label>
                        <Input
                          id="campaign-max-spots"
                          type="number"
                          min={1}
                          max={10}
                          value={campaignForm.maxSpots}
                          onChange={(e) => setCampaignForm(f => ({ ...f, maxSpots: parseInt(e.target.value) || 3 }))}
                          data-testid="input-campaign-max-spots"
                        />
                      </div>
                      <div>
                        <Label htmlFor="campaign-max-photos">写真枚数上限</Label>
                        <Input
                          id="campaign-max-photos"
                          type="number"
                          min={1}
                          max={10}
                          value={campaignForm.maxPhotos}
                          onChange={(e) => setCampaignForm(f => ({ ...f, maxPhotos: parseInt(e.target.value) || 3 }))}
                          data-testid="input-campaign-max-photos"
                        />
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      variant="outline"
                      onClick={() => setShowCampaignDialog(false)}
                    >
                      キャンセル
                    </Button>
                    <Button
                      onClick={() => {
                        if (editingCampaign) {
                          updateCampaignMutation.mutate({ id: editingCampaign.id, data: campaignForm });
                        } else {
                          createCampaignMutation.mutate(campaignForm);
                        }
                      }}
                      disabled={createCampaignMutation.isPending || updateCampaignMutation.isPending || !campaignForm.title}
                      data-testid="button-save-campaign"
                    >
                      {createCampaignMutation.isPending || updateCampaignMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-1" />
                      ) : null}
                      {editingCampaign ? "更新" : "作成"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {campaignsLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : featureCampaigns && featureCampaigns.length > 0 ? (
              <div className="space-y-4">
                {featureCampaigns.map((campaign) => (
                  <Card key={campaign.id}>
                    <CardContent className="py-4">
                      <div className="flex items-start gap-4">
                        {campaign.coverImageUrl && (
                          <img
                            src={campaign.coverImageUrl}
                            alt={campaign.title}
                            className="w-20 h-20 rounded-lg object-cover"
                          />
                        )}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap mb-2">
                            <p className="font-medium text-lg">{campaign.title}</p>
                            {campaign.waveNumber && campaign.waveNumber > 1 && (
                              <Badge variant="outline">第{campaign.waveNumber}弾</Badge>
                            )}
                            <Badge variant={
                              campaign.status === "published" ? "default" :
                              campaign.status === "closed" ? "secondary" : "outline"
                            }>
                              {campaign.status === "draft" ? "下書き" :
                               campaign.status === "published" ? "募集中" :
                               campaign.status === "closed" ? "終了" : campaign.status}
                            </Badge>
                          </div>
                          {campaign.theme && (
                            <p className="text-sm text-muted-foreground mb-1">テーマ: {campaign.theme}</p>
                          )}
                          <p className="text-sm">
                            応募: {campaign.applicationCount || 0}件 / 選出: {campaign.selectedCount || 0}/{campaign.maxSpots}枠
                          </p>
                          <p className="text-sm text-muted-foreground">
                            料金: ¥{campaign.price.toLocaleString()} / 写真: 最大{campaign.maxPhotos}枚
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            作成日: {new Date(campaign.createdAt).toLocaleDateString('ja-JP')}
                            {campaign.publishedAt && ` | 公開日: ${new Date(campaign.publishedAt).toLocaleDateString('ja-JP')}`}
                          </p>
                        </div>
                        <div className="flex flex-col gap-2">
                          {campaign.status === "draft" && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => publishCampaignMutation.mutate(campaign.id)}
                                disabled={publishCampaignMutation.isPending}
                                data-testid={`button-publish-campaign-${campaign.id}`}
                              >
                                公開
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setEditingCampaign(campaign);
                                  setCampaignForm({
                                    title: campaign.title,
                                    theme: campaign.theme || "",
                                    description: campaign.description || "",
                                    coverImageUrl: campaign.coverImageUrl || "",
                                    maxSpots: campaign.maxSpots,
                                    maxPhotos: campaign.maxPhotos,
                                  });
                                  setShowCampaignDialog(true);
                                }}
                                data-testid={`button-edit-campaign-${campaign.id}`}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => {
                                  if (confirm("このキャンペーンを削除しますか？")) {
                                    deleteCampaignMutation.mutate(campaign.id);
                                  }
                                }}
                                disabled={deleteCampaignMutation.isPending}
                                data-testid={`button-delete-campaign-${campaign.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                          {campaign.status === "published" && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setSelectedCampaignId(selectedCampaignId === campaign.id ? null : campaign.id)}
                                data-testid={`button-view-applications-${campaign.id}`}
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                応募を見る
                              </Button>
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => closeCampaignMutation.mutate(campaign.id)}
                                disabled={closeCampaignMutation.isPending}
                                data-testid={`button-close-campaign-${campaign.id}`}
                              >
                                募集終了
                              </Button>
                            </>
                          )}
                          {campaign.status === "closed" && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setSelectedCampaignId(selectedCampaignId === campaign.id ? null : campaign.id)}
                                data-testid={`button-view-applications-closed-${campaign.id}`}
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                応募を見る
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => createWaveMutation.mutate(campaign.id)}
                                disabled={createWaveMutation.isPending}
                                data-testid={`button-create-wave-${campaign.id}`}
                              >
                                <Plus className="h-4 w-4 mr-1" />
                                第二弾作成
                              </Button>
                            </>
                          )}
                        </div>
                      </div>

                      {selectedCampaignId === campaign.id && (
                        <div className="mt-4 pt-4 border-t">
                          <h4 className="font-medium mb-3">応募一覧</h4>
                          {applicationsLoading ? (
                            <div className="flex items-center justify-center py-4">
                              <Loader2 className="h-6 w-6 animate-spin text-primary" />
                            </div>
                          ) : campaignApplications && campaignApplications.length > 0 ? (
                            <div className="space-y-3">
                              {campaignApplications.map((app) => (
                                <Card key={app.id} className="bg-muted/50">
                                  <CardContent className="py-3">
                                    <div className="flex items-start gap-4">
                                      <div className="flex gap-2">
                                        {app.photos && app.photos.slice(0, 3).map((photo, i) => (
                                          <img
                                            key={i}
                                            src={photo}
                                            alt={`応募写真${i + 1}`}
                                            className="w-16 h-16 rounded object-cover"
                                          />
                                        ))}
                                      </div>
                                      <div className="flex-1">
                                        <div className="flex items-center gap-2 flex-wrap mb-1">
                                          <p className="font-medium">{app.spotName || "店舗"}</p>
                                          <Badge variant={
                                            app.status === "selected" ? "default" :
                                            app.status === "completed" ? "secondary" :
                                            app.status === "rejected" ? "destructive" : "outline"
                                          }>
                                            {app.status === "pending" ? "審査中" :
                                             app.status === "selected" ? `選出（${app.slotNumber}枠目）` :
                                             app.status === "completed" ? "掲載完了" :
                                             app.status === "rejected" ? "却下" : app.status}
                                          </Badge>
                                          {app.status === "completed" && !app.isPaid && (
                                            <Badge variant="destructive">支払い待ち</Badge>
                                          )}
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                          {app.ownerName} ({app.ownerEmail})
                                        </p>
                                        {app.message && (
                                          <p className="text-sm text-muted-foreground mt-1 p-2 bg-background rounded">
                                            {app.message}
                                          </p>
                                        )}
                                        <p className="text-xs text-muted-foreground mt-1">
                                          応募日: {new Date(app.createdAt).toLocaleDateString('ja-JP')}
                                        </p>
                                      </div>
                                      <div className="flex flex-col gap-2">
                                        {app.status === "pending" && (
                                          <>
                                            <Button
                                              size="sm"
                                              onClick={() => selectApplicationMutation.mutate(app.id)}
                                              disabled={selectApplicationMutation.isPending || (campaign.selectedCount || 0) >= campaign.maxSpots}
                                              data-testid={`button-select-app-${app.id}`}
                                            >
                                              <Check className="h-4 w-4 mr-1" />
                                              選出
                                            </Button>
                                            <Button
                                              size="sm"
                                              variant="destructive"
                                              onClick={() => rejectApplicationMutation.mutate(app.id)}
                                              disabled={rejectApplicationMutation.isPending}
                                              data-testid={`button-reject-app-${app.id}`}
                                            >
                                              <X className="h-4 w-4 mr-1" />
                                              却下
                                            </Button>
                                          </>
                                        )}
                                        {app.status === "selected" && (
                                          <Button
                                            size="sm"
                                            onClick={() => completeApplicationMutation.mutate(app.id)}
                                            disabled={completeApplicationMutation.isPending}
                                            data-testid={`button-complete-app-${app.id}`}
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
                            <p className="text-sm text-muted-foreground py-4 text-center">
                              まだ応募がありません
                            </p>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>特集キャンペーンがありません</p>
                  <p className="text-sm mt-2">「新規キャンペーン」ボタンから作成してください</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
