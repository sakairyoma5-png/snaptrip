import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Store, ArrowLeft, Check, CreditCard, Sparkles, X } from "lucide-react";

interface StripeProduct {
  id: string;
  name: string;
  description: string;
  prices: {
    id: string;
    unit_amount: number;
    currency: string;
    recurring: { interval: string } | null;
  }[];
}

export function OwnerSubscribePage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [products, setProducts] = useState<StripeProduct[]>([]);
  const [ownerData, setOwnerData] = useState<any>(null);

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
      
      if (parsed.subscriptionStatus === "active") {
        setLocation("/owner/dashboard");
        return;
      }
    }

    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/stripe/products");
      const data = await res.json();
      setProducts(data.data || []);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const handleSubscribe = async (priceId: string) => {
    setIsLoading(true);
    const token = localStorage.getItem("ownerToken");

    try {
      const res = await fetch("/api/owner/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ priceId }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "決済の開始に失敗しました");
      }

      window.location.href = data.url;
    } catch (error: any) {
      toast({
        title: "エラー",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const freeFeatures = [
    { name: "店舗情報の登録・編集", included: true },
    { name: "メニューの登録（写真付き）", included: true },
    { name: "下書きとして保存", included: true },
    { name: "店舗・メニューの公開", included: false },
    { name: "映えランキングへの掲載", included: false },
    { name: "インサイト・分析データ", included: false },
  ];

  const proFeatures = [
    { name: "店舗情報の登録・編集", included: true },
    { name: "メニューの登録（写真付き）", included: true },
    { name: "下書きとして保存", included: true },
    { name: "店舗・メニューの公開", included: true },
    { name: "映えランキングへの掲載", included: true },
    { name: "インサイト・分析データ", included: true },
    { name: "AIによる美的分析と露出", included: true },
    { name: "サポート対応", included: true },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <Link href="/owner/login">
          <Button variant="ghost" size="sm" className="mb-4 gap-2">
            <ArrowLeft className="h-4 w-4" />
            戻る
          </Button>
        </Link>

        <div className="text-center mb-8">
          <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit mb-4">
            <Sparkles className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Snaptrip 店舗プラン</h1>
          <p className="text-muted-foreground">
            お店をSnaptripに掲載して、Z世代のお客様にアピールしましょう
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Store className="h-5 w-5" />
                無料プラン
              </CardTitle>
              <CardDescription>
                まずは無料で店舗情報を登録・管理
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-6">
                <span className="text-4xl font-bold">¥0</span>
                <span className="text-muted-foreground">/月</span>
              </div>
              
              <ul className="space-y-3 mb-6">
                {freeFeatures.map((feature, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    {feature.included ? (
                      <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                    ) : (
                      <X className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    )}
                    <span className={feature.included ? "" : "text-muted-foreground"}>{feature.name}</span>
                  </li>
                ))}
              </ul>

              <Link href="/owner/dashboard">
                <Button
                  className="w-full"
                  size="lg"
                  variant="outline"
                  data-testid="button-go-to-dashboard"
                >
                  ダッシュボードへ
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-primary">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  プロプラン
                </CardTitle>
                <span className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded-full">おすすめ</span>
              </div>
              <CardDescription>
                店舗を公開してお客様にアピール
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-6">
                <span className="text-4xl font-bold">¥10,000</span>
                <span className="text-muted-foreground">/月</span>
              </div>
              
              <ul className="space-y-3 mb-6">
                {proFeatures.map((feature, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                    {feature.name}
                  </li>
                ))}
              </ul>

              <Button
                className="w-full gap-2"
                size="lg"
                onClick={() => {
                  const product = products.find(p => p.prices.length > 0);
                  if (product) {
                    handleSubscribe(product.prices[0].id);
                  }
                }}
                disabled={isLoading || products.length === 0}
                data-testid="button-subscribe"
              >
                <CreditCard className="h-4 w-4" />
                {isLoading ? "処理中..." : "今すぐ登録"}
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-muted/50 mb-8">
          <CardHeader>
            <CardTitle>なぜSnaptripに掲載？</CardTitle>
          </CardHeader>
          <CardContent className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-1">Z世代へのリーチ</h4>
              <p className="text-sm text-muted-foreground">
                Snaptripは写真映えを重視するZ世代ユーザー向けのアプリです。
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-1">AI美的分析</h4>
              <p className="text-sm text-muted-foreground">
                AIがお店の雰囲気を分析し、好みに合うユーザーにマッチングします。
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-1">映えランキング</h4>
              <p className="text-sm text-muted-foreground">
                ランキング上位のお店は多くのユーザーの目に留まります。
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-1">簡単な管理</h4>
              <p className="text-sm text-muted-foreground">
                店舗情報やメニューの更新がスマホから簡単にできます。
              </p>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground">
          ご不明な点がございましたら、お問い合わせください。
          <br />
          いつでもキャンセル可能です。
        </p>
      </div>
    </div>
  );
}
