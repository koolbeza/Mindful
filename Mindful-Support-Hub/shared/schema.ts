import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";
// Import auth models
export * from "./models/auth";
import { users } from "./models/auth";

// === TABLE DEFINITIONS ===

// Mood Tracker
export const moodEntries = pgTable("mood_entries", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  score: integer("score").notNull(), // 1-5 or 1-10
  mood: text("mood").notNull(), // "happy", "anxious", etc.
  note: text("note"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Habits
export const habits = pgTable("habits", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  frequency: text("frequency").notNull(), // "daily", "weekly"
  timeOfDay: text("time_of_day"), // "morning", "afternoon", "night"
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Habit Logs (Completion)
export const habitLogs = pgTable("habit_logs", {
  id: serial("id").primaryKey(),
  habitId: integer("habit_id").notNull().references(() => habits.id),
  completedAt: timestamp("completed_at").defaultNow().notNull(),
});

// Weekly Planner / Tasks
export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  completed: boolean("completed").default(false).notNull(),
  priority: text("priority").default("medium").notNull(), // "low", "medium", "high"
  dueDate: timestamp("due_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// CBT Thought Journal
export const journalEntries = pgTable("journal_entries", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  situation: text("situation").notNull(),
  automaticThought: text("automatic_thought").notNull(),
  emotion: text("emotion").notNull(), // e.g., "Anxious 80%"
  evidenceFor: text("evidence_for").notNull(),
  evidenceAgainst: text("evidence_against").notNull(),
  balancedThought: text("balanced_thought").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// === RELATIONS ===
export const moodEntriesRelations = relations(moodEntries, ({ one }) => ({
  user: one(users, {
    fields: [moodEntries.userId],
    references: [users.id],
  }),
}));

export const habitsRelations = relations(habits, ({ one, many }) => ({
  user: one(users, {
    fields: [habits.userId],
    references: [users.id],
  }),
  logs: many(habitLogs),
}));

export const habitLogsRelations = relations(habitLogs, ({ one }) => ({
  habit: one(habits, {
    fields: [habitLogs.habitId],
    references: [habits.id],
  }),
}));

export const tasksRelations = relations(tasks, ({ one }) => ({
  user: one(users, {
    fields: [tasks.userId],
    references: [users.id],
  }),
}));

export const journalEntriesRelations = relations(journalEntries, ({ one }) => ({
  user: one(users, {
    fields: [journalEntries.userId],
    references: [users.id],
  }),
}));

// === BASE SCHEMAS ===
export const insertMoodEntrySchema = createInsertSchema(moodEntries).omit({ id: true, createdAt: true, userId: true });
export const insertHabitSchema = createInsertSchema(habits).omit({ id: true, createdAt: true, userId: true });
export const insertHabitLogSchema = createInsertSchema(habitLogs).omit({ id: true, completedAt: true }); // completedAt can be defaulted
export const insertTaskSchema = createInsertSchema(tasks).omit({ id: true, createdAt: true, userId: true });
export const insertJournalEntrySchema = createInsertSchema(journalEntries).omit({ id: true, createdAt: true, userId: true });

// === EXPLICIT API CONTRACT TYPES ===

export type MoodEntry = typeof moodEntries.$inferSelect;
export type InsertMoodEntry = z.infer<typeof insertMoodEntrySchema>;

export type Habit = typeof habits.$inferSelect;
export type InsertHabit = z.infer<typeof insertHabitSchema>;

export type HabitLog = typeof habitLogs.$inferSelect;
export type InsertHabitLog = z.infer<typeof insertHabitLogSchema>;

export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;

export type JournalEntry = typeof journalEntries.$inferSelect;
export type InsertJournalEntry = z.infer<typeof insertJournalEntrySchema>;

// Request types
export type CreateMoodEntryRequest = InsertMoodEntry;
export type CreateHabitRequest = InsertHabit;
export type CreateHabitLogRequest = { habitId: number; completedAt?: string }; // Optional custom date
export type CreateTaskRequest = InsertTask;
export type UpdateTaskRequest = Partial<InsertTask>;
export type CreateJournalEntryRequest = InsertJournalEntry;

// Response types (can be augmented if needed, e.g. with relations)
export type MoodEntryResponse = MoodEntry;
export type HabitResponse = Habit & { logs?: HabitLog[] }; // Often want logs with habits
export type TaskResponse = Task;
export type JournalEntryResponse = JournalEntry;
