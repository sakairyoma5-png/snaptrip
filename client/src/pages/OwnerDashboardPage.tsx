import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useUpload } from "@/hooks/use-upload";
import { Store, LogOut, Plus, Pencil, Trash2, CreditCard, MapPin, Image, BarChart3, Eye, Heart, MapPinCheck, Search, TrendingUp, Users, Globe, GlobeLock, Lock, Sparkles, ChevronLeft, Upload, Loader2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from "recharts";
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

interface InsightsData {
  totalViews: number;
  totalFavorites: number;
  totalVisited: number;
  spotStats: Array<{
    spotId: string;
    spotName: string;
    views: number;
    favorites: number;
    visited: number;
  }>;
  menuStats: Array<{
    menuId: string;
    menuName: string;
    spotName: string;
    views: number;
  }>;
  sourceBreakdown: Array<{ source: string; count: number }>;
  searchQueries: Array<{ query: string; count: number }>;
  aestheticFilters: Array<{ aesthetic: string; count: number }>;
  dailyTrend: Array<{ date: string; views: number; favorites: number }>;
}

const CHART_COLORS = ["#f97316", "#22c55e", "#3b82f6", "#a855f7", "#ef4444", "#14b8a6"];

type EventTemplateType = "seasonal" | "workshop" | "collaboration";

interface MenuItem {
  name: string;
  price: number;
  description: string;
}

interface EventData {
  id: string;
  spotId: string;
  templateType: EventTemplateType;
  title: string;
  subtitle: string | null;
  description: string;
  imageUrl: string;
  galleryImages: string[] | null;
  eventDate: string | null;
  endDate: string | null;
  entryFee: string | null;
  ctaText: string | null;
  ctaUrl: string | null;
  menuItems: string | null;
  capacity: number | null;
  bookingMethod: string | null;
  instructorName: string | null;
  instructorBio: string | null;
  recommendedWay: string | null;
  specialFeatures: string | null;
  partnerName: string | null;
  partnerDescription: string | null;
  partnerLogoUrl: string | null;
  isPaid: boolean;
  isPublished: boolean;
  spotName?: string;
}

const templatePreviews: Record<EventTemplateType, {
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  eventDate: string;
  endDate: string;
  entryFee?: string;
  menuItems?: MenuItem[];
  capacity?: number;
  bookingMethod?: string;
  instructorName?: string;
  instructorBio?: string;
  recommendedWay?: string;
  specialFeatures?: string;
  partnerName?: string;
  partnerDescription?: string;
}> = {
  seasonal: {
    title: "春限定 さくらラテ登場",
    subtitle: "桜の季節だけの特別メニュー",
    description: "国産桜の花びらを使用した、春だけの特別なラテ。桜餅風味のシロップと、ふわふわのミルクフォームが絶妙にマッチ。見た目も華やかで、SNS映え間違いなし！",
    imageUrl: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600",
    eventDate: "2025-03-01",
    endDate: "2025-04-15",
    menuItems: [
      { name: "さくらラテ", price: 680, description: "桜の花びら入りの春限定ラテ" },
      { name: "さくらフラペチーノ", price: 750, description: "桜風味のフローズンドリンク" },
      { name: "桜餅ケーキ", price: 580, description: "桜餅をイメージした和洋折衷スイーツ" },
    ],
    recommendedWay: "まずはそのまま一口。桜の香りを楽しんでから、よく混ぜてお飲みください。温かいうちがおすすめです。",
    specialFeatures: "国産の八重桜の塩漬けを使用。着色料不使用で、桜本来の淡いピンク色を表現しています。",
  },
  workshop: {
    title: "はじめてのラテアート講座",
    subtitle: "プロが教える基本テクニック",
    description: "カフェのバリスタが教える、初心者向けラテアート講座。ハートやリーフなど、基本的なデザインをマスターしましょう。材料・道具はすべてこちらでご用意します。",
    imageUrl: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600",
    eventDate: "2025-02-15",
    endDate: "2025-02-15",
    entryFee: "¥3,500（材料費込み）",
    capacity: 8,
    bookingMethod: "店頭またはInstagram DMにて予約",
    instructorName: "田中 優子",
    instructorBio: "ラテアートチャンピオンシップ入賞経験を持つバリスタ。10年以上のカフェ経験を活かし、初心者にもわかりやすく指導します。",
  },
  collaboration: {
    title: "× TOKYO ROASTERY コラボフェア",
    subtitle: "2つのカフェが出会う特別な2週間",
    description: "人気ロースタリー「TOKYO ROASTERY」とのコラボレーション企画。彼らの厳選豆を使った限定メニューと、両店のグッズがセットになった特別パッケージも販売。",
    imageUrl: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600",
    eventDate: "2025-03-10",
    endDate: "2025-03-24",
    menuItems: [
      { name: "コラボブレンド", price: 600, description: "両店のバリスタが共同開発したスペシャルブレンド" },
      { name: "限定スイーツセット", price: 1200, description: "コラボドリンク＋オリジナルスイーツ" },
    ],
    partnerName: "TOKYO ROASTERY",
    partnerDescription: "2018年創業の東京発スペシャルティコーヒーロースター。産地直送の厳選豆を自社焙煎し、全国のカフェに卸している。",
  },
};

export function OwnerDashboardPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { uploadFile, isUploading: isUploadingFile } = useUpload({
    onError: (error) => {
      toast({
        title: "アップロードエラー",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  const mainImageInputRef = useRef<HTMLInputElement>(null);
  const galleryImageInputRef = useRef<HTMLInputElement>(null);
  const [ownerData, setOwnerData] = useState<any>(null);
  const [spots, setSpots] = useState<Spot[]>([]);
  const [menus, setMenus] = useState<Menu[]>([]);
  const [isSpotDialogOpen, setIsSpotDialogOpen] = useState(false);
  const [isMenuDialogOpen, setIsMenuDialogOpen] = useState(false);
  const [editingSpot, setEditingSpot] = useState<Spot | null>(null);
  const [editingMenu, setEditingMenu] = useState<Menu | null>(null);
  const [insightsDays, setInsightsDays] = useState(30);

  const [spotForm, setSpotForm] = useState({
    name: "",
    nameEn: "",
    description: "",
    imageUrl: "",
    location: "",
    address: "",
    hours: "",
    aesthetics: [] as string[],
    latitude: "",
    longitude: "",
  });

  const [menuForm, setMenuForm] = useState({
    spotId: "",
    name: "",
    description: "",
    imageUrl: "",
    price: 0,
    category: "drink",
  });

  const [myEvents, setMyEvents] = useState<EventData[]>([]);
  const [isEventDialogOpen, setIsEventDialogOpen] = useState(false);
  const [selectedSpotId, setSelectedSpotId] = useState("");
  const [editingEvent, setEditingEvent] = useState<EventData | null>(null);
  const [eventTemplateStep, setEventTemplateStep] = useState<"select" | "form">("select");
  const [previewTemplate, setPreviewTemplate] = useState<EventTemplateType | null>(null);
  const [eventForm, setEventForm] = useState({
    spotId: "",
    templateType: "seasonal" as EventTemplateType,
    title: "",
    subtitle: "",
    description: "",
    imageUrl: "",
    galleryImages: [] as string[],
    eventDate: "",
    endDate: "",
    entryFee: "",
    ctaText: "",
    ctaUrl: "",
    menuItems: [] as MenuItem[],
    capacity: "",
    bookingMethod: "",
    instructorName: "",
    instructorBio: "",
    recommendedWay: "",
    specialFeatures: "",
    partnerName: "",
    partnerDescription: "",
    partnerLogoUrl: "",
  });

  // 特集キャンペーン応募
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
    price: number;
    applicationDeadline: string | null;
    publishedAt: string | null;
    createdAt: string;
    selectedCount?: number;
    remainingSlots?: number;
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
    campaignTitle?: string;
  }

  const [featureCampaigns, setFeatureCampaigns] = useState<FeatureCampaign[]>([]);
  const [featureApplications, setFeatureApplications] = useState<FeatureApplication[]>([]);
  const [isFeatureDialogOpen, setIsFeatureDialogOpen] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<FeatureCampaign | null>(null);
  const [featureForm, setFeatureForm] = useState({
    spotId: "",
    message: "",
    photos: [] as string[],
  });

  const getAuthHeaders = () => {
    const token = localStorage.getItem("ownerToken");
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    };
  };

  const { data: insights, isLoading: insightsLoading, isError: insightsError, refetch: refetchInsights } = useQuery<InsightsData>({
    queryKey: ['/api/owner/insights', insightsDays],
    queryFn: async () => {
      const token = localStorage.getItem("ownerToken");
      if (!token) throw new Error('Not authenticated');
      
      const res = await fetch(`/api/owner/insights?days=${insightsDays}`, {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
      });
      
      if (res.status === 401) {
        localStorage.removeItem("ownerToken");
        localStorage.removeItem("ownerData");
        throw new Error('Session expired');
      }
      
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to fetch insights');
      }
      
      return res.json();
    },
    enabled: !!localStorage.getItem("ownerToken"),
    retry: false,
  });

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
    }

    fetchData();
  }, []);

  const hasActiveSubscription = ownerData?.subscriptionStatus === "active";

  const handlePublishSpot = async (spotId: string) => {
    try {
      const res = await fetch(`/api/owner/spots/${spotId}/publish`, {
        method: "POST",
        headers: getAuthHeaders(),
      });

      if (res.status === 403) {
        toast({
          title: "サブスクリプションが必要です",
          description: "公開機能を利用するには、プロプランへのアップグレードが必要です",
          variant: "destructive",
        });
        return;
      }

      if (!res.ok) {
        throw new Error("公開に失敗しました");
      }

      toast({
        title: "成功",
        description: "店舗を公開しました",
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

  const handleUnpublishSpot = async (spotId: string) => {
    try {
      const res = await fetch(`/api/owner/spots/${spotId}/unpublish`, {
        method: "POST",
        headers: getAuthHeaders(),
      });

      if (!res.ok) {
        throw new Error("非公開に失敗しました");
      }

      toast({
        title: "成功",
        description: "店舗を非公開にしました",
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

  const handlePublishMenu = async (menuId: string) => {
    try {
      const res = await fetch(`/api/owner/menus/${menuId}/publish`, {
        method: "POST",
        headers: getAuthHeaders(),
      });

      if (res.status === 403) {
        toast({
          title: "サブスクリプションが必要です",
          description: "公開機能を利用するには、プロプランへのアップグレードが必要です",
          variant: "destructive",
        });
        return;
      }

      if (!res.ok) {
        throw new Error("公開に失敗しました");
      }

      toast({
        title: "成功",
        description: "メニューを公開しました",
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

  const handleUnpublishMenu = async (menuId: string) => {
    try {
      const res = await fetch(`/api/owner/menus/${menuId}/unpublish`, {
        method: "POST",
        headers: getAuthHeaders(),
      });

      if (!res.ok) {
        throw new Error("非公開に失敗しました");
      }

      toast({
        title: "成功",
        description: "メニューを非公開にしました",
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

  const fetchData = async () => {
    try {
      const [spotsRes, menusRes, eventsRes, campaignsRes, applicationsRes] = await Promise.all([
        fetch("/api/owner/spots", { headers: getAuthHeaders() }),
        fetch("/api/owner/menus", { headers: getAuthHeaders() }),
        fetch("/api/owner/events", { headers: getAuthHeaders() }),
        fetch("/api/owner/feature-campaigns", { headers: getAuthHeaders() }),
        fetch("/api/owner/feature-applications", { headers: getAuthHeaders() }),
      ]);

      if (spotsRes.ok) {
        const spotsData = await spotsRes.json();
        setSpots(spotsData);
      }

      if (menusRes.ok) {
        const menusData = await menusRes.json();
        setMenus(menusData);
      }

      if (eventsRes.ok) {
        const eventsData = await eventsRes.json();
        setMyEvents(eventsData);
      }

      if (campaignsRes.ok) {
        const campaignsData = await campaignsRes.json();
        setFeatureCampaigns(campaignsData);
      }

      if (applicationsRes.ok) {
        const applicationsData = await applicationsRes.json();
        setFeatureApplications(applicationsData);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const handleApplyFeature = async () => {
    if (!selectedCampaign) return;
    
    try {
      const res = await fetch("/api/owner/feature-applications", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          campaignId: selectedCampaign.id,
          spotId: featureForm.spotId,
          message: featureForm.message || null,
          photos: featureForm.photos,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "応募に失敗しました");
      }

      toast({
        title: "成功",
        description: `「${selectedCampaign.title}」に応募しました`,
      });
      setIsFeatureDialogOpen(false);
      setSelectedCampaign(null);
      setFeatureForm({ spotId: "", message: "", photos: [] });
      fetchData();
    } catch (error: any) {
      toast({
        title: "エラー",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleSaveEvent = async () => {
    try {
      const url = editingEvent
        ? `/api/owner/events/${editingEvent.id}`
        : "/api/owner/events";
      
      const payload = {
        spotId: eventForm.spotId,
        templateType: eventForm.templateType,
        title: eventForm.title,
        subtitle: eventForm.subtitle || null,
        description: eventForm.description,
        imageUrl: eventForm.imageUrl,
        galleryImages: eventForm.galleryImages.filter(url => url.trim() !== ""),
        eventDate: eventForm.eventDate || null,
        endDate: eventForm.endDate || null,
        entryFee: eventForm.entryFee || null,
        ctaText: eventForm.ctaText || null,
        ctaUrl: eventForm.ctaUrl || null,
        menuItems: eventForm.menuItems.length > 0 ? JSON.stringify(eventForm.menuItems) : null,
        capacity: eventForm.capacity ? parseInt(eventForm.capacity) : null,
        bookingMethod: eventForm.bookingMethod || null,
        instructorName: eventForm.instructorName || null,
        instructorBio: eventForm.instructorBio || null,
        recommendedWay: eventForm.recommendedWay || null,
        specialFeatures: eventForm.specialFeatures || null,
        partnerName: eventForm.partnerName || null,
        partnerDescription: eventForm.partnerDescription || null,
        partnerLogoUrl: eventForm.partnerLogoUrl || null,
      };
      
      const res = await fetch(url, {
        method: editingEvent ? "PUT" : "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "保存に失敗しました");
      }

      toast({
        title: "成功",
        description: editingEvent ? "イベントを更新しました" : "イベントを作成しました",
      });
      setIsEventDialogOpen(false);
      setEditingEvent(null);
      setEventTemplateStep("select");
      setEventForm({
        spotId: "",
        templateType: "seasonal",
        title: "",
        subtitle: "",
        description: "",
        imageUrl: "",
        galleryImages: [],
        eventDate: "",
        endDate: "",
        entryFee: "",
        ctaText: "",
        ctaUrl: "",
        menuItems: [],
        capacity: "",
        bookingMethod: "",
        instructorName: "",
        instructorBio: "",
        recommendedWay: "",
        specialFeatures: "",
        partnerName: "",
        partnerDescription: "",
        partnerLogoUrl: "",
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

  const handleDeleteEvent = async (eventId: string) => {
    try {
      const res = await fetch(`/api/owner/events/${eventId}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      if (!res.ok) {
        throw new Error("削除に失敗しました");
      }

      toast({
        title: "成功",
        description: "イベントを削除しました",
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

  const resetEventForm = () => {
    setEventForm({
      spotId: "",
      templateType: "seasonal",
      title: "",
      subtitle: "",
      description: "",
      imageUrl: "",
      galleryImages: [],
      eventDate: "",
      endDate: "",
      entryFee: "",
      ctaText: "",
      ctaUrl: "",
      menuItems: [],
      capacity: "",
      bookingMethod: "",
      instructorName: "",
      instructorBio: "",
      recommendedWay: "",
      specialFeatures: "",
      partnerName: "",
      partnerDescription: "",
      partnerLogoUrl: "",
    });
    setEditingEvent(null);
    setEventTemplateStep("select");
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
      
      const payload = {
        ...spotForm,
        latitude: spotForm.latitude ? parseFloat(spotForm.latitude) : null,
        longitude: spotForm.longitude ? parseFloat(spotForm.longitude) : null,
      };
      
      const res = await fetch(url, {
        method: editingSpot ? "PUT" : "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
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
      latitude: "",
      longitude: "",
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
      latitude: spot.latitude?.toString() || "",
      longitude: spot.longitude?.toString() || "",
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
        {!hasActiveSubscription && (
          <Card className="mb-6 border-primary/50 bg-primary/5">
            <CardContent className="py-4">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">無料プランをご利用中</p>
                    <p className="text-sm text-muted-foreground">プロプランにアップグレードして、店舗・メニューを公開しましょう</p>
                  </div>
                </div>
                <Link href="/owner/subscribe">
                  <Button className="gap-2" data-testid="button-upgrade">
                    <Lock className="h-4 w-4" />
                    プロプランにアップグレード
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="mb-6">
          <h1 className="text-2xl font-bold">こんにちは、{ownerData?.displayName}さん</h1>
          <p className="text-muted-foreground">店舗とメニューを管理できます</p>
        </div>

        {/* インサイトサマリーカード */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              パフォーマンス概要
            </h2>
            {hasActiveSubscription && (
              <span className="text-sm text-muted-foreground">過去{insightsDays}日間</span>
            )}
          </div>
          
          {hasActiveSubscription ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <Eye className="h-4 w-4" />
                    <span className="text-sm">閲覧数</span>
                  </div>
                  <p className="text-2xl font-bold" data-testid="text-total-views">
                    {insightsLoading ? "..." : (insights?.totalViews || 0).toLocaleString()}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <Heart className="h-4 w-4" />
                    <span className="text-sm">お気に入り</span>
                  </div>
                  <p className="text-2xl font-bold" data-testid="text-total-favorites">
                    {insightsLoading ? "..." : (insights?.totalFavorites || 0).toLocaleString()}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <MapPinCheck className="h-4 w-4" />
                    <span className="text-sm">訪問済み</span>
                  </div>
                  <p className="text-2xl font-bold" data-testid="text-total-visited">
                    {insightsLoading ? "..." : (insights?.totalVisited || 0).toLocaleString()}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <Store className="h-4 w-4" />
                    <span className="text-sm">登録店舗</span>
                  </div>
                  <p className="text-2xl font-bold" data-testid="text-total-spots">
                    {spots.length}
                  </p>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card className="relative overflow-hidden">
              <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-10 flex items-center justify-center">
                <div className="text-center p-4">
                  <Lock className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="font-medium mb-1">インサイトはプロプラン限定</p>
                  <p className="text-sm text-muted-foreground mb-3">アクセス分析で店舗の成長を確認しましょう</p>
                  <Link href="/owner/subscribe">
                    <Button size="sm" className="gap-2" data-testid="button-upgrade-insights-summary">
                      <Sparkles className="h-4 w-4" />
                      アップグレード
                    </Button>
                  </Link>
                </div>
              </div>
              <CardContent className="pt-4 pb-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 opacity-50">
                  <div>
                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                      <Eye className="h-4 w-4" />
                      <span className="text-sm">閲覧数</span>
                    </div>
                    <p className="text-2xl font-bold">---</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                      <Heart className="h-4 w-4" />
                      <span className="text-sm">お気に入り</span>
                    </div>
                    <p className="text-2xl font-bold">---</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                      <MapPinCheck className="h-4 w-4" />
                      <span className="text-sm">訪問済み</span>
                    </div>
                    <p className="text-2xl font-bold">---</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                      <Store className="h-4 w-4" />
                      <span className="text-sm">登録店舗</span>
                    </div>
                    <p className="text-2xl font-bold">{spots.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <Tabs defaultValue="spots">
          <TabsList className="mb-4 flex-wrap gap-1">
            <TabsTrigger value="spots">店舗</TabsTrigger>
            <TabsTrigger value="menus">メニュー</TabsTrigger>
            <TabsTrigger value="events" className="gap-1">
              <Image className="h-4 w-4" />
              イベント
            </TabsTrigger>
            <TabsTrigger value="features" className="gap-1">
              <Sparkles className="h-4 w-4" />
              特集応募
            </TabsTrigger>
            <TabsTrigger value="insights" className="gap-1">
              <BarChart3 className="h-4 w-4" />
              インサイト
            </TabsTrigger>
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
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>緯度（マップ表示用）</Label>
                        <Input
                          type="number"
                          step="any"
                          value={spotForm.latitude}
                          onChange={(e) => setSpotForm({ ...spotForm, latitude: e.target.value })}
                          placeholder="35.6762"
                          data-testid="input-spot-latitude"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>経度（マップ表示用）</Label>
                        <Input
                          type="number"
                          step="any"
                          value={spotForm.longitude}
                          onChange={(e) => setSpotForm({ ...spotForm, longitude: e.target.value })}
                          placeholder="139.6503"
                          data-testid="input-spot-longitude"
                        />
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Google Mapsで店舗を検索し、URLから座標をコピーできます（例: @35.6762,139.6503）
                    </p>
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
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold truncate">{spot.name}</h3>
                            {spot.isPublished ? (
                              <Badge variant="default" className="text-xs gap-1">
                                <Globe className="h-3 w-3" />
                                公開中
                              </Badge>
                            ) : (
                              <Badge variant="secondary" className="text-xs gap-1">
                                <GlobeLock className="h-3 w-3" />
                                下書き
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{spot.location}</p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {(spot.aesthetics || []).slice(0, 3).map((a) => (
                              <span key={a} className="text-xs bg-muted px-2 py-0.5 rounded">
                                {aestheticOptions.find(o => o.value === a)?.label || a}
                              </span>
                            ))}
                          </div>
                          <div className="flex gap-2 mt-2">
                            {spot.isPublished ? (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleUnpublishSpot(spot.id)}
                                data-testid={`button-unpublish-spot-${spot.id}`}
                              >
                                非公開にする
                              </Button>
                            ) : (
                              <Button
                                variant="default"
                                size="sm"
                                onClick={() => handlePublishSpot(spot.id)}
                                className="gap-1"
                                data-testid={`button-publish-spot-${spot.id}`}
                              >
                                {!hasActiveSubscription && <Lock className="h-3 w-3" />}
                                公開する
                              </Button>
                            )}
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
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold">{menu.name}</h3>
                          {menu.isPublished ? (
                            <Badge variant="default" className="text-xs gap-1">
                              <Globe className="h-3 w-3" />
                              公開中
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="text-xs gap-1">
                              <GlobeLock className="h-3 w-3" />
                              下書き
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{spot?.name}</p>
                        <p className="text-primary font-medium mt-1">¥{menu.price.toLocaleString()}</p>
                        <div className="flex items-center justify-between mt-3">
                          <div>
                            {menu.isPublished ? (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleUnpublishMenu(menu.id)}
                                data-testid={`button-unpublish-menu-${menu.id}`}
                              >
                                非公開にする
                              </Button>
                            ) : (
                              <Button
                                variant="default"
                                size="sm"
                                onClick={() => handlePublishMenu(menu.id)}
                                className="gap-1"
                                data-testid={`button-publish-menu-${menu.id}`}
                              >
                                {!hasActiveSubscription && <Lock className="h-3 w-3" />}
                                公開する
                              </Button>
                            )}
                          </div>
                          <div className="flex gap-1">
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
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="events">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">イベント ({myEvents.length})</h2>
              <Dialog open={isEventDialogOpen} onOpenChange={(open) => {
                setIsEventDialogOpen(open);
                if (!open) resetEventForm();
              }}>
                <DialogTrigger asChild>
                  <Button className="gap-2" data-testid="button-add-event">
                    <Plus className="h-4 w-4" />
                    イベントを作成
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>
                      {editingEvent ? "イベントを編集" : 
                       eventTemplateStep === "select" ? "テンプレートを選択" : "イベント情報を入力"}
                    </DialogTitle>
                    <DialogDescription>
                      {eventTemplateStep === "select" 
                        ? "イベントの種類を選んでください" 
                        : "イベント情報を入力してください（投稿料: ¥30,000）"}
                    </DialogDescription>
                  </DialogHeader>

                  {eventTemplateStep === "select" && !editingEvent ? (
                    <div className="space-y-3">
                      <Card 
                        className="hover-elevate border-2 transition-colors"
                        data-testid="template-seasonal"
                      >
                        <CardContent className="py-4">
                          <div 
                            className="flex items-start gap-3 cursor-pointer"
                            onClick={() => {
                              setEventForm({ ...eventForm, templateType: "seasonal" });
                              setEventTemplateStep("form");
                            }}
                          >
                            <div className="p-2 rounded-md bg-orange-100 dark:bg-orange-900/30">
                              <Sparkles className="h-5 w-5 text-orange-600" />
                            </div>
                            <div className="flex-1">
                              <p className="font-medium">限定メニュー発売</p>
                              <p className="text-sm text-muted-foreground">季節限定・新メニューの告知に最適</p>
                            </div>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="mt-2 w-full text-muted-foreground"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewTemplate("seasonal");
                            }}
                            data-testid="button-preview-seasonal"
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            完成イメージを見る
                          </Button>
                        </CardContent>
                      </Card>
                      
                      <Card 
                        className="hover-elevate border-2 transition-colors"
                        data-testid="template-workshop"
                      >
                        <CardContent className="py-4">
                          <div 
                            className="flex items-start gap-3 cursor-pointer"
                            onClick={() => {
                              setEventForm({ ...eventForm, templateType: "workshop" });
                              setEventTemplateStep("form");
                            }}
                          >
                            <div className="p-2 rounded-md bg-blue-100 dark:bg-blue-900/30">
                              <Users className="h-5 w-5 text-blue-600" />
                            </div>
                            <div className="flex-1">
                              <p className="font-medium">ワークショップ・体験</p>
                              <p className="text-sm text-muted-foreground">ラテアート教室、ハンドドリップ講座などに</p>
                            </div>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="mt-2 w-full text-muted-foreground"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewTemplate("workshop");
                            }}
                            data-testid="button-preview-workshop"
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            完成イメージを見る
                          </Button>
                        </CardContent>
                      </Card>
                      
                      <Card 
                        className="hover-elevate border-2 transition-colors"
                        data-testid="template-collaboration"
                      >
                        <CardContent className="py-4">
                          <div 
                            className="flex items-start gap-3 cursor-pointer"
                            onClick={() => {
                              setEventForm({ ...eventForm, templateType: "collaboration" });
                              setEventTemplateStep("form");
                            }}
                          >
                            <div className="p-2 rounded-md bg-purple-100 dark:bg-purple-900/30">
                              <Heart className="h-5 w-5 text-purple-600" />
                            </div>
                            <div className="flex-1">
                              <p className="font-medium">コラボ・ポップアップ</p>
                              <p className="text-sm text-muted-foreground">他ブランドとのコラボイベントに</p>
                            </div>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="mt-2 w-full text-muted-foreground"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewTemplate("collaboration");
                            }}
                            data-testid="button-preview-collaboration"
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            完成イメージを見る
                          </Button>
                        </CardContent>
                      </Card>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {!editingEvent && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => setEventTemplateStep("select")}
                          className="gap-1"
                        >
                          <ChevronLeft className="h-4 w-4" />
                          テンプレートを変更
                        </Button>
                      )}
                      
                      <Badge variant="outline" className="mb-2">
                        {eventForm.templateType === "seasonal" ? "限定メニュー発売" :
                         eventForm.templateType === "workshop" ? "ワークショップ・体験" : "コラボ・ポップアップ"}
                      </Badge>

                      <div>
                        <Label>開催店舗 *</Label>
                        <Select value={eventForm.spotId} onValueChange={(v) => setEventForm({ ...eventForm, spotId: v })}>
                          <SelectTrigger data-testid="select-event-spot">
                            <SelectValue placeholder="店舗を選択" />
                          </SelectTrigger>
                          <SelectContent>
                            {spots.map((s) => (
                              <SelectItem key={s.id} value={s.id}>
                                {s.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label>メイン画像 *</Label>
                        <input
                          type="file"
                          accept="image/*"
                          ref={mainImageInputRef}
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const result = await uploadFile(file);
                              if (result) {
                                setEventForm({ ...eventForm, imageUrl: result.objectPath });
                              }
                            }
                          }}
                          data-testid="input-event-image-file"
                        />
                        {eventForm.imageUrl ? (
                          <div className="relative w-full h-40 rounded-lg overflow-hidden border mt-2">
                            <img 
                              src={eventForm.imageUrl.startsWith('/objects/') ? eventForm.imageUrl : eventForm.imageUrl}
                              alt="メイン画像"
                              className="w-full h-full object-cover"
                            />
                            <Button
                              type="button"
                              variant="secondary"
                              size="icon"
                              className="absolute top-2 right-2"
                              onClick={() => setEventForm({ ...eventForm, imageUrl: "" })}
                              data-testid="button-remove-main-image"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ) : (
                          <Button
                            type="button"
                            variant="outline"
                            className="w-full h-32 mt-2 flex flex-col gap-2"
                            onClick={() => mainImageInputRef.current?.click()}
                            disabled={isUploadingFile}
                            data-testid="button-upload-main-image"
                          >
                            {isUploadingFile ? (
                              <>
                                <Loader2 className="h-6 w-6 animate-spin" />
                                <span>アップロード中...</span>
                              </>
                            ) : (
                              <>
                                <Upload className="h-6 w-6" />
                                <span>画像を選択</span>
                              </>
                            )}
                          </Button>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <Label>追加画像（最大5枚）</Label>
                          <span className="text-sm text-muted-foreground">{eventForm.galleryImages.length}/5</span>
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          ref={galleryImageInputRef}
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (file && eventForm.galleryImages.length < 5) {
                              const result = await uploadFile(file);
                              if (result) {
                                setEventForm({ ...eventForm, galleryImages: [...eventForm.galleryImages, result.objectPath] });
                              }
                            }
                          }}
                          data-testid="input-gallery-image-file"
                        />
                        
                        <div className="grid grid-cols-3 gap-2">
                          {eventForm.galleryImages.map((url, index) => (
                            <div key={index} className="relative aspect-square rounded-md overflow-hidden border">
                              <img 
                                src={url}
                                alt={`Gallery ${index + 1}`}
                                className="w-full h-full object-cover"
                              />
                              <Button
                                type="button"
                                variant="secondary"
                                size="icon"
                                className="absolute top-1 right-1 h-6 w-6"
                                onClick={() => {
                                  const newImages = eventForm.galleryImages.filter((_, i) => i !== index);
                                  setEventForm({ ...eventForm, galleryImages: newImages });
                                }}
                                data-testid={`button-remove-gallery-image-${index}`}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          ))}
                          {eventForm.galleryImages.length < 5 && (
                            <Button
                              type="button"
                              variant="outline"
                              className="aspect-square flex flex-col gap-1"
                              onClick={() => galleryImageInputRef.current?.click()}
                              disabled={isUploadingFile}
                              data-testid="button-add-gallery-image"
                            >
                              {isUploadingFile ? (
                                <Loader2 className="h-5 w-5 animate-spin" />
                              ) : (
                                <>
                                  <Plus className="h-5 w-5" />
                                  <span className="text-xs">追加</span>
                                </>
                              )}
                            </Button>
                          )}
                        </div>
                      </div>

                      <div>
                        <Label>イベント名 *</Label>
                        <Input
                          value={eventForm.title}
                          onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                          placeholder={
                            eventForm.templateType === "seasonal" ? "冬の限定ストロベリーフェア" :
                            eventForm.templateType === "workshop" ? "初心者向けラテアート教室" :
                            "〇〇 × △△ コラボカフェ"
                          }
                          data-testid="input-event-title"
                        />
                      </div>

                      <div>
                        <Label>サブタイトル</Label>
                        <Input
                          value={eventForm.subtitle}
                          onChange={(e) => setEventForm({ ...eventForm, subtitle: e.target.value })}
                          placeholder="期間限定で登場！"
                          data-testid="input-event-subtitle"
                        />
                      </div>

                      <div>
                        <Label>説明 *</Label>
                        <Textarea
                          value={eventForm.description}
                          onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                          placeholder="イベントの詳細を入力してください"
                          data-testid="input-event-description"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>開始日</Label>
                          <Input
                            type="date"
                            value={eventForm.eventDate}
                            onChange={(e) => setEventForm({ ...eventForm, eventDate: e.target.value })}
                            data-testid="input-event-start-date"
                          />
                        </div>
                        <div>
                          <Label>終了日</Label>
                          <Input
                            type="date"
                            value={eventForm.endDate}
                            onChange={(e) => setEventForm({ ...eventForm, endDate: e.target.value })}
                            data-testid="input-event-end-date"
                          />
                        </div>
                      </div>

                      <div>
                        <Label>料金・参加費</Label>
                        <Input
                          value={eventForm.entryFee}
                          onChange={(e) => setEventForm({ ...eventForm, entryFee: e.target.value })}
                          placeholder={eventForm.templateType === "workshop" ? "¥3,500（ドリンク付き）" : "入場無料"}
                          data-testid="input-event-entry-fee"
                        />
                      </div>

                      {eventForm.templateType === "seasonal" && (
                        <>
                          <div>
                            <Label>おすすめの飲み方</Label>
                            <Textarea
                              value={eventForm.recommendedWay}
                              onChange={(e) => setEventForm({ ...eventForm, recommendedWay: e.target.value })}
                              placeholder="まずはそのまま一口。香りを楽しんでから、よく混ぜてお飲みください。"
                              data-testid="input-event-recommended-way"
                            />
                          </div>
                          <div>
                            <Label>こだわりポイント</Label>
                            <Textarea
                              value={eventForm.specialFeatures}
                              onChange={(e) => setEventForm({ ...eventForm, specialFeatures: e.target.value })}
                              placeholder="厳選された国産素材を使用。着色料不使用で自然な色合いを表現。"
                              data-testid="input-event-special-features"
                            />
                          </div>
                        </>
                      )}

                      {eventForm.templateType === "workshop" && (
                        <>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label>定員</Label>
                              <Input
                                type="number"
                                value={eventForm.capacity}
                                onChange={(e) => setEventForm({ ...eventForm, capacity: e.target.value })}
                                placeholder="8"
                                data-testid="input-event-capacity"
                              />
                            </div>
                            <div>
                              <Label>予約方法</Label>
                              <Input
                                value={eventForm.bookingMethod}
                                onChange={(e) => setEventForm({ ...eventForm, bookingMethod: e.target.value })}
                                placeholder="InstagramのDMにて"
                                data-testid="input-event-booking"
                              />
                            </div>
                          </div>
                          <div>
                            <Label>講師名</Label>
                            <Input
                              value={eventForm.instructorName}
                              onChange={(e) => setEventForm({ ...eventForm, instructorName: e.target.value })}
                              placeholder="田中 花子"
                              data-testid="input-event-instructor-name"
                            />
                          </div>
                          <div>
                            <Label>講師紹介</Label>
                            <Textarea
                              value={eventForm.instructorBio}
                              onChange={(e) => setEventForm({ ...eventForm, instructorBio: e.target.value })}
                              placeholder="バリスタ歴10年。JBC優勝経験あり。"
                              data-testid="input-event-instructor-bio"
                            />
                          </div>
                        </>
                      )}

                      {eventForm.templateType === "collaboration" && (
                        <>
                          <div>
                            <Label>コラボ相手名</Label>
                            <Input
                              value={eventForm.partnerName}
                              onChange={(e) => setEventForm({ ...eventForm, partnerName: e.target.value })}
                              placeholder="〇〇ブランド"
                              data-testid="input-event-partner-name"
                            />
                          </div>
                          <div>
                            <Label>コラボ相手紹介</Label>
                            <Textarea
                              value={eventForm.partnerDescription}
                              onChange={(e) => setEventForm({ ...eventForm, partnerDescription: e.target.value })}
                              placeholder="人気アパレルブランド。..."
                              data-testid="input-event-partner-description"
                            />
                          </div>
                          <div>
                            <Label>コラボ相手ロゴURL</Label>
                            <Input
                              value={eventForm.partnerLogoUrl}
                              onChange={(e) => setEventForm({ ...eventForm, partnerLogoUrl: e.target.value })}
                              placeholder="https://..."
                              data-testid="input-event-partner-logo"
                            />
                          </div>
                        </>
                      )}

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>ボタンテキスト</Label>
                          <Input
                            value={eventForm.ctaText}
                            onChange={(e) => setEventForm({ ...eventForm, ctaText: e.target.value })}
                            placeholder="予約する"
                            data-testid="input-event-cta-text"
                          />
                        </div>
                        <div>
                          <Label>ボタンリンク</Label>
                          <Input
                            value={eventForm.ctaUrl}
                            onChange={(e) => setEventForm({ ...eventForm, ctaUrl: e.target.value })}
                            placeholder="https://..."
                            data-testid="input-event-cta-url"
                          />
                        </div>
                      </div>

                      <Button
                        className="w-full"
                        onClick={handleSaveEvent}
                        disabled={!eventForm.spotId || !eventForm.title || !eventForm.description || !eventForm.imageUrl}
                        data-testid="button-save-event"
                      >
                        {editingEvent ? "更新" : "作成（¥30,000）"}
                      </Button>
                    </div>
                  )}
                </DialogContent>
              </Dialog>
            </div>

            {myEvents.length > 0 ? (
              <div className="space-y-3">
                {myEvents.map((event) => (
                  <Card key={event.id}>
                    <CardContent className="py-4">
                      <div className="flex gap-4">
                        <img
                          src={event.imageUrl}
                          alt={event.title}
                          className="w-20 h-20 rounded-lg object-cover"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{event.title}</p>
                            {event.isPublished ? (
                              <Badge>公開中</Badge>
                            ) : event.isPaid ? (
                              <Badge variant="secondary">支払済・公開待ち</Badge>
                            ) : (
                              <Badge variant="outline">下書き</Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{event.spotName}</p>
                          <p className="text-sm text-muted-foreground line-clamp-1">{event.description}</p>
                          {event.eventDate && (
                            <p className="text-xs text-muted-foreground">
                              {new Date(event.eventDate).toLocaleDateString("ja-JP")}
                              {event.endDate && ` 〜 ${new Date(event.endDate).toLocaleDateString("ja-JP")}`}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setEditingEvent(event);
                              setEventTemplateStep("form");
                              setEventForm({
                                spotId: event.spotId,
                                templateType: (event.templateType as EventTemplateType) || "seasonal",
                                title: event.title,
                                subtitle: event.subtitle || "",
                                description: event.description,
                                imageUrl: event.imageUrl,
                                galleryImages: event.galleryImages || [],
                                eventDate: event.eventDate ? event.eventDate.split("T")[0] : "",
                                endDate: event.endDate ? event.endDate.split("T")[0] : "",
                                entryFee: event.entryFee || "",
                                ctaText: event.ctaText || "",
                                ctaUrl: event.ctaUrl || "",
                                menuItems: event.menuItems ? JSON.parse(event.menuItems) : [],
                                capacity: event.capacity?.toString() || "",
                                bookingMethod: event.bookingMethod || "",
                                instructorName: event.instructorName || "",
                                instructorBio: event.instructorBio || "",
                                recommendedWay: event.recommendedWay || "",
                                specialFeatures: event.specialFeatures || "",
                                partnerName: event.partnerName || "",
                                partnerDescription: event.partnerDescription || "",
                                partnerLogoUrl: event.partnerLogoUrl || "",
                              });
                              setIsEventDialogOpen(true);
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteEvent(event.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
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
                  <Image className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>イベントがありません</p>
                  <p className="text-sm mt-2">イベントを作成して、ユーザーにお店をアピールしましょう</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="features">
            {!hasActiveSubscription ? (
              <Card>
                <CardContent className="py-16 text-center">
                  <Lock className="h-16 w-16 mx-auto mb-6 text-muted-foreground/50" />
                  <h3 className="text-xl font-semibold mb-2">特集応募はプロプラン限定</h3>
                  <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                    プロプランにアップグレードすると、Snaptrip公式インスタグラムへの掲載に応募できます。
                  </p>
                  <Link href="/owner/subscribe">
                    <Button className="gap-2" data-testid="button-upgrade-features">
                      <Sparkles className="h-4 w-4" />
                      プロプランにアップグレード
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="mb-6">
                  <h2 className="text-lg font-semibold mb-1">特集キャンペーン</h2>
                  <p className="text-sm text-muted-foreground">募集中の特集に応募して、Snaptrip公式インスタグラムに掲載されるチャンス！（掲載後 ¥30,000）</p>
                </div>

                <Dialog open={isFeatureDialogOpen} onOpenChange={(open) => {
                  setIsFeatureDialogOpen(open);
                  if (!open) {
                    setSelectedCampaign(null);
                    setFeatureForm({ spotId: "", message: "", photos: [] });
                  }
                }}>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>「{selectedCampaign?.title}」に応募</DialogTitle>
                      <DialogDescription>
                        {selectedCampaign?.description || "掲載する店舗を選択して応募してください。選出後、掲載完了時に¥30,000のお支払いとなります。"}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label>店舗を選択 *</Label>
                        <Select
                          value={featureForm.spotId}
                          onValueChange={(value) => setFeatureForm({ ...featureForm, spotId: value })}
                        >
                          <SelectTrigger data-testid="select-feature-spot">
                            <SelectValue placeholder="店舗を選択" />
                          </SelectTrigger>
                          <SelectContent>
                            {spots.filter(s => s.isPublished).map((spot) => (
                              <SelectItem key={spot.id} value={spot.id}>
                                {spot.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {spots.filter(s => s.isPublished).length === 0 && (
                          <p className="text-xs text-muted-foreground">公開済みの店舗がありません。先に店舗を公開してください。</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label>アピールポイント（任意）</Label>
                        <Textarea
                          value={featureForm.message}
                          onChange={(e) => setFeatureForm({ ...featureForm, message: e.target.value })}
                          placeholder="お店の特徴やアピールしたいポイントを記入してください"
                          data-testid="input-feature-message"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>写真URL（最大{selectedCampaign?.maxPhotos || 3}枚）</Label>
                        {featureForm.photos.map((photo, i) => (
                          <div key={i} className="flex gap-2">
                            <Input
                              value={photo}
                              onChange={(e) => {
                                const newPhotos = [...featureForm.photos];
                                newPhotos[i] = e.target.value;
                                setFeatureForm({ ...featureForm, photos: newPhotos });
                              }}
                              placeholder="https://..."
                            />
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                const newPhotos = featureForm.photos.filter((_, idx) => idx !== i);
                                setFeatureForm({ ...featureForm, photos: newPhotos });
                              }}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                        {featureForm.photos.length < (selectedCampaign?.maxPhotos || 3) && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setFeatureForm({ ...featureForm, photos: [...featureForm.photos, ""] })}
                          >
                            <Plus className="h-4 w-4 mr-1" />
                            写真を追加
                          </Button>
                        )}
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setIsFeatureDialogOpen(false)}>
                        キャンセル
                      </Button>
                      <Button
                        onClick={handleApplyFeature}
                        disabled={!featureForm.spotId}
                        data-testid="button-submit-feature"
                      >
                        応募する
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>

                {featureCampaigns.length > 0 && (
                  <div className="space-y-4 mb-8">
                    <h3 className="font-medium text-muted-foreground">募集中のキャンペーン</h3>
                    <div className="grid gap-4 md:grid-cols-2">
                      {featureCampaigns.map((campaign) => (
                        <Card key={campaign.id} className="overflow-hidden">
                          {campaign.coverImageUrl && (
                            <img
                              src={campaign.coverImageUrl}
                              alt={campaign.title}
                              className="w-full h-32 object-cover"
                            />
                          )}
                          <CardContent className="py-4">
                            <div className="flex items-center gap-2 flex-wrap mb-2">
                              <h4 className="font-medium">{campaign.title}</h4>
                              {campaign.waveNumber && campaign.waveNumber > 1 && (
                                <Badge variant="outline">第{campaign.waveNumber}弾</Badge>
                              )}
                            </div>
                            {campaign.theme && (
                              <p className="text-sm text-muted-foreground mb-2">テーマ: {campaign.theme}</p>
                            )}
                            <p className="text-sm mb-2">
                              残り{campaign.remainingSlots || 0}枠 / 全{campaign.maxSpots}枠
                            </p>
                            <p className="text-sm text-muted-foreground mb-3">
                              料金: ¥{campaign.price.toLocaleString()}（掲載完了後）
                            </p>
                            <Button
                              className="w-full"
                              onClick={() => {
                                setSelectedCampaign(campaign);
                                setIsFeatureDialogOpen(true);
                              }}
                              disabled={(campaign.remainingSlots || 0) <= 0}
                              data-testid={`button-apply-campaign-${campaign.id}`}
                            >
                              {(campaign.remainingSlots || 0) <= 0 ? "定員に達しました" : "この特集に応募する"}
                            </Button>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {featureCampaigns.length === 0 && (
                  <Card className="mb-8">
                    <CardContent className="py-8 text-center text-muted-foreground">
                      <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>現在募集中の特集キャンペーンはありません</p>
                      <p className="text-sm mt-2">新しいキャンペーンが開始されるとここに表示されます</p>
                    </CardContent>
                  </Card>
                )}

                {featureApplications.length > 0 && (
                  <>
                    <h3 className="font-medium text-muted-foreground mb-4">あなたの応募履歴</h3>
                    <div className="space-y-4">
                      {featureApplications.map((app) => (
                        <Card key={app.id}>
                          <CardContent className="py-4">
                            <div className="flex items-start gap-4">
                              {app.photos && app.photos.length > 0 && (
                                <div className="flex gap-2">
                                  {app.photos.slice(0, 2).map((photo, i) => (
                                    <img
                                      key={i}
                                      src={photo}
                                      alt={`応募写真${i + 1}`}
                                      className="w-12 h-12 rounded object-cover"
                                    />
                                  ))}
                                </div>
                              )}
                              <div className="flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <p className="font-medium">{app.spotName || "店舗"}</p>
                                  <Badge variant={
                                    app.status === "selected" ? "default" :
                                    app.status === "completed" ? "secondary" :
                                    app.status === "rejected" ? "destructive" : "outline"
                                  }>
                                    {app.status === "pending" ? "審査中" :
                                     app.status === "selected" ? `選出（${app.slotNumber}枠目）` :
                                     app.status === "completed" ? "掲載完了" :
                                     app.status === "rejected" ? "選外" : app.status}
                                  </Badge>
                                  {app.status === "completed" && !app.isPaid && (
                                    <Badge variant="destructive">支払い待ち</Badge>
                                  )}
                                </div>
                                {app.campaignTitle && (
                                  <p className="text-sm text-muted-foreground">{app.campaignTitle}</p>
                                )}
                                {app.message && (
                                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{app.message}</p>
                                )}
                                <p className="text-xs text-muted-foreground mt-2">
                                  応募日: {new Date(app.createdAt).toLocaleDateString('ja-JP')}
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}
          </TabsContent>

          <TabsContent value="insights">
            {!hasActiveSubscription ? (
              <Card>
                <CardContent className="py-16 text-center">
                  <Lock className="h-16 w-16 mx-auto mb-6 text-muted-foreground/50" />
                  <h3 className="text-xl font-semibold mb-2">インサイトはプロプラン限定</h3>
                  <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                    店舗の閲覧数、お気に入り数、訪問数などの詳細な分析データにアクセスできます。プロプランにアップグレードして、ビジネスを成長させましょう。
                  </p>
                  <Link href="/owner/subscribe">
                    <Button className="gap-2" data-testid="button-upgrade-insights">
                      <Sparkles className="h-4 w-4" />
                      プロプランにアップグレード
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold">アクセス分析</h2>
              <Select
                value={insightsDays.toString()}
                onValueChange={(value) => setInsightsDays(parseInt(value))}
              >
                <SelectTrigger className="w-32" data-testid="select-insights-period">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">過去7日</SelectItem>
                  <SelectItem value="30">過去30日</SelectItem>
                  <SelectItem value="90">過去90日</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {insightsLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
              </div>
            ) : insightsError ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="font-medium">データの読み込みに失敗しました</p>
                  <Button variant="outline" className="mt-4" onClick={() => refetchInsights()}>
                    再試行
                  </Button>
                </CardContent>
              </Card>
            ) : !insights || (insights.totalViews === 0 && insights.totalFavorites === 0) ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="font-medium">まだデータがありません</p>
                  <p className="text-sm mt-1">ユーザーが店舗を閲覧すると、ここにインサイトが表示されます</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                <div className="grid gap-4 md:grid-cols-3">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
                          <Eye className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">閲覧数</p>
                          <p className="text-2xl font-bold" data-testid="text-total-views">{insights.totalViews.toLocaleString()}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900">
                          <Heart className="h-5 w-5 text-red-600 dark:text-red-400" />
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">お気に入り</p>
                          <p className="text-2xl font-bold" data-testid="text-total-favorites">{insights.totalFavorites.toLocaleString()}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900">
                          <MapPinCheck className="h-5 w-5 text-green-600 dark:text-green-400" />
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">訪問済み</p>
                          <p className="text-2xl font-bold" data-testid="text-total-visited">{insights.totalVisited.toLocaleString()}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {insights.dailyTrend.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base flex items-center gap-2">
                        <TrendingUp className="h-4 w-4" />
                        日別トレンド
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={insights.dailyTrend}>
                            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                            <XAxis 
                              dataKey="date" 
                              tick={{ fontSize: 12 }}
                              tickFormatter={(value) => {
                                const date = new Date(value);
                                return `${date.getMonth() + 1}/${date.getDate()}`;
                              }}
                            />
                            <YAxis tick={{ fontSize: 12 }} />
                            <Tooltip 
                              labelFormatter={(value) => {
                                const date = new Date(value);
                                return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
                              }}
                            />
                            <Line 
                              type="monotone" 
                              dataKey="views" 
                              name="閲覧" 
                              stroke="#3b82f6" 
                              strokeWidth={2}
                              dot={false}
                            />
                            <Line 
                              type="monotone" 
                              dataKey="favorites" 
                              name="お気に入り" 
                              stroke="#ef4444" 
                              strokeWidth={2}
                              dot={false}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <div className="grid gap-4 md:grid-cols-2">
                  {insights.spotStats.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                          <Store className="h-4 w-4" />
                          店舗別パフォーマンス
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {insights.spotStats.map((stat) => (
                            <div key={stat.spotId} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                              <span className="font-medium truncate flex-1">{stat.spotName}</span>
                              <div className="flex items-center gap-4 text-sm">
                                <span className="flex items-center gap-1 text-blue-600">
                                  <Eye className="h-3 w-3" />
                                  {stat.views}
                                </span>
                                <span className="flex items-center gap-1 text-red-500">
                                  <Heart className="h-3 w-3" />
                                  {stat.favorites}
                                </span>
                                <span className="flex items-center gap-1 text-green-600">
                                  <MapPinCheck className="h-3 w-3" />
                                  {stat.visited}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {insights.menuStats.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                          <Image className="h-4 w-4" />
                          メニュー別閲覧数
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-48">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={insights.menuStats.slice(0, 5)} layout="vertical">
                              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                              <XAxis type="number" tick={{ fontSize: 12 }} />
                              <YAxis 
                                dataKey="menuName" 
                                type="category" 
                                width={80} 
                                tick={{ fontSize: 11 }}
                              />
                              <Tooltip />
                              <Bar dataKey="views" name="閲覧数" fill="#f97316" radius={4} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {insights.searchQueries.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                          <Search className="h-4 w-4" />
                          人気の検索キーワード
                        </CardTitle>
                        <CardDescription>ユーザーがどんなキーワードで見つけたか</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap gap-2">
                          {insights.searchQueries.map((item, i) => (
                            <span 
                              key={item.query} 
                              className="px-3 py-1 rounded-full text-sm bg-muted"
                            >
                              {item.query} <span className="text-muted-foreground">({item.count})</span>
                            </span>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {insights.aestheticFilters.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          人気の美的フィルター
                        </CardTitle>
                        <CardDescription>どのスタイルで検索されたか</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap gap-2">
                          {insights.aestheticFilters.map((item) => {
                            const label = aestheticOptions.find(o => o.value === item.aesthetic)?.label || item.aesthetic;
                            return (
                              <span 
                                key={item.aesthetic} 
                                className="px-3 py-1 rounded-full text-sm bg-primary/10 text-primary"
                              >
                                {label} <span className="opacity-70">({item.count})</span>
                              </span>
                            );
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>

                {insights.sourceBreakdown.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">流入元</CardTitle>
                      <CardDescription>ユーザーがどこから来たか</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-8">
                        <div className="w-40 h-40">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={insights.sourceBreakdown}
                                dataKey="count"
                                nameKey="source"
                                cx="50%"
                                cy="50%"
                                outerRadius={60}
                                label={({ name, percent }) => `${Math.round(percent * 100)}%`}
                              >
                                {insights.sourceBreakdown.map((_, index) => (
                                  <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                ))}
                              </Pie>
                              <Tooltip />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="flex-1 space-y-2">
                          {insights.sourceBreakdown.map((item, index) => (
                            <div key={item.source} className="flex items-center gap-2">
                              <div 
                                className="w-3 h-3 rounded-full" 
                                style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
                              />
                              <span className="flex-1">{item.source}</span>
                              <span className="text-muted-foreground">{item.count}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
              </>
            )}
          </TabsContent>
        </Tabs>
      </main>

      <Dialog open={previewTemplate !== null} onOpenChange={(open) => !open && setPreviewTemplate(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          {previewTemplate && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  {previewTemplate === "seasonal" && <Sparkles className="h-5 w-5 text-orange-600" />}
                  {previewTemplate === "workshop" && <Users className="h-5 w-5 text-blue-600" />}
                  {previewTemplate === "collaboration" && <Heart className="h-5 w-5 text-purple-600" />}
                  {previewTemplate === "seasonal" ? "限定メニュー発売" :
                   previewTemplate === "workshop" ? "ワークショップ・体験" : "コラボ・ポップアップ"}
                  の完成イメージ
                </DialogTitle>
                <DialogDescription>
                  ユーザーに表示されるイベント詳細のサンプルです
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="relative rounded-lg overflow-hidden">
                  <img 
                    src={templatePreviews[previewTemplate].imageUrl} 
                    alt={templatePreviews[previewTemplate].title}
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute top-2 left-2">
                    <Badge className={`gap-1 border-0 ${
                      previewTemplate === "seasonal" ? "bg-orange-100 text-orange-700" :
                      previewTemplate === "workshop" ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"
                    }`}>
                      {previewTemplate === "seasonal" && <Sparkles className="h-3 w-3" />}
                      {previewTemplate === "workshop" && <Users className="h-3 w-3" />}
                      {previewTemplate === "collaboration" && <Heart className="h-3 w-3" />}
                      {previewTemplate === "seasonal" ? "限定メニュー" :
                       previewTemplate === "workshop" ? "ワークショップ" : "コラボ"}
                    </Badge>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold">{templatePreviews[previewTemplate].title}</h3>
                  <p className="text-muted-foreground">{templatePreviews[previewTemplate].subtitle}</p>
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Store className="h-4 w-4" />
                  <span>サンプルカフェ</span>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <Image className="h-4 w-4 text-muted-foreground" />
                  <span>
                    {new Date(templatePreviews[previewTemplate].eventDate).toLocaleDateString("ja-JP", { year: "numeric", month: "long", day: "numeric" })}
                    {templatePreviews[previewTemplate].eventDate !== templatePreviews[previewTemplate].endDate && 
                      ` 〜 ${new Date(templatePreviews[previewTemplate].endDate).toLocaleDateString("ja-JP", { month: "long", day: "numeric" })}`}
                  </span>
                </div>

                <p className="text-sm leading-relaxed">{templatePreviews[previewTemplate].description}</p>

                {templatePreviews[previewTemplate].menuItems && (
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">メニュー</h4>
                    <div className="space-y-2">
                      {templatePreviews[previewTemplate].menuItems!.map((item, i) => (
                        <div key={i} className="flex justify-between items-start p-2 rounded-md bg-muted/50">
                          <div>
                            <p className="font-medium text-sm">{item.name}</p>
                            <p className="text-xs text-muted-foreground">{item.description}</p>
                          </div>
                          <span className="text-sm font-medium">¥{item.price.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {previewTemplate === "seasonal" && (
                  <div className="space-y-3">
                    <div className="p-3 rounded-md border">
                      <p className="text-xs text-muted-foreground mb-1">おすすめの飲み方</p>
                      <p className="text-sm">{templatePreviews.seasonal.recommendedWay}</p>
                    </div>
                    <div className="p-3 rounded-md border">
                      <p className="text-xs text-muted-foreground mb-1">こだわりポイント</p>
                      <p className="text-sm">{templatePreviews.seasonal.specialFeatures}</p>
                    </div>
                  </div>
                )}

                {previewTemplate === "workshop" && (
                  <>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="p-3 rounded-md bg-muted/50">
                        <p className="text-xs text-muted-foreground">参加費</p>
                        <p className="font-medium">{templatePreviews.workshop.entryFee}</p>
                      </div>
                      <div className="p-3 rounded-md bg-muted/50">
                        <p className="text-xs text-muted-foreground">定員</p>
                        <p className="font-medium">{templatePreviews.workshop.capacity}名</p>
                      </div>
                    </div>
                    <div className="p-3 rounded-md bg-muted/50">
                      <p className="text-xs text-muted-foreground mb-1">予約方法</p>
                      <p className="text-sm">{templatePreviews.workshop.bookingMethod}</p>
                    </div>
                    <div className="p-3 rounded-md border">
                      <p className="text-xs text-muted-foreground mb-1">講師</p>
                      <p className="font-medium">{templatePreviews.workshop.instructorName}</p>
                      <p className="text-sm text-muted-foreground mt-1">{templatePreviews.workshop.instructorBio}</p>
                    </div>
                  </>
                )}

                {previewTemplate === "collaboration" && (
                  <div className="p-3 rounded-md border">
                    <p className="text-xs text-muted-foreground mb-1">コラボパートナー</p>
                    <p className="font-medium">{templatePreviews.collaboration.partnerName}</p>
                    <p className="text-sm text-muted-foreground mt-1">{templatePreviews.collaboration.partnerDescription}</p>
                  </div>
                )}
              </div>

              <div className="flex gap-2 mt-4">
                <Button 
                  className="flex-1"
                  onClick={() => {
                    setEventForm({ ...eventForm, templateType: previewTemplate });
                    setPreviewTemplate(null);
                    setEventTemplateStep("form");
                  }}
                >
                  このテンプレートで作成
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => setPreviewTemplate(null)}
                >
                  閉じる
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
