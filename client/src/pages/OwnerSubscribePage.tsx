import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Store, ArrowLeft, Check, CreditCard, Sparkles } from "lucide-react";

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

  const features = [
    "店舗情報の登録・編集",
    "メニューの登録（写真付き）",
    "映えランキングへの掲載",
    "AIによる美的分析と露出",
    "お気に入り・訪問データの確認",
    "サポート対応",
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
          <Card className="border-primary">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Store className="h-5 w-5" />
                月額プラン
              </CardTitle>
              <CardDescription>
                店舗を管理するためのすべての機能が含まれています
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-6">
                <span className="text-4xl font-bold">¥10,000</span>
                <span className="text-muted-foreground">/月</span>
              </div>
              
              <ul className="space-y-3 mb-6">
                {features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                    {feature}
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

          <Card className="bg-muted/50">
            <CardHeader>
              <CardTitle>なぜSnaptripに掲載？</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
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
        </div>

        <p className="text-center text-sm text-muted-foreground">
          ご不明な点がございましたら、お問い合わせください。
          <br />
          いつでもキャンセル可能です。
        </p>
      </div>
    </div>
  );
}
