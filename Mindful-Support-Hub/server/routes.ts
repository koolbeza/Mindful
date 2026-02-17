import type { Express } from "express";
import type { Server } from "http";
import { createServer } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // === MOODS ===
  app.get(api.moods.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const moods = await storage.getMoodEntries(userId);
    res.json(moods);
  });

  app.post(api.moods.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.moods.create.input.parse({ ...req.body, userId }); // Inject userId
      const mood = await storage.createMoodEntry(input);
      res.status(201).json(mood);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  app.get(api.moods.getStats.path, isAuthenticated, async (req: any, res) => {
      const userId = req.user.claims.sub;
      const stats = await storage.getMoodStats(userId);
      res.json(stats);
  });

  // === HABITS ===
  app.get(api.habits.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const habits = await storage.getHabits(userId);
    res.json(habits);
  });

  app.post(api.habits.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.habits.create.input.parse({ ...req.body, userId });
      const habit = await storage.createHabit(input);
      res.status(201).json(habit);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.habits.log.path, isAuthenticated, async (req, res) => {
    try {
      const habitId = Number(req.params.id);
      // Optional completedAt from body, or default to now
      const completedAt = req.body.completedAt ? new Date(req.body.completedAt) : new Date();
      
      const log = await storage.logHabitCompletion({ habitId, completedAt });
      res.status(201).json(log);
    } catch (err) {
       res.status(500).json({ message: "Failed to log habit" });
    }
  });

  app.delete(api.habits.delete.path, isAuthenticated, async (req, res) => {
      try {
          const id = Number(req.params.id);
          await storage.deleteHabit(id);
          res.status(204).end();
      } catch (err) {
          res.status(500).json({ message: "Failed to delete habit" });
      }
  });


  // === TASKS ===
  app.get(api.tasks.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const tasks = await storage.getTasks(userId);
    res.json(tasks);
  });

  app.post(api.tasks.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.tasks.create.input.parse({ ...req.body, userId });
      const task = await storage.createTask(input);
      res.status(201).json(task);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch(api.tasks.update.path, isAuthenticated, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const input = api.tasks.update.input.parse(req.body);
      const updated = await storage.updateTask(id, input);
      if (!updated) return res.status(404).json({ message: "Task not found" });
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete(api.tasks.delete.path, isAuthenticated, async (req, res) => {
    try {
      const id = Number(req.params.id);
      await storage.deleteTask(id);
      res.status(204).end();
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // === JOURNAL ===
  app.get(api.journal.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const entries = await storage.getJournalEntries(userId);
    res.json(entries);
  });

  app.post(api.journal.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.journal.create.input.parse({ ...req.body, userId });
      const entry = await storage.createJournalEntry(input);
      res.status(201).json(entry);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.journal.get.path, isAuthenticated, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const entry = await storage.getJournalEntry(id);
      if (!entry) return res.status(404).json({ message: "Entry not found" });
      res.json(entry);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Seed data endpoint
  app.post("/api/seed", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Check if user already has data
      const existingMoods = await storage.getMoodEntries(userId);
      if (existingMoods.length > 0) {
        return res.status(200).json({ message: "User already has data" });
      }
      
      // Create seed data
      // 1. Moods
      const today = new Date();
      for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const score = Math.floor(Math.random() * 3) + 3; // 3-5
        const mood = score === 5 ? "happy" : score === 4 ? "calm" : "tired";
        await storage.createMoodEntry({
          userId,
          score,
          mood,
          note: i === 0 ? "Feeling great today!" : undefined,
        });
        // Hack to update createdAt for demo purposes (if storage allowed it, but insertMoodEntrySchema omits createdAt. 
        // We'll just have 7 entries created "now" but that's okay for a demo, or we could update the schema to allow optional createdAt for seeding.)
      }
      
      // 2. Habits
      await storage.createHabit({ userId, title: "Morning Meditation", frequency: "daily", timeOfDay: "morning" });
      await storage.createHabit({ userId, title: "Drink 2L Water", frequency: "daily", timeOfDay: "afternoon" });
      await storage.createHabit({ userId, title: "Read 10 Pages", frequency: "daily", timeOfDay: "night" });
      
      // 3. Tasks
      await storage.createTask({ userId, title: "Complete project proposal", priority: "high", completed: false });
      await storage.createTask({ userId, title: "Grocery shopping", priority: "medium", completed: false });
      await storage.createTask({ userId, title: "Call mom", priority: "low", completed: true });
      
      res.status(201).json({ message: "Seeded successfully" });
    } catch (err) {
      console.error("Seed error:", err);
      res.status(500).json({ message: "Failed to seed data" });
    }
  });

  return httpServer;
}
