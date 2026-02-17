import { db } from "./db";
import {
  moodEntries,
  habits,
  habitLogs,
  tasks,
  journalEntries,
  type MoodEntry,
  type InsertMoodEntry,
  type Habit,
  type InsertHabit,
  type HabitLog,
  type InsertHabitLog,
  type Task,
  type InsertTask,
  type JournalEntry,
  type InsertJournalEntry,
} from "@shared/schema";
import { eq, desc, and, sql } from "drizzle-orm";

export interface IStorage {
  // Moods
  getMoodEntries(userId: string): Promise<MoodEntry[]>;
  createMoodEntry(entry: InsertMoodEntry): Promise<MoodEntry>;
  getMoodStats(userId: string): Promise<{ date: string; avgScore: number; count: number }[]>;

  // Habits
  getHabits(userId: string): Promise<(Habit & { logs: HabitLog[] })[]>;
  createHabit(habit: InsertHabit): Promise<Habit>;
  logHabitCompletion(log: InsertHabitLog): Promise<HabitLog>;
  deleteHabit(id: number): Promise<void>;

  // Tasks
  getTasks(userId: string): Promise<Task[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: number, updates: Partial<InsertTask>): Promise<Task | undefined>;
  deleteTask(id: number): Promise<void>;

  // Journal
  getJournalEntries(userId: string): Promise<JournalEntry[]>;
  getJournalEntry(id: number): Promise<JournalEntry | undefined>;
  createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry>;
}

export class DatabaseStorage implements IStorage {
  // Moods
  async getMoodEntries(userId: string): Promise<MoodEntry[]> {
    return await db
      .select()
      .from(moodEntries)
      .where(eq(moodEntries.userId, userId))
      .orderBy(desc(moodEntries.createdAt));
  }

  async createMoodEntry(entry: InsertMoodEntry): Promise<MoodEntry> {
    const [newEntry] = await db.insert(moodEntries).values(entry).returning();
    return newEntry;
  }
  
  async getMoodStats(userId: string): Promise<{ date: string; avgScore: number; count: number }[]> {
      // Aggregate mood scores by date
      const result = await db.execute(sql`
        SELECT 
          DATE(created_at) as date, 
          AVG(score) as "avgScore", 
          COUNT(*) as count
        FROM mood_entries
        WHERE user_id = ${userId}
        GROUP BY DATE(created_at)
        ORDER BY date ASC
      `);
      
      return result.rows.map(row => ({
          date: new Date(row.date).toISOString().split('T')[0],
          avgScore: Number(row.avgScore),
          count: Number(row.count)
      }));
  }

  // Habits
  async getHabits(userId: string): Promise<(Habit & { logs: HabitLog[] })[]> {
    const userHabits = await db
      .select()
      .from(habits)
      .where(eq(habits.userId, userId));

    const habitsWithLogs = await Promise.all(
      userHabits.map(async (habit) => {
        const logs = await db
          .select()
          .from(habitLogs)
          .where(eq(habitLogs.habitId, habit.id))
          .orderBy(desc(habitLogs.completedAt)); // Most recent first
        return { ...habit, logs };
      })
    );

    return habitsWithLogs;
  }

  async createHabit(habit: InsertHabit): Promise<Habit> {
    const [newHabit] = await db.insert(habits).values(habit).returning();
    return newHabit;
  }

  async logHabitCompletion(log: InsertHabitLog): Promise<HabitLog> {
    const [newLog] = await db.insert(habitLogs).values(log).returning();
    return newLog;
  }

  async deleteHabit(id: number): Promise<void> {
      // First delete logs
      await db.delete(habitLogs).where(eq(habitLogs.habitId, id));
      // Then delete habit
      await db.delete(habits).where(eq(habits.id, id));
  }

  // Tasks
  async getTasks(userId: string): Promise<Task[]> {
    return await db
      .select()
      .from(tasks)
      .where(eq(tasks.userId, userId))
      .orderBy(desc(tasks.createdAt));
  }

  async createTask(task: InsertTask): Promise<Task> {
    const [newTask] = await db.insert(tasks).values(task).returning();
    return newTask;
  }

  async updateTask(id: number, updates: Partial<InsertTask>): Promise<Task | undefined> {
    const [updatedTask] = await db
      .update(tasks)
      .set(updates)
      .where(eq(tasks.id, id))
      .returning();
    return updatedTask;
  }

  async deleteTask(id: number): Promise<void> {
    await db.delete(tasks).where(eq(tasks.id, id));
  }

  // Journal
  async getJournalEntries(userId: string): Promise<JournalEntry[]> {
    return await db
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.userId, userId))
      .orderBy(desc(journalEntries.createdAt));
  }

  async getJournalEntry(id: number): Promise<JournalEntry | undefined> {
    const [entry] = await db
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.id, id));
    return entry;
  }

  async createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry> {
    const [newEntry] = await db.insert(journalEntries).values(entry).returning();
    return newEntry;
  }
}

export const storage = new DatabaseStorage();
