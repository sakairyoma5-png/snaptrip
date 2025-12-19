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

export const admins = pgTable("admins", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  displayName: text("display_name").notNull(),
  role: text("role").default("admin"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const storeOwners = pgTable("store_owners", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  displayName: text("display_name").notNull(),
  phone: text("phone"),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  subscriptionStatus: text("subscription_status").default("inactive"),
  subscriptionEndDate: timestamp("subscription_end_date"),
  isApproved: boolean("is_approved").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const spots = pgTable("spots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ownerId: varchar("owner_id").references(() => storeOwners.id),
  name: text("name").notNull(),
  nameEn: text("name_en"),
  description: text("description"),
  imageUrl: text("image_url").notNull(),
  images: text("images").array(),
  location: text("location").notNull(),
  address: text("address"),
  latitude: real("latitude"),
  longitude: real("longitude"),
  hours: text("hours"),
  features: text("features").array(),
  aesthetics: text("aesthetics").array().notNull(),
  rating: real("rating").default(0),
  instagramScore: integer("instagram_score").default(0),
  isNew: boolean("is_new").default(false),
  isTrending: boolean("is_trending").default(false),
  isHidden: boolean("is_hidden").default(false),
  isPublished: boolean("is_published").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const menus = pgTable("menus", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  spotId: varchar("spot_id").notNull().references(() => spots.id),
  ownerId: varchar("owner_id").references(() => storeOwners.id),
  name: text("name").notNull(),
  description: text("description"),
  imageUrl: text("image_url").notNull(),
  price: integer("price").notNull(),
  category: text("category").notNull(),
  isNew: boolean("is_new").default(false),
  isTrending: boolean("is_trending").default(false),
  isHidden: boolean("is_hidden").default(false),
  isPublished: boolean("is_published").default(false),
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

export const spotViews = pgTable("spot_views", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  spotId: varchar("spot_id").notNull().references(() => spots.id),
  userId: varchar("user_id").references(() => users.id),
  source: text("source"),
  searchQuery: text("search_query"),
  aestheticFilter: text("aesthetic_filter").array(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const menuViews = pgTable("menu_views", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  menuId: varchar("menu_id").notNull().references(() => menus.id),
  spotId: varchar("spot_id").notNull().references(() => spots.id),
  userId: varchar("user_id").references(() => users.id),
  source: text("source"),
  createdAt: timestamp("created_at").defaultNow(),
});

// 特集（運営が作成するキュレーションコンテンツ）
export const featuredCollections = pgTable("featured_collections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  imageUrl: text("image_url").notNull(),
  isPublished: boolean("is_published").default(false),
  isAcceptingApplications: boolean("is_accepting_applications").default(true),
  applicationFee: integer("application_fee").default(0), // 応募は無料
  featureFee: integer("feature_fee").default(20000), // 掲載料¥20,000
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

// 特集への応募
export const featureApplications = pgTable("feature_applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  featureId: varchar("feature_id").notNull().references(() => featuredCollections.id),
  spotId: varchar("spot_id").notNull().references(() => spots.id),
  ownerId: varchar("owner_id").notNull().references(() => storeOwners.id),
  message: text("message"), // アピールポイント
  status: text("status").default("pending"), // pending, approved, rejected, paid
  isPaid: boolean("is_paid").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// 特集に掲載されたスポット
export const featureSpots = pgTable("feature_spots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  featureId: varchar("feature_id").notNull().references(() => featuredCollections.id),
  spotId: varchar("spot_id").notNull().references(() => spots.id),
  order: integer("order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// イベントテンプレートタイプ
export const eventTemplateTypes = ["seasonal", "workshop", "collaboration"] as const;
export type EventTemplateType = typeof eventTemplateTypes[number];

// イベント投稿（店舗が有料で投稿）
export const events = pgTable("events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  spotId: varchar("spot_id").notNull().references(() => spots.id),
  ownerId: varchar("owner_id").notNull().references(() => storeOwners.id),
  templateType: text("template_type").default("seasonal"), // seasonal, workshop, collaboration
  title: text("title").notNull(),
  subtitle: text("subtitle"), // サブタイトル
  description: text("description").notNull(),
  imageUrl: text("image_url").notNull(),
  galleryImages: text("gallery_images").array(), // 追加写真（最大3枚）
  eventDate: timestamp("event_date"),
  endDate: timestamp("end_date"),
  // 共通フィールド
  entryFee: text("entry_fee"), // 参加費・料金情報
  ctaText: text("cta_text"), // ボタンテキスト（例：予約する、詳細を見る）
  ctaUrl: text("cta_url"), // ボタンリンク
  // 限定メニュー（seasonal, collaboration用）
  menuItems: text("menu_items"), // JSON形式: [{name, price, description}]
  recommendedWay: text("recommended_way"), // おすすめの飲み方
  specialFeatures: text("special_features"), // こだわりポイント
  // ワークショップ用フィールド
  capacity: integer("capacity"), // 定員
  bookingMethod: text("booking_method"), // 予約方法
  instructorName: text("instructor_name"), // 講師名
  instructorBio: text("instructor_bio"), // 講師紹介
  // コラボ用フィールド
  partnerName: text("partner_name"), // コラボ相手名
  partnerDescription: text("partner_description"), // コラボ相手紹介
  partnerLogoUrl: text("partner_logo_url"), // コラボ相手ロゴ
  // 管理フィールド
  price: integer("price").default(30000), // ¥30,000
  isPaid: boolean("is_paid").default(false),
  isPublished: boolean("is_published").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  displayName: true,
});

export const insertAdminSchema = createInsertSchema(admins).pick({
  email: true,
  password: true,
  displayName: true,
});

export const insertStoreOwnerSchema = createInsertSchema(storeOwners).pick({
  email: true,
  password: true,
  displayName: true,
  phone: true,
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

export const insertSpotViewSchema = createInsertSchema(spotViews).omit({
  id: true,
  createdAt: true,
});

export const insertMenuViewSchema = createInsertSchema(menuViews).omit({
  id: true,
  createdAt: true,
});

export const insertFeaturedCollectionSchema = createInsertSchema(featuredCollections).omit({
  id: true,
  createdAt: true,
});

export const insertFeatureApplicationSchema = createInsertSchema(featureApplications).omit({
  id: true,
  createdAt: true,
});

export const insertFeatureSpotSchema = createInsertSchema(featureSpots).omit({
  id: true,
  createdAt: true,
});

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertAdmin = z.infer<typeof insertAdminSchema>;
export type Admin = typeof admins.$inferSelect;
export type InsertStoreOwner = z.infer<typeof insertStoreOwnerSchema>;
export type StoreOwner = typeof storeOwners.$inferSelect;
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
export type InsertSpotView = z.infer<typeof insertSpotViewSchema>;
export type SpotView = typeof spotViews.$inferSelect;
export type InsertMenuView = z.infer<typeof insertMenuViewSchema>;
export type MenuView = typeof menuViews.$inferSelect;
export type InsertFeaturedCollection = z.infer<typeof insertFeaturedCollectionSchema>;
export type FeaturedCollection = typeof featuredCollections.$inferSelect;
export type InsertFeatureApplication = z.infer<typeof insertFeatureApplicationSchema>;
export type FeatureApplication = typeof featureApplications.$inferSelect;
export type InsertFeatureSpot = z.infer<typeof insertFeatureSpotSchema>;
export type FeatureSpot = typeof featureSpots.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Event = typeof events.$inferSelect;

export const featureApplicationStatusTypes = ["pending", "approved", "rejected", "paid"] as const;
export type FeatureApplicationStatus = typeof featureApplicationStatusTypes[number];

export const aestheticTypes = [
  "korean", "moody", "bright", "minimal", "botanical", 
  "industrial", "vintage", "pastel", "zen"
] as const;
export type AestheticType = typeof aestheticTypes[number];

export const menuCategories = ["drink", "dessert", "food"] as const;
export type MenuCategory = typeof menuCategories[number];

export const subscriptionStatusTypes = ["active", "inactive", "canceled", "past_due"] as const;
export type SubscriptionStatus = typeof subscriptionStatusTypes[number];
