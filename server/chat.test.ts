import { describe, expect, it, beforeEach, vi } from "vitest";
import * as db from "./db";

describe("Chat Operations", () => {
  const testUserId = 1;
  const testSessionId = "test_session_123";

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("createChatSession", () => {
    it("should create a new chat session with selected models", async () => {
      const title = "Test Chat";
      const selectedModels = ["gpt-4", "claude-3"];

      const sessionId = await db.createChatSession(testUserId, title, selectedModels);

      expect(sessionId).toBeDefined();
      expect(typeof sessionId).toBe("string");
      expect(sessionId.startsWith("session_")).toBe(true);
    });

    it("should create session with default title", async () => {
      const selectedModels = ["gpt-4"];

      const sessionId = await db.createChatSession(testUserId, "Default", selectedModels);

      expect(sessionId).toBeDefined();
    });
  });

  describe("createMessage", () => {
    it("should create a user message", async () => {
      const content = "Hello, AI!";

      const messageId = await db.createMessage(testSessionId, testUserId, content);

      expect(messageId).toBeDefined();
      expect(typeof messageId).toBe("string");
      expect(messageId.startsWith("msg_")).toBe(true);
    });

    it("should create message with images", async () => {
      const content = "Check this image";
      const images = [
        {
          url: "https://example.com/image.jpg",
          mimeType: "image/jpeg",
        },
      ];

      const messageId = await db.createMessage(testSessionId, testUserId, content, images);

      expect(messageId).toBeDefined();
    });
  });

  describe("createModelResponse", () => {
    it("should create a model response", async () => {
      const messageId = "msg_123";
      const modelId = "gpt-4";
      const modelName = "GPT-4";
      const content = "This is a response from GPT-4";

      const responseId = await db.createModelResponse(
        testSessionId,
        messageId,
        modelId,
        modelName,
        content
      );

      expect(responseId).toBeDefined();
      expect(typeof responseId).toBe("string");
      expect(responseId.startsWith("resp_")).toBe(true);
    });

    it("should create response with metadata", async () => {
      const messageId = "msg_123";
      const modelId = "claude-3";
      const modelName = "Claude 3";
      const content = "Response from Claude";
      const metadata = {
        generationTime: 1500,
        inputTokens: 50,
        outputTokens: 100,
        totalTokens: 150,
      };

      const responseId = await db.createModelResponse(
        testSessionId,
        messageId,
        modelId,
        modelName,
        content,
        metadata
      );

      expect(responseId).toBeDefined();
    });
  });

  describe("saveResponse", () => {
    it("should save a response to library", async () => {
      const modelResponseId = "resp_123";
      const userMessage = "What is AI?";
      const modelResponse = "AI is artificial intelligence...";
      const modelId = "gpt-4";
      const modelName = "GPT-4";

      const savedId = await db.saveResponse(
        testUserId,
        modelResponseId,
        testSessionId,
        userMessage,
        modelResponse,
        modelId,
        modelName
      );

      expect(savedId).toBeDefined();
      expect(typeof savedId).toBe("string");
      expect(savedId.startsWith("saved_")).toBe(true);
    });
  });

  describe("updateSavedResponse", () => {
    it("should update saved response with tags and notes", async () => {
      const savedId = "saved_123";
      const updates = {
        tags: ["important", "ai"],
        notes: "Great explanation",
        rating: 5,
      };

      await expect(
        db.updateSavedResponse(savedId, updates)
      ).resolves.not.toThrow();
    });

    it("should update only rating", async () => {
      const savedId = "saved_123";
      const updates = {
        rating: 4,
      };

      await expect(
        db.updateSavedResponse(savedId, updates)
      ).resolves.not.toThrow();
    });
  });

  describe("deleteSavedResponse", () => {
    it("should delete a saved response", async () => {
      const savedId = "saved_123";

      await expect(
        db.deleteSavedResponse(savedId)
      ).resolves.not.toThrow();
    });
  });

  describe("updateChatSession", () => {
    it("should update chat session title", async () => {
      const updates = {
        title: "Updated Title",
      };

      await expect(
        db.updateChatSession(testSessionId, updates)
      ).resolves.not.toThrow();
    });

    it("should update selected models", async () => {
      const updates = {
        selectedModels: ["gpt-4", "claude-3", "gemini"],
      };

      await expect(
        db.updateChatSession(testSessionId, updates)
      ).resolves.not.toThrow();
    });
  });
});
