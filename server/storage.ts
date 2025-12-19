import { 
  type User, type InsertUser, 
  type Spot, type InsertSpot,
  type Menu, type InsertMenu,
  type SavedSpot, type InsertSavedSpot,
  type VisitedSpot, type InsertVisitedSpot,
  type ChatMessage, type InsertChatMessage,
  type StoreOwner, type InsertStoreOwner,
  type Admin, type InsertAdmin,
  type SpotView, type InsertSpotView,
  type MenuView, type InsertMenuView,
  type FeaturedCollection, type InsertFeaturedCollection,
  type FeatureApplication, type InsertFeatureApplication,
  type FeatureSpot, type InsertFeatureSpot,
  type Event, type InsertEvent,
  users, spots, menus, savedSpots, visitedSpots, chatMessages, storeOwners, admins, spotViews, menuViews,
  featuredCollections, featureApplications, featureSpots, events
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, ilike, or, inArray, sql } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserAesthetics(userId: string, aesthetics: string[]): Promise<User | undefined>;

  getStoreOwner(id: string): Promise<StoreOwner | undefined>;
  getStoreOwnerByEmail(email: string): Promise<StoreOwner | undefined>;
  createStoreOwner(owner: InsertStoreOwner): Promise<StoreOwner>;
  updateStoreOwnerStripe(id: string, data: { stripeCustomerId?: string; stripeSubscriptionId?: string; subscriptionStatus?: string; subscriptionEndDate?: Date | null }): Promise<StoreOwner | undefined>;

  getSpots(): Promise<Spot[]>;
  getSpot(id: string): Promise<Spot | undefined>;
  getSpotsByOwner(ownerId: string): Promise<Spot[]>;
  getSpotsByAesthetics(aesthetics: string[]): Promise<Spot[]>;
  searchSpots(query: string): Promise<Spot[]>;
  getTrendingSpots(limit?: number): Promise<Spot[]>;
  getNewSpots(limit?: number): Promise<Spot[]>;
  getSpotRankingByWeeklyFavorites(limit?: number): Promise<{ spot: Spot; favoriteCount: number }[]>;
  createSpot(spot: InsertSpot): Promise<Spot>;
  updateSpot(id: string, spot: Partial<InsertSpot>): Promise<Spot | undefined>;
  deleteSpot(id: string): Promise<void>;

  getMenus(): Promise<Menu[]>;
  getMenusBySpot(spotId: string): Promise<Menu[]>;
  getMenusByOwner(ownerId: string): Promise<Menu[]>;
  getTrendingMenus(limit?: number): Promise<Menu[]>;
  getNewMenus(limit?: number): Promise<Menu[]>;
  searchMenus(query: string): Promise<Menu[]>;
  createMenu(menu: InsertMenu): Promise<Menu>;
  updateMenu(id: string, menu: Partial<InsertMenu>): Promise<Menu | undefined>;
  deleteMenu(id: string): Promise<void>;

  getSavedSpots(userId: string): Promise<Spot[]>;
  saveSpot(data: InsertSavedSpot): Promise<SavedSpot>;
  unsaveSpot(userId: string, spotId: string): Promise<void>;
  isSpotSaved(userId: string, spotId: string): Promise<boolean>;

  getVisitedSpots(userId: string): Promise<Spot[]>;
  markVisited(data: InsertVisitedSpot): Promise<VisitedSpot>;

  getChatHistory(sessionId: string): Promise<ChatMessage[]>;
  saveChatMessage(message: InsertChatMessage): Promise<ChatMessage>;

  getStripeProduct(productId: string): Promise<any>;
  getStripeSubscription(subscriptionId: string): Promise<any>;
  listStripeProductsWithPrices(): Promise<any[]>;

  recordSpotView(view: InsertSpotView): Promise<SpotView>;
  recordMenuView(view: InsertMenuView): Promise<MenuView>;

  getAdmin(id: string): Promise<Admin | undefined>;
  getAdminByEmail(email: string): Promise<Admin | undefined>;
  createAdmin(admin: InsertAdmin): Promise<Admin>;
  
  getPendingOwners(): Promise<StoreOwner[]>;
  approveOwner(id: string): Promise<StoreOwner | undefined>;
  rejectOwner(id: string): Promise<void>;
  getAllOwners(): Promise<StoreOwner[]>;
  
  getAllSpotsWithOwner(): Promise<(Spot & { ownerName?: string })[]>;
  getAllMenusWithSpot(): Promise<(Menu & { spotName?: string; ownerName?: string })[]>;
  hideSpot(id: string): Promise<Spot | undefined>;
  unhideSpot(id: string): Promise<Spot | undefined>;
  hideMenu(id: string): Promise<Menu | undefined>;
  unhideMenu(id: string): Promise<Menu | undefined>;
  
  getPlatformStats(): Promise<{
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
  }>;

  getOwnerInsights(ownerId: string, days?: number): Promise<{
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
  }>;

  // 特集機能
  getFeaturedCollections(): Promise<FeaturedCollection[]>;
  getPublishedFeaturedCollections(): Promise<FeaturedCollection[]>;
  getAcceptingFeaturedCollections(): Promise<FeaturedCollection[]>;
  getFeaturedCollection(id: string): Promise<FeaturedCollection | undefined>;
  createFeaturedCollection(data: InsertFeaturedCollection): Promise<FeaturedCollection>;
  updateFeaturedCollection(id: string, data: Partial<InsertFeaturedCollection>): Promise<FeaturedCollection | undefined>;
  deleteFeaturedCollection(id: string): Promise<void>;

  // 特集応募
  getFeatureApplication(id: string): Promise<FeatureApplication | undefined>;
  getFeatureApplications(featureId: string): Promise<(FeatureApplication & { spotName?: string; ownerName?: string })[]>;
  getFeatureApplicationsByOwner(ownerId: string): Promise<(FeatureApplication & { featureTitle?: string; spotName?: string; featureFee?: number })[]>;
  createFeatureApplication(data: InsertFeatureApplication): Promise<FeatureApplication>;
  updateFeatureApplication(id: string, data: Partial<InsertFeatureApplication>): Promise<FeatureApplication | undefined>;
  deleteFeatureApplication(id: string): Promise<void>;

  // 特集掲載スポット
  getFeatureSpots(featureId: string): Promise<(FeatureSpot & { spot: Spot })[]>;
  addFeatureSpot(data: InsertFeatureSpot): Promise<FeatureSpot>;
  removeFeatureSpot(featureId: string, spotId: string): Promise<void>;

  // イベント
  getEvents(): Promise<Event[]>;
  getPublishedEvents(): Promise<(Event & { spotName?: string })[]>;
  getEventsByOwner(ownerId: string): Promise<(Event & { spotName?: string })[]>;
  getEvent(id: string): Promise<Event | undefined>;
  createEvent(data: InsertEvent): Promise<Event>;
  updateEvent(id: string, data: Partial<InsertEvent>): Promise<Event | undefined>;
  deleteEvent(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserAesthetics(userId: string, aesthetics: string[]): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ favoriteAesthetics: aesthetics })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async getStoreOwner(id: string): Promise<StoreOwner | undefined> {
    const [owner] = await db.select().from(storeOwners).where(eq(storeOwners.id, id));
    return owner;
  }

  async getStoreOwnerByEmail(email: string): Promise<StoreOwner | undefined> {
    const [owner] = await db.select().from(storeOwners).where(eq(storeOwners.email, email));
    return owner;
  }

  async createStoreOwner(owner: InsertStoreOwner): Promise<StoreOwner> {
    const [created] = await db.insert(storeOwners).values(owner).returning();
    return created;
  }

  async updateStoreOwnerStripe(id: string, data: { stripeCustomerId?: string; stripeSubscriptionId?: string; subscriptionStatus?: string; subscriptionEndDate?: Date | null }): Promise<StoreOwner | undefined> {
    const [updated] = await db.update(storeOwners).set(data).where(eq(storeOwners.id, id)).returning();
    return updated;
  }

  async getSpots(): Promise<Spot[]> {
    return db.select().from(spots)
      .where(and(eq(spots.isHidden, false), eq(spots.isPublished, true)))
      .orderBy(desc(spots.instagramScore));
  }

  async getSpot(id: string): Promise<Spot | undefined> {
    const [spot] = await db.select().from(spots).where(eq(spots.id, id));
    return spot;
  }

  async getSpotsByOwner(ownerId: string): Promise<Spot[]> {
    return db.select().from(spots).where(eq(spots.ownerId, ownerId)).orderBy(desc(spots.createdAt));
  }

  async getSpotsByAesthetics(aesthetics: string[]): Promise<Spot[]> {
    const allSpots = await db.select().from(spots)
      .where(and(eq(spots.isHidden, false), eq(spots.isPublished, true)))
      .orderBy(desc(spots.instagramScore));
    return allSpots.filter(spot => 
      spot.aesthetics?.some(a => aesthetics.includes(a))
    );
  }

  async searchSpots(query: string): Promise<Spot[]> {
    const q = `%${query}%`;
    return db.select().from(spots).where(
      and(
        eq(spots.isHidden, false),
        eq(spots.isPublished, true),
        or(
          ilike(spots.name, q),
          ilike(spots.nameEn, q),
          ilike(spots.location, q)
        )
      )
    );
  }

  async getTrendingSpots(limit = 10): Promise<Spot[]> {
    return db.select().from(spots)
      .where(and(eq(spots.isTrending, true), eq(spots.isHidden, false), eq(spots.isPublished, true)))
      .orderBy(desc(spots.instagramScore))
      .limit(limit);
  }

  async getNewSpots(limit = 10): Promise<Spot[]> {
    return db.select().from(spots)
      .where(and(eq(spots.isNew, true), eq(spots.isHidden, false), eq(spots.isPublished, true)))
      .orderBy(desc(spots.createdAt))
      .limit(limit);
  }

  async getSpotRankingByWeeklyFavorites(limit = 10): Promise<{ spot: Spot; favoriteCount: number }[]> {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const result = await db
      .select({
        spotId: savedSpots.spotId,
        count: sql<number>`count(*)::int`.as('count'),
      })
      .from(savedSpots)
      .where(sql`${savedSpots.createdAt} >= ${oneWeekAgo}`)
      .groupBy(savedSpots.spotId)
      .orderBy(sql`count(*) desc`)
      .limit(limit);

    if (result.length === 0) {
      const topSpots = await db.select().from(spots).orderBy(desc(spots.instagramScore)).limit(limit);
      return topSpots.map(spot => ({ spot, favoriteCount: 0 }));
    }

    const spotIds = result.map(r => r.spotId);
    const rankedSpots = await db.select().from(spots).where(inArray(spots.id, spotIds));

    const spotMap = new Map(rankedSpots.map(s => [s.id, s]));
    
    return result
      .filter(r => spotMap.has(r.spotId))
      .map(r => ({
        spot: spotMap.get(r.spotId)!,
        favoriteCount: r.count,
      }));
  }

  async createSpot(spot: InsertSpot): Promise<Spot> {
    const [created] = await db.insert(spots).values(spot).returning();
    return created;
  }

  async updateSpot(id: string, spot: Partial<InsertSpot>): Promise<Spot | undefined> {
    const [updated] = await db.update(spots).set(spot).where(eq(spots.id, id)).returning();
    return updated;
  }

  async deleteSpot(id: string): Promise<void> {
    await db.delete(menus).where(eq(menus.spotId, id));
    await db.delete(spots).where(eq(spots.id, id));
  }

  async getMenus(): Promise<Menu[]> {
    return db.select().from(menus)
      .where(and(eq(menus.isHidden, false), eq(menus.isPublished, true)))
      .orderBy(desc(menus.createdAt));
  }

  async getMenusBySpot(spotId: string): Promise<Menu[]> {
    return db.select().from(menus)
      .where(and(eq(menus.spotId, spotId), eq(menus.isHidden, false), eq(menus.isPublished, true)));
  }

  async getMenusByOwner(ownerId: string): Promise<Menu[]> {
    return db.select().from(menus).where(eq(menus.ownerId, ownerId)).orderBy(desc(menus.createdAt));
  }

  async getTrendingMenus(limit = 10): Promise<Menu[]> {
    return db.select().from(menus)
      .where(and(eq(menus.isTrending, true), eq(menus.isHidden, false), eq(menus.isPublished, true)))
      .orderBy(desc(menus.createdAt))
      .limit(limit);
  }

  async getNewMenus(limit = 10): Promise<Menu[]> {
    return db.select().from(menus)
      .where(and(eq(menus.isNew, true), eq(menus.isHidden, false), eq(menus.isPublished, true)))
      .orderBy(desc(menus.createdAt))
      .limit(limit);
  }

  async searchMenus(query: string): Promise<Menu[]> {
    const searchPattern = `%${query}%`;
    return db.select().from(menus)
      .where(
        and(
          eq(menus.isHidden, false),
          eq(menus.isPublished, true),
          or(
            ilike(menus.name, searchPattern),
            ilike(menus.description, searchPattern),
            ilike(menus.category, searchPattern)
          )
        )
      )
      .orderBy(desc(menus.createdAt));
  }

  async createMenu(menu: InsertMenu): Promise<Menu> {
    const [created] = await db.insert(menus).values(menu).returning();
    return created;
  }

  async updateMenu(id: string, menu: Partial<InsertMenu>): Promise<Menu | undefined> {
    const [updated] = await db.update(menus).set(menu).where(eq(menus.id, id)).returning();
    return updated;
  }

  async deleteMenu(id: string): Promise<void> {
    await db.delete(menus).where(eq(menus.id, id));
  }

  async getSavedSpots(userId: string): Promise<Spot[]> {
    const saved = await db.select().from(savedSpots).where(eq(savedSpots.userId, userId));
    if (saved.length === 0) return [];
    const spotIds = saved.map(s => s.spotId);
    return db.select().from(spots).where(inArray(spots.id, spotIds));
  }

  async saveSpot(data: InsertSavedSpot): Promise<SavedSpot> {
    const [saved] = await db.insert(savedSpots).values(data).returning();
    return saved;
  }

  async unsaveSpot(userId: string, spotId: string): Promise<void> {
    await db.delete(savedSpots).where(
      and(eq(savedSpots.userId, userId), eq(savedSpots.spotId, spotId))
    );
  }

  async isSpotSaved(userId: string, spotId: string): Promise<boolean> {
    const [saved] = await db.select().from(savedSpots).where(
      and(eq(savedSpots.userId, userId), eq(savedSpots.spotId, spotId))
    );
    return !!saved;
  }

  async getVisitedSpots(userId: string): Promise<Spot[]> {
    const visited = await db.select().from(visitedSpots).where(eq(visitedSpots.userId, userId));
    if (visited.length === 0) return [];
    const spotIds = visited.map(v => v.spotId);
    return db.select().from(spots).where(inArray(spots.id, spotIds));
  }

  async markVisited(data: InsertVisitedSpot): Promise<VisitedSpot> {
    const [visited] = await db.insert(visitedSpots).values(data).returning();
    return visited;
  }

  async getChatHistory(sessionId: string): Promise<ChatMessage[]> {
    return db.select().from(chatMessages)
      .where(eq(chatMessages.sessionId, sessionId))
      .orderBy(chatMessages.createdAt);
  }

  async saveChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [saved] = await db.insert(chatMessages).values(message).returning();
    return saved;
  }

  async getStripeProduct(productId: string): Promise<any> {
    const result = await db.execute(
      sql`SELECT * FROM stripe.products WHERE id = ${productId}`
    );
    return result.rows[0] || null;
  }

  async getStripeSubscription(subscriptionId: string): Promise<any> {
    const result = await db.execute(
      sql`SELECT * FROM stripe.subscriptions WHERE id = ${subscriptionId}`
    );
    return result.rows[0] || null;
  }

  async listStripeProductsWithPrices(): Promise<any[]> {
    const result = await db.execute(
      sql`
        SELECT 
          p.id as product_id,
          p.name as product_name,
          p.description as product_description,
          p.active as product_active,
          p.metadata as product_metadata,
          pr.id as price_id,
          pr.unit_amount,
          pr.currency,
          pr.recurring,
          pr.active as price_active
        FROM stripe.products p
        LEFT JOIN stripe.prices pr ON pr.product = p.id AND pr.active = true
        WHERE p.active = true
        ORDER BY p.id, pr.unit_amount
      `
    );
    return result.rows;
  }

  async recordSpotView(view: InsertSpotView): Promise<SpotView> {
    const [recorded] = await db.insert(spotViews).values(view).returning();
    return recorded;
  }

  async recordMenuView(view: InsertMenuView): Promise<MenuView> {
    const [recorded] = await db.insert(menuViews).values(view).returning();
    return recorded;
  }

  async getOwnerInsights(ownerId: string, days = 30): Promise<{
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
  }> {
    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - days);

    const ownerSpots = await db.select().from(spots).where(eq(spots.ownerId, ownerId));
    const spotIds = ownerSpots.map(s => s.id);

    if (spotIds.length === 0) {
      return {
        totalViews: 0,
        totalFavorites: 0,
        totalVisited: 0,
        spotStats: [],
        menuStats: [],
        sourceBreakdown: [],
        searchQueries: [],
        aestheticFilters: [],
        dailyTrend: [],
      };
    }

    const viewsResult = await db
      .select({ spotId: spotViews.spotId, count: sql<number>`count(*)::int` })
      .from(spotViews)
      .where(and(
        inArray(spotViews.spotId, spotIds),
        sql`${spotViews.createdAt} >= ${daysAgo}`
      ))
      .groupBy(spotViews.spotId);

    const favoritesResult = await db
      .select({ spotId: savedSpots.spotId, count: sql<number>`count(*)::int` })
      .from(savedSpots)
      .where(and(
        inArray(savedSpots.spotId, spotIds),
        sql`${savedSpots.createdAt} >= ${daysAgo}`
      ))
      .groupBy(savedSpots.spotId);

    const visitedResult = await db
      .select({ spotId: visitedSpots.spotId, count: sql<number>`count(*)::int` })
      .from(visitedSpots)
      .where(and(
        inArray(visitedSpots.spotId, spotIds),
        sql`${visitedSpots.visitedAt} >= ${daysAgo}`
      ))
      .groupBy(visitedSpots.spotId);

    const viewsMap = new Map(viewsResult.map(r => [r.spotId, r.count]));
    const favoritesMap = new Map(favoritesResult.map(r => [r.spotId, r.count]));
    const visitedMap = new Map(visitedResult.map(r => [r.spotId, r.count]));

    const spotStats = ownerSpots.map(spot => ({
      spotId: spot.id,
      spotName: spot.name,
      views: viewsMap.get(spot.id) || 0,
      favorites: favoritesMap.get(spot.id) || 0,
      visited: visitedMap.get(spot.id) || 0,
    }));

    const totalViews = spotStats.reduce((sum, s) => sum + s.views, 0);
    const totalFavorites = spotStats.reduce((sum, s) => sum + s.favorites, 0);
    const totalVisited = spotStats.reduce((sum, s) => sum + s.visited, 0);

    const ownerMenus = await db.select().from(menus).where(eq(menus.ownerId, ownerId));
    const menuIds = ownerMenus.map(m => m.id);

    let menuStats: Array<{ menuId: string; menuName: string; spotName: string; views: number }> = [];
    if (menuIds.length > 0) {
      const menuViewsResult = await db
        .select({ menuId: menuViews.menuId, count: sql<number>`count(*)::int` })
        .from(menuViews)
        .where(and(
          inArray(menuViews.menuId, menuIds),
          sql`${menuViews.createdAt} >= ${daysAgo}`
        ))
        .groupBy(menuViews.menuId);

      const menuViewsMap = new Map(menuViewsResult.map(r => [r.menuId, r.count]));
      const spotNameMap = new Map(ownerSpots.map(s => [s.id, s.name]));

      menuStats = ownerMenus.map(menu => ({
        menuId: menu.id,
        menuName: menu.name,
        spotName: spotNameMap.get(menu.spotId) || '',
        views: menuViewsMap.get(menu.id) || 0,
      }));
    }

    const sourceResult = await db
      .select({ source: spotViews.source, count: sql<number>`count(*)::int` })
      .from(spotViews)
      .where(and(
        inArray(spotViews.spotId, spotIds),
        sql`${spotViews.createdAt} >= ${daysAgo}`,
        sql`${spotViews.source} IS NOT NULL`
      ))
      .groupBy(spotViews.source);

    const sourceBreakdown = sourceResult
      .filter(r => r.source)
      .map(r => ({ source: r.source!, count: r.count }))
      .sort((a, b) => b.count - a.count);

    const searchResult = await db
      .select({ query: spotViews.searchQuery, count: sql<number>`count(*)::int` })
      .from(spotViews)
      .where(and(
        inArray(spotViews.spotId, spotIds),
        sql`${spotViews.createdAt} >= ${daysAgo}`,
        sql`${spotViews.searchQuery} IS NOT NULL`
      ))
      .groupBy(spotViews.searchQuery);

    const searchQueries = searchResult
      .filter(r => r.query)
      .map(r => ({ query: r.query!, count: r.count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const aestheticResult = await db.execute(sql`
      SELECT unnest(aesthetic_filter) as aesthetic, count(*)::int as count
      FROM spot_views
      WHERE spot_id = ANY(${spotIds})
        AND created_at >= ${daysAgo}
        AND aesthetic_filter IS NOT NULL
      GROUP BY unnest(aesthetic_filter)
      ORDER BY count DESC
      LIMIT 10
    `);

    const aestheticFilters = (aestheticResult.rows as Array<{ aesthetic: string; count: number }>)
      .map(r => ({ aesthetic: r.aesthetic, count: Number(r.count) }));

    const dailyResult = await db.execute(sql`
      SELECT 
        DATE(created_at) as date,
        count(*)::int as views
      FROM spot_views
      WHERE spot_id = ANY(${spotIds})
        AND created_at >= ${daysAgo}
      GROUP BY DATE(created_at)
      ORDER BY date
    `);

    const dailyFavoritesResult = await db.execute(sql`
      SELECT 
        DATE(created_at) as date,
        count(*)::int as favorites
      FROM saved_spots
      WHERE spot_id = ANY(${spotIds})
        AND created_at >= ${daysAgo}
      GROUP BY DATE(created_at)
      ORDER BY date
    `);

    const dailyMap = new Map<string, { views: number; favorites: number }>();
    for (const row of dailyResult.rows as Array<{ date: string; views: number }>) {
      const dateStr = new Date(row.date).toISOString().split('T')[0];
      dailyMap.set(dateStr, { views: Number(row.views), favorites: 0 });
    }
    for (const row of dailyFavoritesResult.rows as Array<{ date: string; favorites: number }>) {
      const dateStr = new Date(row.date).toISOString().split('T')[0];
      const existing = dailyMap.get(dateStr) || { views: 0, favorites: 0 };
      existing.favorites = Number(row.favorites);
      dailyMap.set(dateStr, existing);
    }

    const dailyTrend = Array.from(dailyMap.entries())
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return {
      totalViews,
      totalFavorites,
      totalVisited,
      spotStats,
      menuStats,
      sourceBreakdown,
      searchQueries,
      aestheticFilters,
      dailyTrend,
    };
  }

  async getAdmin(id: string): Promise<Admin | undefined> {
    const [admin] = await db.select().from(admins).where(eq(admins.id, id));
    return admin;
  }

  async getAdminByEmail(email: string): Promise<Admin | undefined> {
    const [admin] = await db.select().from(admins).where(eq(admins.email, email));
    return admin;
  }

  async createAdmin(admin: InsertAdmin): Promise<Admin> {
    const [created] = await db.insert(admins).values(admin).returning();
    return created;
  }

  async getPendingOwners(): Promise<StoreOwner[]> {
    return db.select().from(storeOwners)
      .where(eq(storeOwners.isApproved, false))
      .orderBy(desc(storeOwners.createdAt));
  }

  async approveOwner(id: string): Promise<StoreOwner | undefined> {
    const [updated] = await db.update(storeOwners)
      .set({ isApproved: true })
      .where(eq(storeOwners.id, id))
      .returning();
    return updated;
  }

  async rejectOwner(id: string): Promise<void> {
    await db.delete(storeOwners).where(eq(storeOwners.id, id));
  }

  async getAllOwners(): Promise<StoreOwner[]> {
    return db.select().from(storeOwners).orderBy(desc(storeOwners.createdAt));
  }

  async getAllSpotsWithOwner(): Promise<(Spot & { ownerName?: string })[]> {
    const allSpots = await db.select().from(spots).orderBy(desc(spots.createdAt));
    const ownerIds = Array.from(new Set(allSpots.filter(s => s.ownerId).map(s => s.ownerId!)));
    
    if (ownerIds.length === 0) {
      return allSpots.map(s => ({ ...s, ownerName: undefined }));
    }
    
    const owners = await db.select().from(storeOwners).where(inArray(storeOwners.id, ownerIds));
    const ownerMap = new Map(owners.map(o => [o.id, o.displayName]));
    
    return allSpots.map(s => ({
      ...s,
      ownerName: s.ownerId ? ownerMap.get(s.ownerId) : undefined,
    }));
  }

  async getAllMenusWithSpot(): Promise<(Menu & { spotName?: string; ownerName?: string })[]> {
    const allMenus = await db.select().from(menus).orderBy(desc(menus.createdAt));
    const spotIds = Array.from(new Set(allMenus.map(m => m.spotId)));
    const ownerIds = Array.from(new Set(allMenus.filter(m => m.ownerId).map(m => m.ownerId!)));
    
    const spotsList = spotIds.length > 0 
      ? await db.select().from(spots).where(inArray(spots.id, spotIds))
      : [];
    const ownersList = ownerIds.length > 0
      ? await db.select().from(storeOwners).where(inArray(storeOwners.id, ownerIds))
      : [];
    
    const spotMap = new Map(spotsList.map(s => [s.id, s.name]));
    const ownerMap = new Map(ownersList.map(o => [o.id, o.displayName]));
    
    return allMenus.map(m => ({
      ...m,
      spotName: spotMap.get(m.spotId),
      ownerName: m.ownerId ? ownerMap.get(m.ownerId) : undefined,
    }));
  }

  async hideSpot(id: string): Promise<Spot | undefined> {
    const [updated] = await db.update(spots)
      .set({ isHidden: true })
      .where(eq(spots.id, id))
      .returning();
    return updated;
  }

  async unhideSpot(id: string): Promise<Spot | undefined> {
    const [updated] = await db.update(spots)
      .set({ isHidden: false })
      .where(eq(spots.id, id))
      .returning();
    return updated;
  }

  async hideMenu(id: string): Promise<Menu | undefined> {
    const [updated] = await db.update(menus)
      .set({ isHidden: true })
      .where(eq(menus.id, id))
      .returning();
    return updated;
  }

  async unhideMenu(id: string): Promise<Menu | undefined> {
    const [updated] = await db.update(menus)
      .set({ isHidden: false })
      .where(eq(menus.id, id))
      .returning();
    return updated;
  }

  async getPlatformStats(): Promise<{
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
  }> {
    const [userCount] = await db.select({ count: sql<number>`count(*)::int` }).from(users);
    const [ownerCount] = await db.select({ count: sql<number>`count(*)::int` }).from(storeOwners);
    const [pendingCount] = await db.select({ count: sql<number>`count(*)::int` })
      .from(storeOwners)
      .where(eq(storeOwners.isApproved, false));
    const [activeSubCount] = await db.select({ count: sql<number>`count(*)::int` })
      .from(storeOwners)
      .where(eq(storeOwners.subscriptionStatus, 'active'));
    const [spotCount] = await db.select({ count: sql<number>`count(*)::int` }).from(spots);
    const [hiddenSpotCount] = await db.select({ count: sql<number>`count(*)::int` })
      .from(spots)
      .where(eq(spots.isHidden, true));
    const [menuCount] = await db.select({ count: sql<number>`count(*)::int` }).from(menus);
    const [hiddenMenuCount] = await db.select({ count: sql<number>`count(*)::int` })
      .from(menus)
      .where(eq(menus.isHidden, true));
    const [viewCount] = await db.select({ count: sql<number>`count(*)::int` }).from(spotViews);
    const [favCount] = await db.select({ count: sql<number>`count(*)::int` }).from(savedSpots);

    return {
      totalUsers: userCount.count,
      totalOwners: ownerCount.count,
      pendingOwners: pendingCount.count,
      activeSubscriptions: activeSubCount.count,
      totalSpots: spotCount.count,
      hiddenSpots: hiddenSpotCount.count,
      totalMenus: menuCount.count,
      hiddenMenus: hiddenMenuCount.count,
      totalViews: viewCount.count,
      totalFavorites: favCount.count,
    };
  }

  // 特集機能
  async getFeaturedCollections(): Promise<FeaturedCollection[]> {
    return db.select().from(featuredCollections).orderBy(desc(featuredCollections.createdAt));
  }

  async getPublishedFeaturedCollections(): Promise<FeaturedCollection[]> {
    return db.select().from(featuredCollections)
      .where(eq(featuredCollections.isPublished, true))
      .orderBy(desc(featuredCollections.createdAt));
  }

  async getAcceptingFeaturedCollections(): Promise<FeaturedCollection[]> {
    return db.select().from(featuredCollections)
      .where(eq(featuredCollections.isAcceptingApplications, true))
      .orderBy(desc(featuredCollections.createdAt));
  }

  async getFeaturedCollection(id: string): Promise<FeaturedCollection | undefined> {
    const [feature] = await db.select().from(featuredCollections).where(eq(featuredCollections.id, id));
    return feature;
  }

  async createFeaturedCollection(data: InsertFeaturedCollection): Promise<FeaturedCollection> {
    const [feature] = await db.insert(featuredCollections).values(data).returning();
    return feature;
  }

  async updateFeaturedCollection(id: string, data: Partial<InsertFeaturedCollection>): Promise<FeaturedCollection | undefined> {
    const [feature] = await db.update(featuredCollections).set(data).where(eq(featuredCollections.id, id)).returning();
    return feature;
  }

  async deleteFeaturedCollection(id: string): Promise<void> {
    await db.delete(featureSpots).where(eq(featureSpots.featureId, id));
    await db.delete(featureApplications).where(eq(featureApplications.featureId, id));
    await db.delete(featuredCollections).where(eq(featuredCollections.id, id));
  }

  // 特集応募
  async getFeatureApplication(id: string): Promise<FeatureApplication | undefined> {
    const [app] = await db.select().from(featureApplications).where(eq(featureApplications.id, id));
    return app;
  }

  async getFeatureApplications(featureId: string): Promise<(FeatureApplication & { spotName?: string; ownerName?: string })[]> {
    const applications = await db.select().from(featureApplications)
      .where(eq(featureApplications.featureId, featureId))
      .orderBy(desc(featureApplications.createdAt));
    
    const result = await Promise.all(applications.map(async (app) => {
      const [spot] = await db.select().from(spots).where(eq(spots.id, app.spotId));
      const [owner] = await db.select().from(storeOwners).where(eq(storeOwners.id, app.ownerId));
      return {
        ...app,
        spotName: spot?.name,
        ownerName: owner?.displayName,
      };
    }));
    return result;
  }

  async getFeatureApplicationsByOwner(ownerId: string): Promise<(FeatureApplication & { featureTitle?: string; spotName?: string; featureFee?: number })[]> {
    const applications = await db.select().from(featureApplications)
      .where(eq(featureApplications.ownerId, ownerId))
      .orderBy(desc(featureApplications.createdAt));
    
    const result = await Promise.all(applications.map(async (app) => {
      const [feature] = await db.select().from(featuredCollections).where(eq(featuredCollections.id, app.featureId));
      const [spot] = await db.select().from(spots).where(eq(spots.id, app.spotId));
      return {
        ...app,
        featureTitle: feature?.title,
        spotName: spot?.name,
        featureFee: feature?.featureFee,
      };
    }));
    return result;
  }

  async createFeatureApplication(data: InsertFeatureApplication): Promise<FeatureApplication> {
    const [app] = await db.insert(featureApplications).values(data).returning();
    return app;
  }

  async updateFeatureApplication(id: string, data: Partial<InsertFeatureApplication>): Promise<FeatureApplication | undefined> {
    const [app] = await db.update(featureApplications).set(data).where(eq(featureApplications.id, id)).returning();
    return app;
  }

  async deleteFeatureApplication(id: string): Promise<void> {
    await db.delete(featureApplications).where(eq(featureApplications.id, id));
  }

  // 特集掲載スポット
  async getFeatureSpots(featureId: string): Promise<(FeatureSpot & { spot: Spot })[]> {
    const featureSpotsList = await db.select().from(featureSpots)
      .where(eq(featureSpots.featureId, featureId))
      .orderBy(featureSpots.order);
    
    const result = await Promise.all(featureSpotsList.map(async (fs) => {
      const [spot] = await db.select().from(spots).where(eq(spots.id, fs.spotId));
      return { ...fs, spot };
    }));
    return result;
  }

  async addFeatureSpot(data: InsertFeatureSpot): Promise<FeatureSpot> {
    const [fs] = await db.insert(featureSpots).values(data).returning();
    return fs;
  }

  async removeFeatureSpot(featureId: string, spotId: string): Promise<void> {
    await db.delete(featureSpots).where(
      and(eq(featureSpots.featureId, featureId), eq(featureSpots.spotId, spotId))
    );
  }

  // イベント
  async getEvents(): Promise<Event[]> {
    return db.select().from(events).orderBy(desc(events.createdAt));
  }

  async getPublishedEvents(): Promise<(Event & { spotName?: string })[]> {
    const eventList = await db.select().from(events)
      .where(and(eq(events.isPublished, true), eq(events.isPaid, true)))
      .orderBy(desc(events.createdAt));
    
    const result = await Promise.all(eventList.map(async (event) => {
      const [spot] = await db.select().from(spots).where(eq(spots.id, event.spotId));
      return { ...event, spotName: spot?.name };
    }));
    return result;
  }

  async getEventsByOwner(ownerId: string): Promise<(Event & { spotName?: string })[]> {
    const eventList = await db.select().from(events)
      .where(eq(events.ownerId, ownerId))
      .orderBy(desc(events.createdAt));
    
    const result = await Promise.all(eventList.map(async (event) => {
      const [spot] = await db.select().from(spots).where(eq(spots.id, event.spotId));
      return { ...event, spotName: spot?.name };
    }));
    return result;
  }

  async getEvent(id: string): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event;
  }

  async createEvent(data: InsertEvent): Promise<Event> {
    const [event] = await db.insert(events).values(data).returning();
    return event;
  }

  async updateEvent(id: string, data: Partial<InsertEvent>): Promise<Event | undefined> {
    const [event] = await db.update(events).set(data).where(eq(events.id, id)).returning();
    return event;
  }

  async deleteEvent(id: string): Promise<void> {
    await db.delete(events).where(eq(events.id, id));
  }
}

export const storage = new DatabaseStorage();
