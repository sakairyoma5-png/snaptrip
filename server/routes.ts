import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { analyzePhoto, getChatResponse, getRecommendations } from "./ai";
import { insertSpotSchema, insertMenuSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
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
      const { spotId, trending } = req.query;
      
      let menus;
      if (spotId && typeof spotId === "string") {
        menus = await storage.getMenusBySpot(spotId);
      } else if (trending === "true") {
        menus = await storage.getTrendingMenus(10);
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
      const spots = await storage.getTrendingSpots(10);
      res.json(spots);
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
      
      const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
      const analysis = await analyzePhoto(base64Data);
      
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
      
      const aestheticKeywords = ["韓国", "ムーディ", "明るい", "植物", "和風", "ミニマル", "パステル", "ヴィンテージ", "インダストリアル"];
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
  
  app.delete("/api/users/:userId/saved/:spotId", async (req, res) => {
    try {
      await storage.unsaveSpot(req.params.userId, req.params.spotId);
      res.status(204).send();
    } catch (error) {
      console.error("Error unsaving spot:", error);
      res.status(500).json({ error: "Failed to unsave spot" });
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

  return httpServer;
}
