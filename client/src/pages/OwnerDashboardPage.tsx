import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Store, LogOut, Plus, Pencil, Trash2, CreditCard, MapPin, Image } from "lucide-react";
import type { Spot, Menu } from "@shared/schema";

const aestheticOptions = [
  { value: "korean", label: "韓国風" },
  { value: "moody", label: "ムーディー" },
  { value: "bright", label: "明るい" },
  { value: "minimal", label: "ミニマル" },
  { value: "botanical", label: "ボタニカル" },
  { value: "industrial", label: "インダストリアル" },
  { value: "vintage", label: "ヴィンテージ" },
  { value: "pastel", label: "パステル" },
  { value: "zen", label: "和風" },
];

export function OwnerDashboardPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [ownerData, setOwnerData] = useState<any>(null);
  const [spots, setSpots] = useState<Spot[]>([]);
  const [menus, setMenus] = useState<Menu[]>([]);
  const [isSpotDialogOpen, setIsSpotDialogOpen] = useState(false);
  const [isMenuDialogOpen, setIsMenuDialogOpen] = useState(false);
  const [editingSpot, setEditingSpot] = useState<Spot | null>(null);
  const [editingMenu, setEditingMenu] = useState<Menu | null>(null);

  const [spotForm, setSpotForm] = useState({
    name: "",
    nameEn: "",
    description: "",
    imageUrl: "",
    location: "",
    address: "",
    hours: "",
    aesthetics: [] as string[],
  });

  const [menuForm, setMenuForm] = useState({
    spotId: "",
    name: "",
    description: "",
    imageUrl: "",
    price: 0,
    category: "drink",
  });

  const getAuthHeaders = () => {
    const token = localStorage.getItem("ownerToken");
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    };
  };

  useEffect(() => {
    const token = localStorage.getItem("ownerToken");
    const data = localStorage.getItem("ownerData");
    
    if (!token) {
      setLocation("/owner/login");
      return;
    }

    if (data) {
      const parsed = JSON.parse(data);
      setOwnerData(parsed);
      
      if (parsed.subscriptionStatus !== "active") {
        setLocation("/owner/subscribe");
        return;
      }
    }

    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [spotsRes, menusRes] = await Promise.all([
        fetch("/api/owner/spots", { headers: getAuthHeaders() }),
        fetch("/api/owner/menus", { headers: getAuthHeaders() }),
      ]);

      if (spotsRes.ok) {
        const spotsData = await spotsRes.json();
        setSpots(spotsData);
      }

      if (menusRes.ok) {
        const menusData = await menusRes.json();
        setMenus(menusData);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("ownerToken");
    localStorage.removeItem("ownerData");
    setLocation("/owner/login");
  };

  const handleManageBilling = async () => {
    try {
      const res = await fetch("/api/owner/portal", {
        method: "POST",
        headers: getAuthHeaders(),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error);
      }

      window.location.href = data.url;
    } catch (error: any) {
      toast({
        title: "エラー",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleSaveSpot = async () => {
    try {
      const url = editingSpot 
        ? `/api/owner/spots/${editingSpot.id}`
        : "/api/owner/spots";
      
      const res = await fetch(url, {
        method: editingSpot ? "PUT" : "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(spotForm),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "保存に失敗しました");
      }

      toast({
        title: "成功",
        description: editingSpot ? "店舗を更新しました" : "店舗を登録しました",
      });

      setIsSpotDialogOpen(false);
      setEditingSpot(null);
      resetSpotForm();
      fetchData();
    } catch (error: any) {
      toast({
        title: "エラー",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleDeleteSpot = async (id: string) => {
    if (!confirm("この店舗を削除しますか？関連するメニューも削除されます。")) return;

    try {
      const res = await fetch(`/api/owner/spots/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      if (!res.ok) {
        throw new Error("削除に失敗しました");
      }

      toast({
        title: "成功",
        description: "店舗を削除しました",
      });

      fetchData();
    } catch (error: any) {
      toast({
        title: "エラー",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleSaveMenu = async () => {
    try {
      const url = editingMenu 
        ? `/api/owner/menus/${editingMenu.id}`
        : "/api/owner/menus";
      
      const res = await fetch(url, {
        method: editingMenu ? "PUT" : "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(menuForm),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "保存に失敗しました");
      }

      toast({
        title: "成功",
        description: editingMenu ? "メニューを更新しました" : "メニューを登録しました",
      });

      setIsMenuDialogOpen(false);
      setEditingMenu(null);
      resetMenuForm();
      fetchData();
    } catch (error: any) {
      toast({
        title: "エラー",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleDeleteMenu = async (id: string) => {
    if (!confirm("このメニューを削除しますか？")) return;

    try {
      const res = await fetch(`/api/owner/menus/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      if (!res.ok) {
        throw new Error("削除に失敗しました");
      }

      toast({
        title: "成功",
        description: "メニューを削除しました",
      });

      fetchData();
    } catch (error: any) {
      toast({
        title: "エラー",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const resetSpotForm = () => {
    setSpotForm({
      name: "",
      nameEn: "",
      description: "",
      imageUrl: "",
      location: "",
      address: "",
      hours: "",
      aesthetics: [],
    });
  };

  const resetMenuForm = () => {
    setMenuForm({
      spotId: "",
      name: "",
      description: "",
      imageUrl: "",
      price: 0,
      category: "drink",
    });
  };

  const openEditSpot = (spot: Spot) => {
    setEditingSpot(spot);
    setSpotForm({
      name: spot.name,
      nameEn: spot.nameEn || "",
      description: spot.description || "",
      imageUrl: spot.imageUrl,
      location: spot.location,
      address: spot.address || "",
      hours: spot.hours || "",
      aesthetics: spot.aesthetics || [],
    });
    setIsSpotDialogOpen(true);
  };

  const openEditMenu = (menu: Menu) => {
    setEditingMenu(menu);
    setMenuForm({
      spotId: menu.spotId,
      name: menu.name,
      description: menu.description || "",
      imageUrl: menu.imageUrl,
      price: menu.price,
      category: menu.category,
    });
    setIsMenuDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Store className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg">店舗ダッシュボード</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleManageBilling} className="gap-2">
              <CreditCard className="h-4 w-4" />
              契約管理
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2">
              <LogOut className="h-4 w-4" />
              ログアウト
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">こんにちは、{ownerData?.displayName}さん</h1>
          <p className="text-muted-foreground">店舗とメニューを管理できます</p>
        </div>

        <Tabs defaultValue="spots">
          <TabsList className="mb-4">
            <TabsTrigger value="spots">店舗</TabsTrigger>
            <TabsTrigger value="menus">メニュー</TabsTrigger>
          </TabsList>

          <TabsContent value="spots">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">登録店舗 ({spots.length})</h2>
              <Dialog open={isSpotDialogOpen} onOpenChange={(open) => {
                setIsSpotDialogOpen(open);
                if (!open) {
                  setEditingSpot(null);
                  resetSpotForm();
                }
              }}>
                <DialogTrigger asChild>
                  <Button className="gap-2" data-testid="button-add-spot">
                    <Plus className="h-4 w-4" />
                    店舗を追加
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{editingSpot ? "店舗を編集" : "新しい店舗を登録"}</DialogTitle>
                    <DialogDescription>
                      店舗情報を入力してください
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>店舗名 *</Label>
                      <Input
                        value={spotForm.name}
                        onChange={(e) => setSpotForm({ ...spotForm, name: e.target.value })}
                        placeholder="カフェ ブラン"
                        data-testid="input-spot-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>店舗名（英語）</Label>
                      <Input
                        value={spotForm.nameEn}
                        onChange={(e) => setSpotForm({ ...spotForm, nameEn: e.target.value })}
                        placeholder="Cafe Blanc"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>説明</Label>
                      <Textarea
                        value={spotForm.description}
                        onChange={(e) => setSpotForm({ ...spotForm, description: e.target.value })}
                        placeholder="お店の説明を入力..."
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>メイン画像URL *</Label>
                      <Input
                        value={spotForm.imageUrl}
                        onChange={(e) => setSpotForm({ ...spotForm, imageUrl: e.target.value })}
                        placeholder="https://example.com/image.jpg"
                        data-testid="input-spot-image"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>エリア *</Label>
                      <Input
                        value={spotForm.location}
                        onChange={(e) => setSpotForm({ ...spotForm, location: e.target.value })}
                        placeholder="渋谷"
                        data-testid="input-spot-location"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>住所</Label>
                      <Input
                        value={spotForm.address}
                        onChange={(e) => setSpotForm({ ...spotForm, address: e.target.value })}
                        placeholder="東京都渋谷区..."
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>営業時間</Label>
                      <Input
                        value={spotForm.hours}
                        onChange={(e) => setSpotForm({ ...spotForm, hours: e.target.value })}
                        placeholder="10:00 - 22:00"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>美的スタイル *</Label>
                      <div className="flex flex-wrap gap-2">
                        {aestheticOptions.map((opt) => (
                          <Button
                            key={opt.value}
                            type="button"
                            variant={spotForm.aesthetics.includes(opt.value) ? "default" : "outline"}
                            size="sm"
                            onClick={() => {
                              const updated = spotForm.aesthetics.includes(opt.value)
                                ? spotForm.aesthetics.filter(a => a !== opt.value)
                                : [...spotForm.aesthetics, opt.value];
                              setSpotForm({ ...spotForm, aesthetics: updated });
                            }}
                          >
                            {opt.label}
                          </Button>
                        ))}
                      </div>
                    </div>
                    <Button onClick={handleSaveSpot} className="w-full" data-testid="button-save-spot">
                      {editingSpot ? "更新する" : "登録する"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {spots.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  <MapPin className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>まだ店舗が登録されていません</p>
                  <p className="text-sm">「店舗を追加」ボタンから登録してください</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {spots.map((spot) => (
                  <Card key={spot.id}>
                    <CardContent className="p-4">
                      <div className="flex gap-4">
                        <img
                          src={spot.imageUrl}
                          alt={spot.name}
                          className="w-24 h-24 object-cover rounded-lg"
                        />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold truncate">{spot.name}</h3>
                          <p className="text-sm text-muted-foreground">{spot.location}</p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {(spot.aesthetics || []).slice(0, 3).map((a) => (
                              <span key={a} className="text-xs bg-muted px-2 py-0.5 rounded">
                                {aestheticOptions.find(o => o.value === a)?.label || a}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="flex flex-col gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditSpot(spot)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteSpot(spot.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="menus">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">登録メニュー ({menus.length})</h2>
              <Dialog open={isMenuDialogOpen} onOpenChange={(open) => {
                setIsMenuDialogOpen(open);
                if (!open) {
                  setEditingMenu(null);
                  resetMenuForm();
                }
              }}>
                <DialogTrigger asChild>
                  <Button className="gap-2" disabled={spots.length === 0} data-testid="button-add-menu">
                    <Plus className="h-4 w-4" />
                    メニューを追加
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{editingMenu ? "メニューを編集" : "新しいメニューを登録"}</DialogTitle>
                    <DialogDescription>
                      メニュー情報を入力してください
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>店舗 *</Label>
                      <Select
                        value={menuForm.spotId}
                        onValueChange={(value) => setMenuForm({ ...menuForm, spotId: value })}
                      >
                        <SelectTrigger data-testid="select-menu-spot">
                          <SelectValue placeholder="店舗を選択" />
                        </SelectTrigger>
                        <SelectContent>
                          {spots.map((spot) => (
                            <SelectItem key={spot.id} value={spot.id}>
                              {spot.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>メニュー名 *</Label>
                      <Input
                        value={menuForm.name}
                        onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
                        placeholder="抹茶ラテ"
                        data-testid="input-menu-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>説明</Label>
                      <Textarea
                        value={menuForm.description}
                        onChange={(e) => setMenuForm({ ...menuForm, description: e.target.value })}
                        placeholder="メニューの説明..."
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>画像URL *</Label>
                      <Input
                        value={menuForm.imageUrl}
                        onChange={(e) => setMenuForm({ ...menuForm, imageUrl: e.target.value })}
                        placeholder="https://example.com/menu.jpg"
                        data-testid="input-menu-image"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>価格（円） *</Label>
                      <Input
                        type="number"
                        value={menuForm.price}
                        onChange={(e) => setMenuForm({ ...menuForm, price: parseInt(e.target.value) || 0 })}
                        placeholder="580"
                        data-testid="input-menu-price"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>カテゴリ *</Label>
                      <Select
                        value={menuForm.category}
                        onValueChange={(value) => setMenuForm({ ...menuForm, category: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="drink">ドリンク</SelectItem>
                          <SelectItem value="dessert">デザート</SelectItem>
                          <SelectItem value="food">フード</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button onClick={handleSaveMenu} className="w-full" data-testid="button-save-menu">
                      {editingMenu ? "更新する" : "登録する"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {spots.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  <Image className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>まず店舗を登録してください</p>
                  <p className="text-sm">店舗タブから店舗を追加してください</p>
                </CardContent>
              </Card>
            ) : menus.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  <Image className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>まだメニューが登録されていません</p>
                  <p className="text-sm">「メニューを追加」ボタンから登録してください</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {menus.map((menu) => {
                  const spot = spots.find(s => s.id === menu.spotId);
                  return (
                    <Card key={menu.id}>
                      <CardContent className="p-4">
                        <img
                          src={menu.imageUrl}
                          alt={menu.name}
                          className="w-full h-32 object-cover rounded-lg mb-3"
                        />
                        <h3 className="font-semibold">{menu.name}</h3>
                        <p className="text-sm text-muted-foreground">{spot?.name}</p>
                        <p className="text-primary font-medium mt-1">¥{menu.price.toLocaleString()}</p>
                        <div className="flex justify-end gap-1 mt-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditMenu(menu)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteMenu(menu.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
