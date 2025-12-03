import { apiRequest } from "./queryClient";
import type { Spot, Menu } from "@shared/schema";

export interface SpotWithImage extends Omit<Spot, 'imageUrl' | 'images'> {
  image: string;
}

export interface MenuWithCafe extends Menu {
  cafeName: string;
}

export interface PhotoAnalysisResult {
  analysis: {
    aesthetics: string[];
    mood: string;
    style: string;
    colorPalette: string[];
    description: string;
  };
  recommendations: {
    name: string;
    location: string;
    reason: string;
  }[];
}

export interface ChatResponse {
  response: string;
  recommendations: {
    name: string;
    location: string;
    aesthetics: string[];
  }[];
}

export const api = {
  spots: {
    getAll: async (): Promise<Spot[]> => {
      const res = await fetch("/api/spots");
      if (!res.ok) throw new Error("Failed to fetch spots");
      return res.json();
    },
    
    getById: async (id: string): Promise<Spot> => {
      const res = await fetch(`/api/spots/${id}`);
      if (!res.ok) throw new Error("Failed to fetch spot");
      return res.json();
    },
    
    getTrending: async (): Promise<Spot[]> => {
      const res = await fetch("/api/spots?trending=true");
      if (!res.ok) throw new Error("Failed to fetch trending spots");
      return res.json();
    },
    
    getNew: async (): Promise<Spot[]> => {
      const res = await fetch("/api/spots?new=true");
      if (!res.ok) throw new Error("Failed to fetch new spots");
      return res.json();
    },
    
    search: async (query: string): Promise<Spot[]> => {
      const res = await fetch(`/api/spots?search=${encodeURIComponent(query)}`);
      if (!res.ok) throw new Error("Failed to search spots");
      return res.json();
    },
    
    getByAesthetics: async (aesthetics: string[]): Promise<Spot[]> => {
      const res = await fetch(`/api/spots?aesthetics=${aesthetics.join(",")}`);
      if (!res.ok) throw new Error("Failed to fetch spots by aesthetics");
      return res.json();
    },
  },
  
  menus: {
    getAll: async (): Promise<Menu[]> => {
      const res = await fetch("/api/menus");
      if (!res.ok) throw new Error("Failed to fetch menus");
      return res.json();
    },
    
    getTrending: async (): Promise<MenuWithCafe[]> => {
      const res = await fetch("/api/ranking/menus");
      if (!res.ok) throw new Error("Failed to fetch trending menus");
      return res.json();
    },
    
    getNew: async (): Promise<Menu[]> => {
      const res = await fetch("/api/menus?new=true");
      if (!res.ok) throw new Error("Failed to fetch new menus");
      return res.json();
    },
    
    search: async (query: string): Promise<Menu[]> => {
      const res = await fetch(`/api/menus?search=${encodeURIComponent(query)}`);
      if (!res.ok) throw new Error("Failed to search menus");
      return res.json();
    },
    
    getBySpot: async (spotId: string): Promise<Menu[]> => {
      const res = await fetch(`/api/menus?spotId=${spotId}`);
      if (!res.ok) throw new Error("Failed to fetch menus");
      return res.json();
    },
  },
  
  ranking: {
    getSpots: async (): Promise<Spot[]> => {
      const res = await fetch("/api/ranking/spots");
      if (!res.ok) throw new Error("Failed to fetch spot ranking");
      return res.json();
    },
    
    getMenus: async (): Promise<MenuWithCafe[]> => {
      const res = await fetch("/api/ranking/menus");
      if (!res.ok) throw new Error("Failed to fetch menu ranking");
      return res.json();
    },
  },
  
  ai: {
    analyzePhoto: async (imageBase64: string): Promise<PhotoAnalysisResult> => {
      const res = await apiRequest("POST", "/api/analyze-photo", { image: imageBase64 });
      return res.json();
    },
    
    chat: async (message: string, sessionId: string, history: { role: string; content: string }[]): Promise<ChatResponse> => {
      const res = await apiRequest("POST", "/api/chat", { message, sessionId, history });
      return res.json();
    },
    
    getChatHistory: async (sessionId: string) => {
      const res = await fetch(`/api/chat/${sessionId}`);
      if (!res.ok) throw new Error("Failed to fetch chat history");
      return res.json();
    },
  },
  
  user: {
    getSaved: async (userId: string): Promise<Spot[]> => {
      const res = await fetch(`/api/users/${userId}/saved`);
      if (!res.ok) throw new Error("Failed to fetch saved spots");
      return res.json();
    },
    
    saveSpot: async (userId: string, spotId: string) => {
      return apiRequest("POST", `/api/users/${userId}/saved`, { spotId });
    },
    
    unsaveSpot: async (userId: string, spotId: string) => {
      return apiRequest("DELETE", `/api/users/${userId}/saved/${spotId}`);
    },
    
    getVisited: async (userId: string): Promise<Spot[]> => {
      const res = await fetch(`/api/users/${userId}/visited`);
      if (!res.ok) throw new Error("Failed to fetch visited spots");
      return res.json();
    },
    
    markVisited: async (userId: string, spotId: string) => {
      return apiRequest("POST", `/api/users/${userId}/visited`, { spotId });
    },
  },
};

export function getSpotImage(spot: Spot): string {
  if (spot.imageUrl?.startsWith("/images/")) {
    const imageMap: Record<string, string> = {
      "/images/korean-cafe.png": "/generated_images/korean_minimalist_café_interior.png",
      "/images/moody-cafe.png": "/generated_images/moody_dark_café_interior.png",
      "/images/botanical-cafe.png": "/generated_images/botanical_bright_café_interior.png",
      "/images/pastel-cafe.png": "/generated_images/pastel_pink_trendy_café.png",
      "/images/industrial-cafe.png": "/generated_images/industrial_coffee_roastery.png",
      "/images/zen-cafe.png": "/generated_images/japanese_zen_style_café.png",
    };
    return imageMap[spot.imageUrl] || spot.imageUrl;
  }
  return spot.imageUrl;
}

export function getMenuImage(imageUrl: string): string {
  const imageMap: Record<string, string> = {
    "/images/latte-art.png": "/generated_images/latte_art_coffee_drink.png",
    "/images/matcha-tiramisu.png": "/generated_images/matcha_tiramisu_dessert.png",
    "/images/strawberry-parfait.png": "/generated_images/strawberry_parfait_dessert.png",
    "/images/croissant-sandwich.png": "/generated_images/croissant_avocado_sandwich.png",
    "/images/iced-coffee.png": "/generated_images/iced_coffee_cold_brew.png",
    "/images/fruit-tart.png": "/generated_images/fresh_fruit_tart_dessert.png",
  };
  return imageMap[imageUrl] || imageUrl;
}
