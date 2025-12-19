import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { analyzePhoto, getChatResponse, getRecommendations } from "./ai";
import { insertSpotSchema, insertMenuSchema, insertStoreOwnerSchema, insertUserSchema } from "@shared/schema";
import { z } from "zod";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getUncachableStripeClient, getStripePublishableKey } from "./stripeClient";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";

const JWT_SECRET = (() => {
  const secret = process.env.SESSION_SECRET;
  if (!secret && process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET environment variable is required in production");
  }
  return secret || "snaptrip-dev-secret-key";
})();

interface AuthRequest extends Request {
  ownerId?: string;
  userId?: string;
  adminId?: string;
}

async function ownerAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "認証が必要です" });
  }

  const token = authHeader.substring(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { ownerId: string };
    const owner = await storage.getStoreOwner(decoded.ownerId);
    if (!owner) {
      return res.status(401).json({ error: "無効なトークン" });
    }
    req.ownerId = decoded.ownerId;
    next();
  } catch {
    return res.status(401).json({ error: "無効なトークン" });
  }
}

async function activeSubscriptionRequired(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.ownerId) {
    return res.status(401).json({ error: "認証が必要です" });
  }
  
  const owner = await storage.getStoreOwner(req.ownerId);
  if (!owner || owner.subscriptionStatus !== "active") {
    return res.status(403).json({ error: "有効なサブスクリプションが必要です" });
  }
  next();
}

async function userAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "認証が必要です" });
  }

  const token = authHeader.substring(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    const user = await storage.getUser(decoded.userId);
    if (!user) {
      return res.status(401).json({ error: "無効なトークン" });
    }
    req.userId = decoded.userId;
    next();
  } catch {
    return res.status(401).json({ error: "無効なトークン" });
  }
}

async function adminAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "管理者認証が必要です" });
  }

  const token = authHeader.substring(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { adminId: string };
    const admin = await storage.getAdmin(decoded.adminId);
    if (!admin) {
      return res.status(401).json({ error: "無効なトークン" });
    }
    req.adminId = decoded.adminId;
    next();
  } catch {
    return res.status(401).json({ error: "無効なトークン" });
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Register object storage routes for file uploads
  registerObjectStorageRoutes(app);
  
  // ===== Store Owner Auth API =====
  
  app.post("/api/owner/register", async (req, res) => {
    try {
      const schema = insertStoreOwnerSchema.extend({
        email: z.string().email("有効なメールアドレスを入力してください"),
        password: z.string().min(8, "パスワードは8文字以上必要です"),
        displayName: z.string().min(1, "店舗名を入力してください"),
      });
      
      const data = schema.parse(req.body);
      
      const existing = await storage.getStoreOwnerByEmail(data.email);
      if (existing) {
        return res.status(400).json({ error: "このメールアドレスは既に登録されています" });
      }
      
      const hashedPassword = await bcrypt.hash(data.password, 10);
      const owner = await storage.createStoreOwner({
        ...data,
        password: hashedPassword,
      });
      
      const token = jwt.sign({ ownerId: owner.id }, JWT_SECRET, { expiresIn: "7d" });
      
      res.status(201).json({
        owner: {
          id: owner.id,
          email: owner.email,
          displayName: owner.displayName,
          subscriptionStatus: owner.subscriptionStatus,
        },
        token,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Error registering owner:", error);
      res.status(500).json({ error: "登録に失敗しました" });
    }
  });
  
  app.post("/api/owner/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ error: "メールアドレスとパスワードを入力してください" });
      }
      
      const owner = await storage.getStoreOwnerByEmail(email);
      if (!owner) {
        return res.status(401).json({ error: "メールアドレスまたはパスワードが正しくありません" });
      }
      
      const validPassword = await bcrypt.compare(password, owner.password);
      if (!validPassword) {
        return res.status(401).json({ error: "メールアドレスまたはパスワードが正しくありません" });
      }
      
      const token = jwt.sign({ ownerId: owner.id }, JWT_SECRET, { expiresIn: "7d" });
      
      res.json({
        owner: {
          id: owner.id,
          email: owner.email,
          displayName: owner.displayName,
          subscriptionStatus: owner.subscriptionStatus,
        },
        token,
      });
    } catch (error) {
      console.error("Error logging in:", error);
      res.status(500).json({ error: "ログインに失敗しました" });
    }
  });
  
  app.get("/api/owner/me", ownerAuth, async (req: AuthRequest, res) => {
    try {
      const owner = await storage.getStoreOwner(req.ownerId!);
      if (!owner) {
        return res.status(404).json({ error: "オーナーが見つかりません" });
      }
      
      res.json({
        id: owner.id,
        email: owner.email,
        displayName: owner.displayName,
        phone: owner.phone,
        subscriptionStatus: owner.subscriptionStatus,
        subscriptionEndDate: owner.subscriptionEndDate,
      });
    } catch (error) {
      console.error("Error fetching owner:", error);
      res.status(500).json({ error: "取得に失敗しました" });
    }
  });

  // ===== User Auth API =====
  
  app.post("/api/user/register", async (req, res) => {
    try {
      const schema = insertUserSchema.extend({
        username: z.string().min(3, "ユーザー名は3文字以上必要です"),
        password: z.string().min(8, "パスワードは8文字以上必要です"),
        displayName: z.string().optional(),
      });
      
      const data = schema.parse(req.body);
      
      const existing = await storage.getUserByUsername(data.username);
      if (existing) {
        return res.status(400).json({ error: "このユーザー名は既に使用されています" });
      }
      
      const hashedPassword = await bcrypt.hash(data.password, 10);
      const user = await storage.createUser({
        ...data,
        password: hashedPassword,
      });
      
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });
      
      res.status(201).json({
        user: {
          id: user.id,
          username: user.username,
          displayName: user.displayName,
          avatarUrl: user.avatarUrl,
        },
        token,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Error registering user:", error);
      res.status(500).json({ error: "登録に失敗しました" });
    }
  });

  app.post("/api/user/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ error: "ユーザー名とパスワードを入力してください" });
      }
      
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ error: "ユーザー名またはパスワードが正しくありません" });
      }
      
      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ error: "ユーザー名またはパスワードが正しくありません" });
      }
      
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });
      
      res.json({
        user: {
          id: user.id,
          username: user.username,
          displayName: user.displayName,
          avatarUrl: user.avatarUrl,
        },
        token,
      });
    } catch (error) {
      console.error("Error logging in:", error);
      res.status(500).json({ error: "ログインに失敗しました" });
    }
  });

  app.get("/api/user/me", userAuth, async (req: AuthRequest, res) => {
    try {
      const user = await storage.getUser(req.userId!);
      if (!user) {
        return res.status(404).json({ error: "ユーザーが見つかりません" });
      }
      
      res.json({
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        avatarUrl: user.avatarUrl,
        favoriteAesthetics: user.favoriteAesthetics,
      });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ error: "取得に失敗しました" });
    }
  });
  
  // ===== Stripe Subscription API =====
  
  app.get("/api/stripe/config", async (_req, res) => {
    try {
      const publishableKey = await getStripePublishableKey();
      res.json({ publishableKey });
    } catch (error) {
      console.error("Error getting Stripe config:", error);
      res.status(500).json({ error: "Stripe設定の取得に失敗しました" });
    }
  });
  
  app.get("/api/stripe/products", async (_req, res) => {
    try {
      const products = await storage.listStripeProductsWithPrices();
      
      const productsMap = new Map();
      for (const row of products) {
        if (!productsMap.has(row.product_id)) {
          productsMap.set(row.product_id, {
            id: row.product_id,
            name: row.product_name,
            description: row.product_description,
            active: row.product_active,
            prices: []
          });
        }
        if (row.price_id) {
          productsMap.get(row.product_id).prices.push({
            id: row.price_id,
            unit_amount: row.unit_amount,
            currency: row.currency,
            recurring: row.recurring,
            active: row.price_active,
          });
        }
      }
      
      res.json({ data: Array.from(productsMap.values()) });
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ error: "商品の取得に失敗しました" });
    }
  });
  
  app.post("/api/owner/checkout", ownerAuth, async (req: AuthRequest, res) => {
    try {
      const { priceId } = req.body;
      if (!priceId) {
        return res.status(400).json({ error: "プランを選択してください" });
      }
      
      const owner = await storage.getStoreOwner(req.ownerId!);
      if (!owner) {
        return res.status(404).json({ error: "オーナーが見つかりません" });
      }
      
      const stripe = await getUncachableStripeClient();
      
      let customerId = owner.stripeCustomerId;
      if (!customerId) {
        const customer = await stripe.customers.create({
          email: owner.email,
          metadata: { ownerId: owner.id },
        });
        await storage.updateStoreOwnerStripe(owner.id, { stripeCustomerId: customer.id });
        customerId = customer.id;
      }
      
      const baseUrl = `https://${process.env.REPLIT_DOMAINS?.split(',')[0]}`;
      
      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        payment_method_types: ["card"],
        line_items: [{ price: priceId, quantity: 1 }],
        mode: "subscription",
        success_url: `${baseUrl}/owner/dashboard?success=true`,
        cancel_url: `${baseUrl}/owner/subscribe?canceled=true`,
      });
      
      res.json({ url: session.url });
    } catch (error) {
      console.error("Error creating checkout session:", error);
      res.status(500).json({ error: "決済セッションの作成に失敗しました" });
    }
  });
  
  app.post("/api/owner/portal", ownerAuth, async (req: AuthRequest, res) => {
    try {
      const owner = await storage.getStoreOwner(req.ownerId!);
      if (!owner || !owner.stripeCustomerId) {
        return res.status(400).json({ error: "サブスクリプション情報が見つかりません" });
      }
      
      const stripe = await getUncachableStripeClient();
      const baseUrl = `https://${process.env.REPLIT_DOMAINS?.split(',')[0]}`;
      
      const session = await stripe.billingPortal.sessions.create({
        customer: owner.stripeCustomerId,
        return_url: `${baseUrl}/owner/dashboard`,
      });
      
      res.json({ url: session.url });
    } catch (error) {
      console.error("Error creating portal session:", error);
      res.status(500).json({ error: "ポータルセッションの作成に失敗しました" });
    }
  });
  
  // ===== Owner Dashboard API (Free tier - CRUD operations) =====
  
  app.get("/api/owner/spots", ownerAuth, async (req: AuthRequest, res) => {
    try {
      const spots = await storage.getSpotsByOwner(req.ownerId!);
      res.json(spots);
    } catch (error) {
      console.error("Error fetching owner spots:", error);
      res.status(500).json({ error: "店舗の取得に失敗しました" });
    }
  });
  
  app.post("/api/owner/spots", ownerAuth, async (req: AuthRequest, res) => {
    try {
      const data = insertSpotSchema.parse({
        ...req.body,
        ownerId: req.ownerId,
        isPublished: false,
      });
      const spot = await storage.createSpot(data);
      res.status(201).json(spot);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error creating spot:", error);
      res.status(500).json({ error: "店舗の作成に失敗しました" });
    }
  });
  
  app.put("/api/owner/spots/:id", ownerAuth, async (req: AuthRequest, res) => {
    try {
      const spot = await storage.getSpot(req.params.id);
      if (!spot || spot.ownerId !== req.ownerId) {
        return res.status(404).json({ error: "店舗が見つかりません" });
      }
      
      const { isPublished, ...updateData } = req.body;
      const updated = await storage.updateSpot(req.params.id, updateData);
      res.json(updated);
    } catch (error) {
      console.error("Error updating spot:", error);
      res.status(500).json({ error: "店舗の更新に失敗しました" });
    }
  });
  
  app.delete("/api/owner/spots/:id", ownerAuth, async (req: AuthRequest, res) => {
    try {
      const spot = await storage.getSpot(req.params.id);
      if (!spot || spot.ownerId !== req.ownerId) {
        return res.status(404).json({ error: "店舗が見つかりません" });
      }
      
      await storage.deleteSpot(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting spot:", error);
      res.status(500).json({ error: "店舗の削除に失敗しました" });
    }
  });
  
  // Publish spot (requires subscription)
  app.post("/api/owner/spots/:id/publish", ownerAuth, activeSubscriptionRequired, async (req: AuthRequest, res) => {
    try {
      const spot = await storage.getSpot(req.params.id);
      if (!spot || spot.ownerId !== req.ownerId) {
        return res.status(404).json({ error: "店舗が見つかりません" });
      }
      
      const updated = await storage.updateSpot(req.params.id, { isPublished: true });
      res.json(updated);
    } catch (error) {
      console.error("Error publishing spot:", error);
      res.status(500).json({ error: "店舗の公開に失敗しました" });
    }
  });
  
  // Unpublish spot (requires subscription)
  app.post("/api/owner/spots/:id/unpublish", ownerAuth, activeSubscriptionRequired, async (req: AuthRequest, res) => {
    try {
      const spot = await storage.getSpot(req.params.id);
      if (!spot || spot.ownerId !== req.ownerId) {
        return res.status(404).json({ error: "店舗が見つかりません" });
      }
      
      const updated = await storage.updateSpot(req.params.id, { isPublished: false });
      res.json(updated);
    } catch (error) {
      console.error("Error unpublishing spot:", error);
      res.status(500).json({ error: "店舗の非公開に失敗しました" });
    }
  });
  
  app.get("/api/owner/menus", ownerAuth, async (req: AuthRequest, res) => {
    try {
      const menus = await storage.getMenusByOwner(req.ownerId!);
      res.json(menus);
    } catch (error) {
      console.error("Error fetching owner menus:", error);
      res.status(500).json({ error: "メニューの取得に失敗しました" });
    }
  });
  
  app.post("/api/owner/menus", ownerAuth, async (req: AuthRequest, res) => {
    try {
      const spot = await storage.getSpot(req.body.spotId);
      if (!spot || spot.ownerId !== req.ownerId) {
        return res.status(400).json({ error: "無効な店舗IDです" });
      }
      
      const data = insertMenuSchema.parse({
        ...req.body,
        ownerId: req.ownerId,
        isPublished: false,
      });
      const menu = await storage.createMenu(data);
      res.status(201).json(menu);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error creating menu:", error);
      res.status(500).json({ error: "メニューの作成に失敗しました" });
    }
  });
  
  app.put("/api/owner/menus/:id", ownerAuth, async (req: AuthRequest, res) => {
    try {
      const menus = await storage.getMenusByOwner(req.ownerId!);
      const menu = menus.find(m => m.id === req.params.id);
      if (!menu) {
        return res.status(404).json({ error: "メニューが見つかりません" });
      }
      
      const { isPublished, ...updateData } = req.body;
      const updated = await storage.updateMenu(req.params.id, updateData);
      res.json(updated);
    } catch (error) {
      console.error("Error updating menu:", error);
      res.status(500).json({ error: "メニューの更新に失敗しました" });
    }
  });
  
  app.delete("/api/owner/menus/:id", ownerAuth, async (req: AuthRequest, res) => {
    try {
      const menus = await storage.getMenusByOwner(req.ownerId!);
      const menu = menus.find(m => m.id === req.params.id);
      if (!menu) {
        return res.status(404).json({ error: "メニューが見つかりません" });
      }
      
      await storage.deleteMenu(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting menu:", error);
      res.status(500).json({ error: "メニューの削除に失敗しました" });
    }
  });
  
  // Publish menu (requires subscription)
  app.post("/api/owner/menus/:id/publish", ownerAuth, activeSubscriptionRequired, async (req: AuthRequest, res) => {
    try {
      const menus = await storage.getMenusByOwner(req.ownerId!);
      const menu = menus.find(m => m.id === req.params.id);
      if (!menu) {
        return res.status(404).json({ error: "メニューが見つかりません" });
      }
      
      const updated = await storage.updateMenu(req.params.id, { isPublished: true });
      res.json(updated);
    } catch (error) {
      console.error("Error publishing menu:", error);
      res.status(500).json({ error: "メニューの公開に失敗しました" });
    }
  });
  
  // Unpublish menu (requires subscription)
  app.post("/api/owner/menus/:id/unpublish", ownerAuth, activeSubscriptionRequired, async (req: AuthRequest, res) => {
    try {
      const menus = await storage.getMenusByOwner(req.ownerId!);
      const menu = menus.find(m => m.id === req.params.id);
      if (!menu) {
        return res.status(404).json({ error: "メニューが見つかりません" });
      }
      
      const updated = await storage.updateMenu(req.params.id, { isPublished: false });
      res.json(updated);
    } catch (error) {
      console.error("Error unpublishing menu:", error);
      res.status(500).json({ error: "メニューの非公開に失敗しました" });
    }
  });
  
  // ===== Spots API =====
  
  app.get("/api/spots", async (req, res) => {
    try {
      const { aesthetics, search, trending, new: isNew } = req.query;
      
      let spots;
      if (search && typeof search === "string") {
        spots = await storage.searchSpots(search);
      } else if (aesthetics && typeof aesthetics === "string") {
        const aestheticList = aesthetics.split(",");
        spots = await storage.getSpotsByAesthetics(aestheticList);
      } else if (trending === "true") {
        spots = await storage.getTrendingSpots(10);
      } else if (isNew === "true") {
        spots = await storage.getNewSpots(10);
      } else {
        spots = await storage.getSpots();
      }
      
      res.json(spots);
    } catch (error) {
      console.error("Error fetching spots:", error);
      res.status(500).json({ error: "Failed to fetch spots" });
    }
  });
  
  app.get("/api/spots/:id", async (req, res) => {
    try {
      const spot = await storage.getSpot(req.params.id);
      if (!spot) {
        return res.status(404).json({ error: "Spot not found" });
      }
      res.json(spot);
    } catch (error) {
      console.error("Error fetching spot:", error);
      res.status(500).json({ error: "Failed to fetch spot" });
    }
  });
  
  app.post("/api/spots", async (req, res) => {
    try {
      const data = insertSpotSchema.parse(req.body);
      const spot = await storage.createSpot(data);
      res.status(201).json(spot);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error creating spot:", error);
      res.status(500).json({ error: "Failed to create spot" });
    }
  });
  
  // ===== Menus API =====
  
  app.get("/api/menus", async (req, res) => {
    try {
      const { spotId, trending, new: isNew, search } = req.query;
      
      let menus;
      if (search && typeof search === "string") {
        menus = await storage.searchMenus(search);
      } else if (spotId && typeof spotId === "string") {
        menus = await storage.getMenusBySpot(spotId);
      } else if (trending === "true") {
        menus = await storage.getTrendingMenus(10);
      } else if (isNew === "true") {
        menus = await storage.getNewMenus(10);
      } else {
        menus = await storage.getMenus();
      }
      
      res.json(menus);
    } catch (error) {
      console.error("Error fetching menus:", error);
      res.status(500).json({ error: "Failed to fetch menus" });
    }
  });
  
  app.post("/api/menus", async (req, res) => {
    try {
      const data = insertMenuSchema.parse(req.body);
      const menu = await storage.createMenu(data);
      res.status(201).json(menu);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error creating menu:", error);
      res.status(500).json({ error: "Failed to create menu" });
    }
  });
  
  // ===== Ranking API =====
  
  app.get("/api/ranking/spots", async (req, res) => {
    try {
      const ranking = await storage.getSpotRankingByWeeklyFavorites(10);
      const spotsWithRank = ranking.map((item, index) => ({
        ...item.spot,
        rank: index + 1,
        weeklyFavorites: item.favoriteCount,
      }));
      res.json(spotsWithRank);
    } catch (error) {
      console.error("Error fetching ranking:", error);
      res.status(500).json({ error: "Failed to fetch ranking" });
    }
  });
  
  app.get("/api/ranking/menus", async (req, res) => {
    try {
      const menus = await storage.getTrendingMenus(10);
      const allSpots = await storage.getSpots();
      
      const menusWithSpot = menus.map(menu => {
        const spot = allSpots.find(s => s.id === menu.spotId);
        return {
          ...menu,
          cafeName: spot?.name || "Unknown",
        };
      });
      
      res.json(menusWithSpot);
    } catch (error) {
      console.error("Error fetching menu ranking:", error);
      res.status(500).json({ error: "Failed to fetch menu ranking" });
    }
  });
  
  // ===== AI Photo Analysis API =====
  
  app.post("/api/analyze-photo", async (req, res) => {
    try {
      const { image } = req.body;
      
      if (!image || typeof image !== "string") {
        return res.status(400).json({ error: "Image data required" });
      }
      
      const analysis = await analyzePhoto(image);
      
      const allSpots = await storage.getSpots();
      const recommendations = await getRecommendations(
        analysis.aesthetics,
        allSpots.map(s => ({
          name: s.name,
          aesthetics: s.aesthetics || [],
          location: s.location,
        }))
      );
      
      res.json({
        analysis,
        recommendations,
      });
    } catch (error) {
      console.error("Error analyzing photo:", error);
      res.status(500).json({ error: "Failed to analyze photo" });
    }
  });
  
  // ===== AI Chat API =====
  
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, sessionId, history = [] } = req.body;
      
      if (!message || typeof message !== "string") {
        return res.status(400).json({ error: "Message required" });
      }
      
      if (!sessionId || typeof sessionId !== "string") {
        return res.status(400).json({ error: "Session ID required" });
      }
      
      await storage.saveChatMessage({
        sessionId,
        role: "user",
        content: message,
      });
      
      const response = await getChatResponse(message, history);
      
      await storage.saveChatMessage({
        sessionId,
        role: "assistant",
        content: response,
      });
      
      let recommendations: { name: string; location: string; aesthetics: string[] }[] = [];
      
      const matchedAesthetics: string[] = [];
      
      if (message.includes("韓国") || message.includes("ホワイト")) matchedAesthetics.push("korean");
      if (message.includes("ムーディ") || message.includes("暗")) matchedAesthetics.push("moody");
      if (message.includes("明るい") || message.includes("開放")) matchedAesthetics.push("bright");
      if (message.includes("植物") || message.includes("グリーン")) matchedAesthetics.push("botanical");
      if (message.includes("和風") || message.includes("禅")) matchedAesthetics.push("zen");
      if (message.includes("ミニマル") || message.includes("シンプル")) matchedAesthetics.push("minimal");
      if (message.includes("パステル") || message.includes("ピンク")) matchedAesthetics.push("pastel");
      if (message.includes("ヴィンテージ") || message.includes("レトロ")) matchedAesthetics.push("vintage");
      if (message.includes("インダストリアル") || message.includes("工場")) matchedAesthetics.push("industrial");
      
      if (matchedAesthetics.length > 0) {
        const spots = await storage.getSpotsByAesthetics(matchedAesthetics);
        recommendations = spots.slice(0, 3).map(s => ({
          name: s.name,
          location: s.location,
          aesthetics: (s.aesthetics || []) as string[],
        }));
      }
      
      res.json({
        response,
        recommendations,
      });
    } catch (error) {
      console.error("Error in chat:", error);
      res.status(500).json({ error: "Failed to process chat" });
    }
  });
  
  app.get("/api/chat/:sessionId", async (req, res) => {
    try {
      const history = await storage.getChatHistory(req.params.sessionId);
      res.json(history);
    } catch (error) {
      console.error("Error fetching chat history:", error);
      res.status(500).json({ error: "Failed to fetch chat history" });
    }
  });
  
  // ===== Saved/Visited Spots API =====
  
  app.get("/api/users/:userId/saved", async (req, res) => {
    try {
      const spots = await storage.getSavedSpots(req.params.userId);
      res.json(spots);
    } catch (error) {
      console.error("Error fetching saved spots:", error);
      res.status(500).json({ error: "Failed to fetch saved spots" });
    }
  });
  
  app.post("/api/users/:userId/saved", async (req, res) => {
    try {
      const { spotId } = req.body;
      const saved = await storage.saveSpot({
        userId: req.params.userId,
        spotId,
      });
      res.status(201).json(saved);
    } catch (error) {
      console.error("Error saving spot:", error);
      res.status(500).json({ error: "Failed to save spot" });
    }
  });
  
  app.get("/api/users/:userId/saved/:spotId", async (req, res) => {
    try {
      const isSaved = await storage.isSpotSaved(req.params.userId, req.params.spotId);
      res.json({ saved: isSaved });
    } catch (error) {
      console.error("Error checking saved status:", error);
      res.status(500).json({ error: "Failed to check saved status" });
    }
  });

  app.delete("/api/users/:userId/saved/:spotId", async (req, res) => {
    try {
      await storage.unsaveSpot(req.params.userId, req.params.spotId);
      res.status(204).send();
    } catch (error) {
      console.error("Error unsaving spot:", error);
      res.status(500).json({ error: "Failed to unsave spot" });
    }
  });
  
  app.put("/api/users/:userId/aesthetics", async (req, res) => {
    try {
      const { aesthetics } = req.body;
      await storage.updateUserAesthetics(req.params.userId, aesthetics);
      res.json({ success: true, aesthetics });
    } catch (error) {
      console.error("Error updating aesthetics:", error);
      res.status(500).json({ error: "Failed to update aesthetics" });
    }
  });

  app.get("/api/users/:userId/visited", async (req, res) => {
    try {
      const spots = await storage.getVisitedSpots(req.params.userId);
      res.json(spots);
    } catch (error) {
      console.error("Error fetching visited spots:", error);
      res.status(500).json({ error: "Failed to fetch visited spots" });
    }
  });
  
  app.post("/api/users/:userId/visited", async (req, res) => {
    try {
      const { spotId } = req.body;
      const visited = await storage.markVisited({
        userId: req.params.userId,
        spotId,
      });
      res.status(201).json(visited);
    } catch (error) {
      console.error("Error marking visited:", error);
      res.status(500).json({ error: "Failed to mark visited" });
    }
  });

  // ===== Analytics API =====
  
  app.post("/api/analytics/spot-view", async (req, res) => {
    try {
      const { spotId, userId, source, searchQuery, aestheticFilter } = req.body;
      
      if (!spotId) {
        return res.status(400).json({ error: "Spot ID required" });
      }
      
      await storage.recordSpotView({
        spotId,
        userId: userId || null,
        source: source || null,
        searchQuery: searchQuery || null,
        aestheticFilter: aestheticFilter || null,
      });
      
      res.status(201).json({ success: true });
    } catch (error) {
      console.error("Error recording spot view:", error);
      res.status(500).json({ error: "Failed to record view" });
    }
  });
  
  app.post("/api/analytics/menu-view", async (req, res) => {
    try {
      const { menuId, spotId, userId, source } = req.body;
      
      if (!menuId || !spotId) {
        return res.status(400).json({ error: "Menu ID and Spot ID required" });
      }
      
      await storage.recordMenuView({
        menuId,
        spotId,
        userId: userId || null,
        source: source || null,
      });
      
      res.status(201).json({ success: true });
    } catch (error) {
      console.error("Error recording menu view:", error);
      res.status(500).json({ error: "Failed to record view" });
    }
  });
  
  app.get("/api/owner/insights", ownerAuth, activeSubscriptionRequired, async (req: AuthRequest, res) => {
    try {
      const days = parseInt(req.query.days as string) || 30;
      const insights = await storage.getOwnerInsights(req.ownerId!, days);
      res.json(insights);
    } catch (error) {
      console.error("Error fetching insights:", error);
      res.status(500).json({ error: "インサイトの取得に失敗しました" });
    }
  });

  // ===== Admin API =====
  
  app.post("/api/admin/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ error: "メールアドレスとパスワードを入力してください" });
      }
      
      const admin = await storage.getAdminByEmail(email);
      if (!admin) {
        return res.status(401).json({ error: "認証に失敗しました" });
      }
      
      const validPassword = await bcrypt.compare(password, admin.password);
      if (!validPassword) {
        return res.status(401).json({ error: "認証に失敗しました" });
      }
      
      const token = jwt.sign({ adminId: admin.id }, JWT_SECRET, { expiresIn: "1d" });
      
      res.json({
        admin: {
          id: admin.id,
          email: admin.email,
          displayName: admin.displayName,
          role: admin.role,
        },
        token,
      });
    } catch (error) {
      console.error("Error admin login:", error);
      res.status(500).json({ error: "ログインに失敗しました" });
    }
  });

  app.get("/api/admin/me", adminAuth, async (req: AuthRequest, res) => {
    try {
      const admin = await storage.getAdmin(req.adminId!);
      if (!admin) {
        return res.status(404).json({ error: "管理者が見つかりません" });
      }
      res.json({
        id: admin.id,
        email: admin.email,
        displayName: admin.displayName,
        role: admin.role,
      });
    } catch (error) {
      console.error("Error fetching admin:", error);
      res.status(500).json({ error: "管理者情報の取得に失敗しました" });
    }
  });

  app.get("/api/admin/stats", adminAuth, async (_req: AuthRequest, res) => {
    try {
      const stats = await storage.getPlatformStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ error: "統計情報の取得に失敗しました" });
    }
  });

  app.get("/api/admin/owners", adminAuth, async (_req: AuthRequest, res) => {
    try {
      const owners = await storage.getAllOwners();
      res.json(owners.map(o => ({
        id: o.id,
        email: o.email,
        displayName: o.displayName,
        phone: o.phone,
        subscriptionStatus: o.subscriptionStatus,
        isApproved: o.isApproved,
        createdAt: o.createdAt,
      })));
    } catch (error) {
      console.error("Error fetching owners:", error);
      res.status(500).json({ error: "オーナー一覧の取得に失敗しました" });
    }
  });

  app.get("/api/admin/owners/pending", adminAuth, async (_req: AuthRequest, res) => {
    try {
      const owners = await storage.getPendingOwners();
      res.json(owners.map(o => ({
        id: o.id,
        email: o.email,
        displayName: o.displayName,
        phone: o.phone,
        createdAt: o.createdAt,
      })));
    } catch (error) {
      console.error("Error fetching pending owners:", error);
      res.status(500).json({ error: "保留中オーナーの取得に失敗しました" });
    }
  });

  app.post("/api/admin/owners/:id/approve", adminAuth, async (req: AuthRequest, res) => {
    try {
      const owner = await storage.approveOwner(req.params.id);
      if (!owner) {
        return res.status(404).json({ error: "オーナーが見つかりません" });
      }
      res.json({ success: true, owner: { id: owner.id, email: owner.email, isApproved: owner.isApproved } });
    } catch (error) {
      console.error("Error approving owner:", error);
      res.status(500).json({ error: "オーナーの承認に失敗しました" });
    }
  });

  app.delete("/api/admin/owners/:id", adminAuth, async (req: AuthRequest, res) => {
    try {
      await storage.rejectOwner(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error rejecting owner:", error);
      res.status(500).json({ error: "オーナーの削除に失敗しました" });
    }
  });

  app.get("/api/admin/spots", adminAuth, async (_req: AuthRequest, res) => {
    try {
      const spots = await storage.getAllSpotsWithOwner();
      res.json(spots);
    } catch (error) {
      console.error("Error fetching spots:", error);
      res.status(500).json({ error: "スポット一覧の取得に失敗しました" });
    }
  });

  app.post("/api/admin/spots/:id/hide", adminAuth, async (req: AuthRequest, res) => {
    try {
      const spot = await storage.hideSpot(req.params.id);
      if (!spot) {
        return res.status(404).json({ error: "スポットが見つかりません" });
      }
      res.json({ success: true, spot });
    } catch (error) {
      console.error("Error hiding spot:", error);
      res.status(500).json({ error: "スポットの非表示に失敗しました" });
    }
  });

  app.post("/api/admin/spots/:id/unhide", adminAuth, async (req: AuthRequest, res) => {
    try {
      const spot = await storage.unhideSpot(req.params.id);
      if (!spot) {
        return res.status(404).json({ error: "スポットが見つかりません" });
      }
      res.json({ success: true, spot });
    } catch (error) {
      console.error("Error unhiding spot:", error);
      res.status(500).json({ error: "スポットの表示に失敗しました" });
    }
  });

  app.get("/api/admin/menus", adminAuth, async (_req: AuthRequest, res) => {
    try {
      const menus = await storage.getAllMenusWithSpot();
      res.json(menus);
    } catch (error) {
      console.error("Error fetching menus:", error);
      res.status(500).json({ error: "メニュー一覧の取得に失敗しました" });
    }
  });

  app.post("/api/admin/menus/:id/hide", adminAuth, async (req: AuthRequest, res) => {
    try {
      const menu = await storage.hideMenu(req.params.id);
      if (!menu) {
        return res.status(404).json({ error: "メニューが見つかりません" });
      }
      res.json({ success: true, menu });
    } catch (error) {
      console.error("Error hiding menu:", error);
      res.status(500).json({ error: "メニューの非表示に失敗しました" });
    }
  });

  app.post("/api/admin/menus/:id/unhide", adminAuth, async (req: AuthRequest, res) => {
    try {
      const menu = await storage.unhideMenu(req.params.id);
      if (!menu) {
        return res.status(404).json({ error: "メニューが見つかりません" });
      }
      res.json({ success: true, menu });
    } catch (error) {
      console.error("Error unhiding menu:", error);
      res.status(500).json({ error: "メニューの表示に失敗しました" });
    }
  });

  // ===== Events API (Owner) =====

  app.get("/api/owner/events", ownerAuth, async (req: AuthRequest, res) => {
    try {
      const events = await storage.getEventsByOwner(req.ownerId!);
      res.json(events);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ error: "イベント一覧の取得に失敗しました" });
    }
  });

  app.post("/api/owner/events", ownerAuth, async (req: AuthRequest, res) => {
    try {
      const { 
        spotId, title, description, imageUrl, eventDate, endDate,
        templateType, subtitle, galleryImages, entryFee, ctaText, ctaUrl,
        menuItems, capacity, bookingMethod, instructorName, instructorBio,
        partnerName, partnerDescription, partnerLogoUrl
      } = req.body;
      
      if (!spotId || !title || !description || !imageUrl) {
        return res.status(400).json({ error: "スポットID、タイトル、説明、画像URLは必須です" });
      }
      
      const spot = await storage.getSpot(spotId);
      if (!spot || spot.ownerId !== req.ownerId) {
        return res.status(403).json({ error: "このスポットでのイベント作成権限がありません" });
      }
      
      const event = await storage.createEvent({
        spotId,
        ownerId: req.ownerId!,
        title,
        description,
        imageUrl,
        eventDate: eventDate ? new Date(eventDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        templateType: templateType || "seasonal",
        subtitle: subtitle || null,
        galleryImages: galleryImages || null,
        entryFee: entryFee || null,
        ctaText: ctaText || null,
        ctaUrl: ctaUrl || null,
        menuItems: menuItems || null,
        capacity: capacity || null,
        bookingMethod: bookingMethod || null,
        instructorName: instructorName || null,
        instructorBio: instructorBio || null,
        partnerName: partnerName || null,
        partnerDescription: partnerDescription || null,
        partnerLogoUrl: partnerLogoUrl || null,
      });
      res.json(event);
    } catch (error) {
      console.error("Error creating event:", error);
      res.status(500).json({ error: "イベントの作成に失敗しました" });
    }
  });

  app.put("/api/owner/events/:id", ownerAuth, async (req: AuthRequest, res) => {
    try {
      const event = await storage.getEvent(req.params.id);
      if (!event || event.ownerId !== req.ownerId) {
        return res.status(403).json({ error: "このイベントへの編集権限がありません" });
      }
      
      const { eventDate, endDate, ...rest } = req.body;
      const updateData: any = { ...rest };
      if (eventDate !== undefined) updateData.eventDate = eventDate ? new Date(eventDate) : null;
      if (endDate !== undefined) updateData.endDate = endDate ? new Date(endDate) : null;
      
      const updated = await storage.updateEvent(req.params.id, updateData);
      res.json(updated);
    } catch (error) {
      console.error("Error updating event:", error);
      res.status(500).json({ error: "イベントの更新に失敗しました" });
    }
  });

  app.delete("/api/owner/events/:id", ownerAuth, async (req: AuthRequest, res) => {
    try {
      const event = await storage.getEvent(req.params.id);
      if (!event || event.ownerId !== req.ownerId) {
        return res.status(403).json({ error: "このイベントへの削除権限がありません" });
      }
      
      await storage.deleteEvent(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting event:", error);
      res.status(500).json({ error: "イベントの削除に失敗しました" });
    }
  });

  // ===== Feature Campaigns (Owner) =====

  // 公開中の特集キャンペーン一覧を取得
  app.get("/api/owner/feature-campaigns", ownerAuth, async (req: AuthRequest, res) => {
    try {
      const campaigns = await storage.getFeatureCampaigns("published");
      // 各キャンペーンの選出数を取得
      const campaignsWithCounts = await Promise.all(campaigns.map(async (campaign) => {
        const selectedCount = await storage.countSelectedApplications(campaign.id);
        return { ...campaign, selectedCount, remainingSlots: (campaign.maxSpots || 3) - selectedCount };
      }));
      res.json(campaignsWithCounts);
    } catch (error) {
      console.error("Error fetching feature campaigns:", error);
      res.status(500).json({ error: "特集キャンペーン一覧の取得に失敗しました" });
    }
  });

  // オーナーの応募一覧を取得
  app.get("/api/owner/feature-applications", ownerAuth, async (req: AuthRequest, res) => {
    try {
      const applications = await storage.getFeatureApplicationsByOwner(req.ownerId!);
      res.json(applications);
    } catch (error) {
      console.error("Error fetching feature applications:", error);
      res.status(500).json({ error: "特集応募一覧の取得に失敗しました" });
    }
  });

  // 特集に応募する
  app.post("/api/owner/feature-applications", ownerAuth, async (req: AuthRequest, res) => {
    try {
      const owner = await storage.getStoreOwner(req.ownerId!);
      if (!owner || owner.subscriptionStatus !== "active") {
        return res.status(403).json({ error: "Proプラン加入者のみ応募できます" });
      }
      
      const { campaignId, spotId, message, photos } = req.body;
      if (!campaignId || !spotId) {
        return res.status(400).json({ error: "特集と店舗を選択してください" });
      }
      
      // キャンペーンが存在し公開中か確認
      const campaign = await storage.getFeatureCampaign(campaignId);
      if (!campaign || campaign.status !== "published") {
        return res.status(400).json({ error: "この特集は現在募集していません" });
      }
      
      // 空きがあるか確認
      const selectedCount = await storage.countSelectedApplications(campaignId);
      if (selectedCount >= (campaign.maxSpots || 3)) {
        return res.status(400).json({ error: "この特集は定員に達しました" });
      }
      
      // 店舗の所有者確認
      const spot = await storage.getSpot(spotId);
      if (!spot || spot.ownerId !== req.ownerId) {
        return res.status(403).json({ error: "このスポットへのアクセス権限がありません" });
      }
      
      // 写真の数を確認
      const photoList = photos || [];
      if (photoList.length > (campaign.maxPhotos || 3)) {
        return res.status(400).json({ error: `写真は${campaign.maxPhotos || 3}枚までです` });
      }
      
      const application = await storage.createFeatureApplication({
        campaignId,
        ownerId: req.ownerId!,
        spotId,
        message: message || null,
        photos: photoList,
        status: "pending",
        isPaid: false,
      });
      
      res.json(application);
    } catch (error) {
      console.error("Error applying for feature:", error);
      res.status(500).json({ error: "特集への応募に失敗しました" });
    }
  });

  // ===== Feature Campaigns (Admin) =====

  // 全キャンペーン一覧を取得
  app.get("/api/admin/feature-campaigns", adminAuth, async (req: AuthRequest, res) => {
    try {
      const status = req.query.status as string | undefined;
      const campaigns = await storage.getFeatureCampaigns(status);
      const campaignsWithCounts = await Promise.all(campaigns.map(async (campaign) => {
        const applications = await storage.getFeatureApplicationsByCampaign(campaign.id);
        const selectedCount = applications.filter(a => a.status === "selected" || a.status === "completed").length;
        return { ...campaign, applicationCount: applications.length, selectedCount };
      }));
      res.json(campaignsWithCounts);
    } catch (error) {
      console.error("Error fetching feature campaigns:", error);
      res.status(500).json({ error: "特集キャンペーン一覧の取得に失敗しました" });
    }
  });

  // 特集キャンペーンを作成
  app.post("/api/admin/feature-campaigns", adminAuth, async (req: AuthRequest, res) => {
    try {
      const { title, theme, description, coverImageUrl, maxSpots, maxPhotos, applicationDeadline } = req.body;
      if (!title) {
        return res.status(400).json({ error: "タイトルは必須です" });
      }
      
      const campaign = await storage.createFeatureCampaign({
        title,
        theme: theme || null,
        description: description || null,
        coverImageUrl: coverImageUrl || null,
        maxSpots: maxSpots || 3,
        maxPhotos: maxPhotos || 3,
        status: "draft",
        waveNumber: 1,
        price: 30000,
        applicationDeadline: applicationDeadline ? new Date(applicationDeadline) : null,
      });
      
      res.json(campaign);
    } catch (error) {
      console.error("Error creating feature campaign:", error);
      res.status(500).json({ error: "特集キャンペーンの作成に失敗しました" });
    }
  });

  // 特集キャンペーンを更新
  app.put("/api/admin/feature-campaigns/:id", adminAuth, async (req: AuthRequest, res) => {
    try {
      const { applicationDeadline, ...rest } = req.body;
      const updateData: any = { ...rest };
      if (applicationDeadline !== undefined) {
        updateData.applicationDeadline = applicationDeadline ? new Date(applicationDeadline) : null;
      }
      
      const campaign = await storage.updateFeatureCampaign(req.params.id, updateData);
      if (!campaign) {
        return res.status(404).json({ error: "キャンペーンが見つかりません" });
      }
      res.json(campaign);
    } catch (error) {
      console.error("Error updating feature campaign:", error);
      res.status(500).json({ error: "特集キャンペーンの更新に失敗しました" });
    }
  });

  // 特集キャンペーンを公開
  app.post("/api/admin/feature-campaigns/:id/publish", adminAuth, async (req: AuthRequest, res) => {
    try {
      const campaign = await storage.updateFeatureCampaign(req.params.id, {
        status: "published",
        publishedAt: new Date(),
      });
      if (!campaign) {
        return res.status(404).json({ error: "キャンペーンが見つかりません" });
      }
      res.json(campaign);
    } catch (error) {
      console.error("Error publishing feature campaign:", error);
      res.status(500).json({ error: "特集キャンペーンの公開に失敗しました" });
    }
  });

  // 特集キャンペーンを終了
  app.post("/api/admin/feature-campaigns/:id/close", adminAuth, async (req: AuthRequest, res) => {
    try {
      const campaign = await storage.updateFeatureCampaign(req.params.id, {
        status: "closed",
        closedAt: new Date(),
      });
      if (!campaign) {
        return res.status(404).json({ error: "キャンペーンが見つかりません" });
      }
      res.json(campaign);
    } catch (error) {
      console.error("Error closing feature campaign:", error);
      res.status(500).json({ error: "特集キャンペーンの終了に失敗しました" });
    }
  });

  // 第二弾を作成
  app.post("/api/admin/feature-campaigns/:id/create-wave", adminAuth, async (req: AuthRequest, res) => {
    try {
      const original = await storage.getFeatureCampaign(req.params.id);
      if (!original) {
        return res.status(404).json({ error: "キャンペーンが見つかりません" });
      }
      
      const newCampaign = await storage.createFeatureCampaign({
        title: `${original.title}（第${(original.waveNumber || 1) + 1}弾）`,
        theme: original.theme,
        description: original.description,
        coverImageUrl: original.coverImageUrl,
        maxSpots: original.maxSpots || 3,
        maxPhotos: original.maxPhotos || 3,
        status: "draft",
        waveNumber: (original.waveNumber || 1) + 1,
        parentCampaignId: original.id,
        price: original.price || 30000,
      });
      
      res.json(newCampaign);
    } catch (error) {
      console.error("Error creating wave:", error);
      res.status(500).json({ error: "第二弾の作成に失敗しました" });
    }
  });

  // 特集キャンペーンを削除
  app.delete("/api/admin/feature-campaigns/:id", adminAuth, async (req: AuthRequest, res) => {
    try {
      await storage.deleteFeatureCampaign(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting feature campaign:", error);
      res.status(500).json({ error: "特集キャンペーンの削除に失敗しました" });
    }
  });

  // 特集キャンペーンの応募一覧を取得
  app.get("/api/admin/feature-campaigns/:id/applications", adminAuth, async (req: AuthRequest, res) => {
    try {
      const applications = await storage.getFeatureApplicationsByCampaign(req.params.id);
      res.json(applications);
    } catch (error) {
      console.error("Error fetching feature applications:", error);
      res.status(500).json({ error: "応募一覧の取得に失敗しました" });
    }
  });

  // 応募を選出（先着順で選ぶ）
  app.post("/api/admin/feature-applications/:id/select", adminAuth, async (req: AuthRequest, res) => {
    try {
      const application = await storage.getFeatureApplication(req.params.id);
      if (!application) {
        return res.status(404).json({ error: "応募が見つかりません" });
      }
      
      const campaign = await storage.getFeatureCampaign(application.campaignId);
      if (!campaign) {
        return res.status(404).json({ error: "キャンペーンが見つかりません" });
      }
      
      // 空きがあるか確認
      const selectedCount = await storage.countSelectedApplications(application.campaignId);
      if (selectedCount >= (campaign.maxSpots || 3)) {
        return res.status(400).json({ error: "定員に達しました" });
      }
      
      const updated = await storage.updateFeatureApplication(req.params.id, {
        status: "selected",
        slotNumber: selectedCount + 1,
      });
      res.json(updated);
    } catch (error) {
      console.error("Error selecting application:", error);
      res.status(500).json({ error: "応募の選出に失敗しました" });
    }
  });

  // 応募を却下
  app.post("/api/admin/feature-applications/:id/reject", adminAuth, async (req: AuthRequest, res) => {
    try {
      const application = await storage.getFeatureApplication(req.params.id);
      if (!application) {
        return res.status(404).json({ error: "応募が見つかりません" });
      }
      
      const updated = await storage.updateFeatureApplication(req.params.id, {
        status: "rejected",
      });
      res.json(updated);
    } catch (error) {
      console.error("Error rejecting application:", error);
      res.status(500).json({ error: "応募の却下に失敗しました" });
    }
  });

  // 応募を掲載完了
  app.post("/api/admin/feature-applications/:id/complete", adminAuth, async (req: AuthRequest, res) => {
    try {
      const application = await storage.getFeatureApplication(req.params.id);
      if (!application) {
        return res.status(404).json({ error: "応募が見つかりません" });
      }
      
      if (application.status !== "selected") {
        return res.status(400).json({ error: "選出済みの応募のみ完了にできます" });
      }
      
      const updated = await storage.updateFeatureApplication(req.params.id, {
        status: "completed",
        completedAt: new Date(),
      });
      res.json(updated);
    } catch (error) {
      console.error("Error completing application:", error);
      res.status(500).json({ error: "応募の完了処理に失敗しました" });
    }
  });

  // ===== Events API (Public) =====

  app.get("/api/events", async (_req, res) => {
    try {
      const events = await storage.getPublishedEvents();
      res.json(events);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ error: "イベント一覧の取得に失敗しました" });
    }
  });

  return httpServer;
}
