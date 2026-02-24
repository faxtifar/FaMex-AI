import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, json, boolean, decimal } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Chat sessions - stores individual chat conversations
 */
export const chatSessions = mysqlTable("chatSessions", {
  id: varchar("id", { length: 64 }).primaryKey(),
  userId: int("userId").notNull(),
  title: text("title"),
  description: text("description"),
  selectedModels: json("selectedModels").$type<string[]>().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  isArchived: boolean("isArchived").default(false).notNull(),
});

export type ChatSession = typeof chatSessions.$inferSelect;
export type InsertChatSession = typeof chatSessions.$inferInsert;

/**
 * Messages in a chat session
 */
export const messages = mysqlTable("messages", {
  id: varchar("id", { length: 64 }).primaryKey(),
  sessionId: varchar("sessionId", { length: 64 }).notNull(),
  userId: int("userId").notNull(),
  content: text("content").notNull(),
  images: json("images").$type<Array<{ url: string; mimeType: string }>>(),
  role: mysqlEnum("role", ["user", "assistant"]).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

/**
 * AI Model responses - stores responses from different models for the same user message
 */
export const modelResponses = mysqlTable("modelResponses", {
  id: varchar("id", { length: 64 }).primaryKey(),
  sessionId: varchar("sessionId", { length: 64 }).notNull(),
  messageId: varchar("messageId", { length: 64 }).notNull(),
  modelId: varchar("modelId", { length: 64 }).notNull(),
  modelName: varchar("modelName", { length: 255 }).notNull(),
  content: text("content").notNull(),
  generationTime: decimal("generationTime", { precision: 10, scale: 2 }),
  inputTokens: int("inputTokens"),
  outputTokens: int("outputTokens"),
  totalTokens: int("totalTokens"),
  isSaved: boolean("isSaved").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ModelResponse = typeof modelResponses.$inferSelect;
export type InsertModelResponse = typeof modelResponses.$inferInsert;

/**
 * Saved responses library - user's personal collection of best answers
 */
export const savedResponses = mysqlTable("savedResponses", {
  id: varchar("id", { length: 64 }).primaryKey(),
  userId: int("userId").notNull(),
  modelResponseId: varchar("modelResponseId", { length: 64 }).notNull(),
  sessionId: varchar("sessionId", { length: 64 }).notNull(),
  userMessage: text("userMessage").notNull(),
  modelResponse: text("modelResponse").notNull(),
  modelId: varchar("modelId", { length: 64 }).notNull(),
  modelName: varchar("modelName", { length: 255 }).notNull(),
  tags: json("tags").$type<string[]>(),
  notes: text("notes"),
  rating: int("rating"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SavedResponse = typeof savedResponses.$inferSelect;
export type InsertSavedResponse = typeof savedResponses.$inferInsert;

/**
 * Available AI models configuration
 */
export const aiModels = mysqlTable("aiModels", {
  id: varchar("id", { length: 64 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  provider: varchar("provider", { length: 64 }).notNull(),
  modelId: varchar("modelId", { length: 255 }).notNull(),
  description: text("description"),
  isActive: boolean("isActive").default(true).notNull(),
  displayOrder: int("displayOrder").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AIModel = typeof aiModels.$inferSelect;
export type InsertAIModel = typeof aiModels.$inferInsert;
