import type { Express } from "express";
import { createServer, type Server } from "http";
import { fetchDashboardData } from "./googleSheets";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/dashboard", async (_req, res) => {
    try {
      const data = await fetchDashboardData();
      res.json(data);
    } catch (error: any) {
      console.error("Error fetching dashboard data:", error);
      res.status(500).json({ error: error.message || "Failed to fetch data" });
    }
  });

  return httpServer;
}
