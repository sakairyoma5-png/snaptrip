import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { User, ArrowLeft } from "lucide-react";
import { useUser } from "@/App";

export function LoginPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { setUser } = useUser();
  const [isLoading, setIsLoading] = useState(false);
  
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  
  const [regUsername, setRegUsername] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regDisplayName, setRegDisplayName] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch("/api/user/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginUsername, password: loginPassword }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "ログインに失敗しました");
      }

      localStorage.setItem("userToken", data.token);
      localStorage.setItem("userData", JSON.stringify(data.user));
      setUser(data.user);
      window.dispatchEvent(new Event("user-state-changed"));

      toast({
        title: "ログイン成功",
        description: `ようこそ、${data.user.displayName || data.user.username}さん`,
      });

      setLocation("/");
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

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch("/api/user/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          username: regUsername, 
          password: regPassword,
          displayName: regDisplayName || regUsername,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "登録に失敗しました");
      }

      localStorage.setItem("userToken", data.token);
      localStorage.setItem("userData", JSON.stringify(data.user));
      setUser(data.user);
      window.dispatchEvent(new Event("user-state-changed"));

      toast({
        title: "登録成功",
        description: `ようこそ、${data.user.displayName || data.user.username}さん`,
      });

      setLocation("/");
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

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Link href="/">
          <Button variant="ghost" size="sm" className="mb-4 gap-2">
            <ArrowLeft className="h-4 w-4" />
            トップページに戻る
          </Button>
        </Link>

        <Card>
          <CardHeader className="space-y-1 text-center">
            <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit mb-2">
              <User className="h-6 w-6 text-primary" />
            </div>
            <CardTitle className="text-2xl">Snaptrip</CardTitle>
            <CardDescription>
              アカウントにログインまたは新規登録
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login" data-testid="tab-login">ログイン</TabsTrigger>
                <TabsTrigger value="register" data-testid="tab-register">新規登録</TabsTrigger>
              </TabsList>
              
              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-username">ユーザー名</Label>
                    <Input
                      id="login-username"
                      type="text"
                      placeholder="username"
                      value={loginUsername}
                      onChange={(e) => setLoginUsername(e.target.value)}
                      required
                      data-testid="input-login-username"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-password">パスワード</Label>
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      required
                      data-testid="input-login-password"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isLoading}
                    data-testid="button-login"
                  >
                    {isLoading ? "ログイン中..." : "ログイン"}
                  </Button>
                </form>
              </TabsContent>
              
              <TabsContent value="register">
                <form onSubmit={handleRegister} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="reg-username">ユーザー名</Label>
                    <Input
                      id="reg-username"
                      type="text"
                      placeholder="username"
                      value={regUsername}
                      onChange={(e) => setRegUsername(e.target.value)}
                      required
                      data-testid="input-register-username"
                    />
                    <p className="text-xs text-muted-foreground">3文字以上</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reg-displayName">表示名（任意）</Label>
                    <Input
                      id="reg-displayName"
                      type="text"
                      placeholder="表示名"
                      value={regDisplayName}
                      onChange={(e) => setRegDisplayName(e.target.value)}
                      data-testid="input-register-displayname"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reg-password">パスワード</Label>
                    <Input
                      id="reg-password"
                      type="password"
                      placeholder="••••••••"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      required
                      data-testid="input-register-password"
                    />
                    <p className="text-xs text-muted-foreground">8文字以上</p>
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isLoading}
                    data-testid="button-register"
                  >
                    {isLoading ? "登録中..." : "アカウント作成"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>

            <div className="mt-6 pt-4 border-t text-center text-sm text-muted-foreground">
              店舗オーナーの方は{" "}
              <Link href="/owner/login" className="text-primary hover:underline">
                こちら
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
