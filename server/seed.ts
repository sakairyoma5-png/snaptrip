import { db } from "./db";
import { spots, menus, admins, storeOwners } from "@shared/schema";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

const spotData = [
  {
    name: "カフェ・ブラン",
    nameEn: "Café Blanc",
    description: "韓国ソウルのカフェをイメージした、白を基調としたミニマルなデザインのカフェ。自然光が差し込む開放的な空間で、フォトジェニックなラテアートと季節のスイーツが人気です。",
    imageUrl: "/images/korean-cafe.png",
    images: ["/images/korean-cafe.png", "/images/botanical-cafe.png"],
    location: "渋谷区神宮前",
    address: "東京都渋谷区神宮前3-21-5",
    latitude: 35.6694,
    longitude: 139.7082,
    hours: "10:00 - 20:00（月曜定休）",
    features: ["Wi-Fi", "電源席", "テラス", "ペット可", "予約可"],
    aesthetics: ["korean", "minimal", "bright"],
    rating: 4.7,
    instagramScore: 92,
    isNew: true,
    isTrending: true,
    isPublished: true,
  },
  {
    name: "ダークルーム",
    nameEn: "Dark Room",
    description: "落ち着いた照明と温かみのあるヴィンテージ家具が特徴のムーディーなカフェ。大人の隠れ家的な雰囲気で、スペシャルティコーヒーとクラフトビールが楽しめます。",
    imageUrl: "/images/moody-cafe.png",
    images: ["/images/moody-cafe.png"],
    location: "目黒区中目黒",
    address: "東京都目黒区中目黒1-12-8",
    latitude: 35.6445,
    longitude: 139.6983,
    hours: "12:00 - 23:00（火曜定休）",
    features: ["Wi-Fi", "電源席", "バー", "深夜営業"],
    aesthetics: ["moody", "vintage"],
    rating: 4.5,
    instagramScore: 88,
    isNew: false,
    isTrending: true,
    isPublished: true,
  },
  {
    name: "グリーンハウス",
    nameEn: "Green House",
    description: "100種類以上の観葉植物に囲まれたボタニカルカフェ。都会の喧騒を忘れる緑のオアシスで、オーガニックメニューとハーブティーが人気。",
    imageUrl: "/images/botanical-cafe.png",
    images: ["/images/botanical-cafe.png"],
    location: "港区表参道",
    address: "東京都港区表参道5-8-2",
    latitude: 35.6654,
    longitude: 139.7121,
    hours: "9:00 - 19:00",
    features: ["Wi-Fi", "テラス", "オーガニック", "ヴィーガン対応"],
    aesthetics: ["botanical", "bright"],
    rating: 4.8,
    instagramScore: 95,
    isNew: false,
    isTrending: true,
    isPublished: true,
  },
  {
    name: "ピンクパレス",
    nameEn: "Pink Palace",
    description: "パステルピンクでまとめられた夢のようなカワイイカフェ。韓国で人気のデザートやドリンクが楽しめ、フォトスポットも充実。",
    imageUrl: "/images/pastel-cafe.png",
    images: ["/images/pastel-cafe.png"],
    location: "渋谷区原宿",
    address: "東京都渋谷区原宿1-5-3",
    latitude: 35.6702,
    longitude: 139.7026,
    hours: "11:00 - 20:00",
    features: ["Wi-Fi", "フォトスポット", "テイクアウト"],
    aesthetics: ["pastel", "korean"],
    rating: 4.6,
    instagramScore: 90,
    isNew: true,
    isTrending: false,
    isPublished: true,
  },
  {
    name: "ファクトリー",
    nameEn: "The Factory",
    description: "元工場をリノベーションしたインダストリアルカフェ。自家焙煎コーヒーと手作りベーカリーが自慢。天井が高く開放感抜群。",
    imageUrl: "/images/industrial-cafe.png",
    images: ["/images/industrial-cafe.png"],
    location: "台東区蔵前",
    address: "東京都台東区蔵前3-15-7",
    latitude: 35.7015,
    longitude: 139.7912,
    hours: "8:00 - 18:00",
    features: ["Wi-Fi", "電源席", "自家焙煎", "ベーカリー"],
    aesthetics: ["industrial", "vintage"],
    rating: 4.4,
    instagramScore: 85,
    isNew: false,
    isTrending: false,
    isPublished: true,
  },
  {
    name: "禅カフェ",
    nameEn: "Zen Café",
    description: "日本の伝統美を現代的にアレンジした和モダンカフェ。抹茶スイーツと日本茶を中心に、心落ち着く空間で和の体験を。",
    imageUrl: "/images/zen-cafe.png",
    images: ["/images/zen-cafe.png"],
    location: "文京区本郷",
    address: "東京都文京区本郷2-8-1",
    latitude: 35.7087,
    longitude: 139.7563,
    hours: "10:00 - 18:00（水曜定休）",
    features: ["Wi-Fi", "座敷", "日本茶", "和菓子"],
    aesthetics: ["zen", "minimal"],
    rating: 4.9,
    instagramScore: 94,
    isNew: false,
    isTrending: true,
    isPublished: true,
  },
];

export async function seedDatabase() {
  console.log("Seeding database...");

  const existingSpots = await db.select().from(spots);
  if (existingSpots.length > 0) {
    console.log("Database already seeded, skipping...");
    return;
  }

  const insertedSpots = await db.insert(spots).values(spotData).returning();
  console.log(`Inserted ${insertedSpots.length} spots`);

  const menuData = [
    { spotId: insertedSpots[0].id, name: "ラテアート スペシャル", description: "バリスタが一杯ずつ丁寧に描くラテアート", imageUrl: "/images/latte-art.png", price: 680, category: "drink", isNew: true, isTrending: true, isPublished: true },
    { spotId: insertedSpots[5].id, name: "抹茶ティラミス", description: "宇治抹茶を使用した和洋折衷デザート", imageUrl: "/images/matcha-tiramisu.png", price: 850, category: "dessert", isNew: false, isTrending: true, isPublished: true },
    { spotId: insertedSpots[3].id, name: "季節のフルーツパフェ", description: "旬のフルーツをたっぷり使った映えパフェ", imageUrl: "/images/strawberry-parfait.png", price: 1200, category: "dessert", isNew: true, isTrending: false, isPublished: true },
    { spotId: insertedSpots[4].id, name: "アボカドクロワッサン", description: "焼きたてクロワッサンにアボカドと半熟卵", imageUrl: "/images/croissant-sandwich.png", price: 980, category: "food", isNew: false, isTrending: false, isPublished: true },
    { spotId: insertedSpots[2].id, name: "コールドブリュー", description: "12時間かけて抽出したすっきりアイスコーヒー", imageUrl: "/images/iced-coffee.png", price: 580, category: "drink", isNew: true, isTrending: false, isPublished: true },
    { spotId: insertedSpots[0].id, name: "フレッシュフルーツタルト", description: "サクサクタルトに新鮮フルーツをたっぷり", imageUrl: "/images/fruit-tart.png", price: 750, category: "dessert", isNew: false, isTrending: true, isPublished: true },
  ];

  const insertedMenus = await db.insert(menus).values(menuData).returning();
  console.log(`Inserted ${insertedMenus.length} menus`);

  console.log("Database seeded successfully!");
}

export async function seedAdmin() {
  const existingAdmin = await db.select().from(admins).where(eq(admins.email, "admin@snaptrip.jp"));
  if (existingAdmin.length > 0) {
    console.log("Admin already exists, skipping...");
    return;
  }

  const hashedPassword = await bcrypt.hash("admin123", 10);
  await db.insert(admins).values({
    email: "admin@snaptrip.jp",
    password: hashedPassword,
    displayName: "管理者",
    role: "admin",
  });
  console.log("Admin user created: admin@snaptrip.jp / admin123");
}

export async function approveExistingOwners() {
  const result = await db
    .update(storeOwners)
    .set({ isApproved: true })
    .where(eq(storeOwners.isApproved, false));
  console.log("Approved existing owners");
}

export async function publishExistingContent() {
  await db.update(spots).set({ isPublished: true }).where(eq(spots.isPublished, false));
  await db.update(menus).set({ isPublished: true }).where(eq(menus.isPublished, false));
  console.log("Published existing spots and menus");
}
