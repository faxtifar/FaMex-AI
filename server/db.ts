import { eq, and, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, chatSessions, messages, modelResponses, savedResponses, aiModels } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Chat Sessions
export async function createChatSession(userId: number, title: string, selectedModels: string[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  await db.insert(chatSessions).values({
    id: sessionId,
    userId,
    title,
    selectedModels,
  });
  return sessionId;
}

export async function getUserChatSessions(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select()
    .from(chatSessions)
    .where(and(eq(chatSessions.userId, userId), eq(chatSessions.isArchived, false)))
    .orderBy(desc(chatSessions.updatedAt));
}

export async function getChatSessionById(sessionId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(chatSessions).where(eq(chatSessions.id, sessionId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function updateChatSession(sessionId: string, updates: { title?: string; selectedModels?: string[] }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(chatSessions).set(updates).where(eq(chatSessions.id, sessionId));
}

// Messages
export async function createMessage(sessionId: string, userId: number, content: string, images?: Array<{ url: string; mimeType: string }>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  await db.insert(messages).values({
    id: messageId,
    sessionId,
    userId,
    content,
    images: images || [],
    role: "user",
  });
  return messageId;
}

export async function getSessionMessages(sessionId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(messages).where(eq(messages.sessionId, sessionId)).orderBy(messages.createdAt);
}

// Model Responses
export async function createModelResponse(
  sessionId: string,
  messageId: string,
  modelId: string,
  modelName: string,
  content: string,
  metadata?: { generationTime?: number; inputTokens?: number; outputTokens?: number; totalTokens?: number }
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const responseId = `resp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const values: any = {
    id: responseId,
    sessionId,
    messageId,
    modelId,
    modelName,
    content,
  };
  if (metadata?.generationTime !== undefined) values.generationTime = metadata.generationTime.toString();
  if (metadata?.inputTokens !== undefined) values.inputTokens = metadata.inputTokens;
  if (metadata?.outputTokens !== undefined) values.outputTokens = metadata.outputTokens;
  if (metadata?.totalTokens !== undefined) values.totalTokens = metadata.totalTokens;
  
  await db.insert(modelResponses).values(values);
  return responseId;
}

export async function getMessageResponses(messageId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(modelResponses).where(eq(modelResponses.messageId, messageId));
}

// Saved Responses
export async function saveResponse(
  userId: number,
  modelResponseId: string,
  sessionId: string,
  userMessage: string,
  modelResponse: string,
  modelId: string,
  modelName: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const savedId = `saved_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  await db.insert(savedResponses).values({
    id: savedId,
    userId,
    modelResponseId,
    sessionId,
    userMessage,
    modelResponse,
    modelId,
    modelName,
  });
  return savedId;
}

export async function getUserSavedResponses(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(savedResponses).where(eq(savedResponses.userId, userId)).orderBy(desc(savedResponses.createdAt));
}

export async function deleteSavedResponse(savedId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(savedResponses).where(eq(savedResponses.id, savedId));
}

export async function updateSavedResponse(savedId: string, updates: { tags?: string[]; notes?: string; rating?: number }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(savedResponses).set(updates).where(eq(savedResponses.id, savedId));
}

// AI Models
export async function getActiveAIModels() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(aiModels).where(eq(aiModels.isActive, true)).orderBy(aiModels.displayOrder);
}

export async function createAIModel(
  name: string,
  provider: string,
  modelId: string,
  description?: string,
  displayOrder?: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const id = `model_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  await db.insert(aiModels).values({
    id,
    name,
    provider,
    modelId,
    description,
    displayOrder: displayOrder || 0,
  });
  return id;
}
