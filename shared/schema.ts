import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  displayName: text("display_name"),
  avatarUrl: text("avatar_url"),
  favoriteAesthetics: text("favorite_aesthetics").array(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const spots = pgTable("spots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  nameEn: text("name_en"),
  description: text("description"),
  imageUrl: text("image_url").notNull(),
  images: text("images").array(),
  location: text("location").notNull(),
  address: text("address"),
  hours: text("hours"),
  features: text("features").array(),
  aesthetics: text("aesthetics").array().notNull(),
  rating: real("rating").default(0),
  instagramScore: integer("instagram_score").default(0),
  isNew: boolean("is_new").default(false),
  isTrending: boolean("is_trending").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const menus = pgTable("menus", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  spotId: varchar("spot_id").notNull().references(() => spots.id),
  name: text("name").notNull(),
  description: text("description"),
  imageUrl: text("image_url").notNull(),
  price: integer("price").notNull(),
  category: text("category").notNull(),
  isNew: boolean("is_new").default(false),
  isTrending: boolean("is_trending").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const savedSpots = pgTable("saved_spots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  spotId: varchar("spot_id").notNull().references(() => spots.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const visitedSpots = pgTable("visited_spots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  spotId: varchar("spot_id").notNull().references(() => spots.id),
  visitedAt: timestamp("visited_at").defaultNow(),
});

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  sessionId: varchar("session_id").notNull(),
  role: text("role").notNull(),
  content: text("content").notNull(),
  imageUrl: text("image_url"),
  metadata: text("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  displayName: true,
});

export const insertSpotSchema = createInsertSchema(spots).omit({
  id: true,
  createdAt: true,
});

export const insertMenuSchema = createInsertSchema(menus).omit({
  id: true,
  createdAt: true,
});

export const insertSavedSpotSchema = createInsertSchema(savedSpots).omit({
  id: true,
  createdAt: true,
});

export const insertVisitedSpotSchema = createInsertSchema(visitedSpots).omit({
  id: true,
  visitedAt: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertSpot = z.infer<typeof insertSpotSchema>;
export type Spot = typeof spots.$inferSelect;
export type InsertMenu = z.infer<typeof insertMenuSchema>;
export type Menu = typeof menus.$inferSelect;
export type InsertSavedSpot = z.infer<typeof insertSavedSpotSchema>;
export type SavedSpot = typeof savedSpots.$inferSelect;
export type InsertVisitedSpot = z.infer<typeof insertVisitedSpotSchema>;
export type VisitedSpot = typeof visitedSpots.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;

export const aestheticTypes = [
  "korean", "moody", "bright", "minimal", "botanical", 
  "industrial", "vintage", "pastel", "zen"
] as const;
export type AestheticType = typeof aestheticTypes[number];

export const menuCategories = ["drink", "dessert", "food"] as const;
export type MenuCategory = typeof menuCategories[number];
