import { 
  type User, type InsertUser, 
  type Spot, type InsertSpot,
  type Menu, type InsertMenu,
  type SavedSpot, type InsertSavedSpot,
  type VisitedSpot, type InsertVisitedSpot,
  type ChatMessage, type InsertChatMessage,
  type StoreOwner, type InsertStoreOwner,
  users, spots, menus, savedSpots, visitedSpots, chatMessages, storeOwners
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
    return db.select().from(spots).orderBy(desc(spots.instagramScore));
  }

  async getSpot(id: string): Promise<Spot | undefined> {
    const [spot] = await db.select().from(spots).where(eq(spots.id, id));
    return spot;
  }

  async getSpotsByOwner(ownerId: string): Promise<Spot[]> {
    return db.select().from(spots).where(eq(spots.ownerId, ownerId)).orderBy(desc(spots.createdAt));
  }

  async getSpotsByAesthetics(aesthetics: string[]): Promise<Spot[]> {
    const allSpots = await db.select().from(spots).orderBy(desc(spots.instagramScore));
    return allSpots.filter(spot => 
      spot.aesthetics?.some(a => aesthetics.includes(a))
    );
  }

  async searchSpots(query: string): Promise<Spot[]> {
    const q = `%${query}%`;
    return db.select().from(spots).where(
      or(
        ilike(spots.name, q),
        ilike(spots.nameEn, q),
        ilike(spots.location, q)
      )
    );
  }

  async getTrendingSpots(limit = 10): Promise<Spot[]> {
    return db.select().from(spots)
      .where(eq(spots.isTrending, true))
      .orderBy(desc(spots.instagramScore))
      .limit(limit);
  }

  async getNewSpots(limit = 10): Promise<Spot[]> {
    return db.select().from(spots)
      .where(eq(spots.isNew, true))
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
    return db.select().from(menus).orderBy(desc(menus.createdAt));
  }

  async getMenusBySpot(spotId: string): Promise<Menu[]> {
    return db.select().from(menus).where(eq(menus.spotId, spotId));
  }

  async getMenusByOwner(ownerId: string): Promise<Menu[]> {
    return db.select().from(menus).where(eq(menus.ownerId, ownerId)).orderBy(desc(menus.createdAt));
  }

  async getTrendingMenus(limit = 10): Promise<Menu[]> {
    return db.select().from(menus)
      .where(eq(menus.isTrending, true))
      .orderBy(desc(menus.createdAt))
      .limit(limit);
  }

  async getNewMenus(limit = 10): Promise<Menu[]> {
    return db.select().from(menus)
      .where(eq(menus.isNew, true))
      .orderBy(desc(menus.createdAt))
      .limit(limit);
  }

  async searchMenus(query: string): Promise<Menu[]> {
    const searchPattern = `%${query}%`;
    return db.select().from(menus)
      .where(
        or(
          ilike(menus.name, searchPattern),
          ilike(menus.description, searchPattern),
          ilike(menus.category, searchPattern)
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
}

export const storage = new DatabaseStorage();
