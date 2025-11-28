import { 
  type User, type InsertUser, 
  type Spot, type InsertSpot,
  type Menu, type InsertMenu,
  type SavedSpot, type InsertSavedSpot,
  type VisitedSpot, type InsertVisitedSpot,
  type ChatMessage, type InsertChatMessage,
  users, spots, menus, savedSpots, visitedSpots, chatMessages
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, ilike, or, inArray } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserAesthetics(userId: string, aesthetics: string[]): Promise<User | undefined>;

  getSpots(): Promise<Spot[]>;
  getSpot(id: string): Promise<Spot | undefined>;
  getSpotsByAesthetics(aesthetics: string[]): Promise<Spot[]>;
  searchSpots(query: string): Promise<Spot[]>;
  getTrendingSpots(limit?: number): Promise<Spot[]>;
  getNewSpots(limit?: number): Promise<Spot[]>;
  createSpot(spot: InsertSpot): Promise<Spot>;
  updateSpot(id: string, spot: Partial<InsertSpot>): Promise<Spot | undefined>;

  getMenus(): Promise<Menu[]>;
  getMenusBySpot(spotId: string): Promise<Menu[]>;
  getTrendingMenus(limit?: number): Promise<Menu[]>;
  createMenu(menu: InsertMenu): Promise<Menu>;

  getSavedSpots(userId: string): Promise<Spot[]>;
  saveSpot(data: InsertSavedSpot): Promise<SavedSpot>;
  unsaveSpot(userId: string, spotId: string): Promise<void>;
  isSpotSaved(userId: string, spotId: string): Promise<boolean>;

  getVisitedSpots(userId: string): Promise<Spot[]>;
  markVisited(data: InsertVisitedSpot): Promise<VisitedSpot>;

  getChatHistory(sessionId: string): Promise<ChatMessage[]>;
  saveChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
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

  async getSpots(): Promise<Spot[]> {
    return db.select().from(spots).orderBy(desc(spots.instagramScore));
  }

  async getSpot(id: string): Promise<Spot | undefined> {
    const [spot] = await db.select().from(spots).where(eq(spots.id, id));
    return spot;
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

  async createSpot(spot: InsertSpot): Promise<Spot> {
    const [created] = await db.insert(spots).values(spot).returning();
    return created;
  }

  async updateSpot(id: string, spot: Partial<InsertSpot>): Promise<Spot | undefined> {
    const [updated] = await db.update(spots).set(spot).where(eq(spots.id, id)).returning();
    return updated;
  }

  async getMenus(): Promise<Menu[]> {
    return db.select().from(menus).orderBy(desc(menus.createdAt));
  }

  async getMenusBySpot(spotId: string): Promise<Menu[]> {
    return db.select().from(menus).where(eq(menus.spotId, spotId));
  }

  async getTrendingMenus(limit = 10): Promise<Menu[]> {
    return db.select().from(menus)
      .where(eq(menus.isTrending, true))
      .orderBy(desc(menus.createdAt))
      .limit(limit);
  }

  async createMenu(menu: InsertMenu): Promise<Menu> {
    const [created] = await db.insert(menus).values(menu).returning();
    return created;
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
}

export const storage = new DatabaseStorage();
