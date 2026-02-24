import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import {
  createChatSession,
  getUserChatSessions,
  getChatSessionById,
  updateChatSession,
  createMessage,
  getSessionMessages,
  createModelResponse,
  getMessageResponses,
  saveResponse,
  getUserSavedResponses,
  deleteSavedResponse,
  updateSavedResponse,
  getActiveAIModels,
} from "./db";
import { invokeLLM } from "./_core/llm";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Chat Sessions
  chat: router({
    createSession: protectedProcedure
      .input(z.object({
        title: z.string().optional().default("New Chat"),
        selectedModels: z.array(z.string()),
      }))
      .mutation(async ({ input, ctx }) => {
        const sessionId = await createChatSession(ctx.user.id, input.title, input.selectedModels);
        return { sessionId };
      }),

    getSessions: protectedProcedure.query(async ({ ctx }) => {
      return getUserChatSessions(ctx.user.id);
    }),

    getSession: protectedProcedure
      .input(z.object({ sessionId: z.string() }))
      .query(async ({ input }) => {
        return getChatSessionById(input.sessionId);
      }),

    updateSession: protectedProcedure
      .input(z.object({
        sessionId: z.string(),
        title: z.string().optional(),
        selectedModels: z.array(z.string()).optional(),
      }))
      .mutation(async ({ input }) => {
        const updates: any = {};
        if (input.title) updates.title = input.title;
        if (input.selectedModels) updates.selectedModels = input.selectedModels;
        await updateChatSession(input.sessionId, updates);
        return { success: true };
      }),

    // Messages
    sendMessage: protectedProcedure
      .input(z.object({
        sessionId: z.string(),
        content: z.string(),
        images: z.array(z.object({
          url: z.string(),
          mimeType: z.string(),
        })).optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const messageId = await createMessage(
          input.sessionId,
          ctx.user.id,
          input.content,
          input.images
        );
        return { messageId };
      }),

    getMessages: protectedProcedure
      .input(z.object({ sessionId: z.string() }))
      .query(async ({ input }) => {
        return getSessionMessages(input.sessionId);
      }),

    // Model Responses
    queryModels: protectedProcedure
      .input(z.object({
        sessionId: z.string(),
        messageId: z.string(),
        userMessage: z.string(),
        modelIds: z.array(z.string()),
        images: z.array(z.object({
          url: z.string(),
          mimeType: z.string(),
        })).optional(),
      }))
      .mutation(async ({ input }) => {
        const responses: any[] = [];

        for (const modelId of input.modelIds) {
          try {
            const startTime = Date.now();
            
            let messageContent: string | any[] = input.userMessage;

            if (input.images && input.images.length > 0) {
              messageContent = [
                { type: "text", text: input.userMessage }
              ];
              for (const image of input.images) {
                (messageContent as any[]).push({
                  type: "image_url",
                  image_url: {
                    url: image.url,
                    detail: "auto",
                  }
                });
              }
            }

            const llmResponse = await invokeLLM({
              messages: [
                {
                  role: "user",
                  content: messageContent as any,
                }
              ],
            });

            const generationTime = Date.now() - startTime;
            const content = (typeof llmResponse.choices?.[0]?.message?.content === 'string' ? llmResponse.choices?.[0]?.message?.content : JSON.stringify(llmResponse.choices?.[0]?.message?.content)) || "";
            
            const responseId = await createModelResponse(
              input.sessionId,
              input.messageId,
              modelId,
              modelId,
              content,
              {
                generationTime,
                inputTokens: llmResponse.usage?.prompt_tokens,
                outputTokens: llmResponse.usage?.completion_tokens,
                totalTokens: llmResponse.usage?.total_tokens,
              }
            );

            responses.push({
              responseId,
              modelId,
              content,
              generationTime,
              inputTokens: llmResponse.usage?.prompt_tokens,
              outputTokens: llmResponse.usage?.completion_tokens,
              totalTokens: llmResponse.usage?.total_tokens,
            });
          } catch (error) {
            console.error(`Error querying model ${modelId}:`, error);
            responses.push({
              modelId,
              error: "Failed to get response from model",
            });
          }
        }

        return responses;
      }),

    getResponses: protectedProcedure
      .input(z.object({ messageId: z.string() }))
      .query(async ({ input }) => {
        return getMessageResponses(input.messageId);
      }),
  }),

  // Saved Responses Library
  library: router({
    saveResponse: protectedProcedure
      .input(z.object({
        modelResponseId: z.string(),
        sessionId: z.string(),
        userMessage: z.string(),
        modelResponse: z.string(),
        modelId: z.string(),
        modelName: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        const savedId = await saveResponse(
          ctx.user.id,
          input.modelResponseId,
          input.sessionId,
          input.userMessage,
          input.modelResponse,
          input.modelId,
          input.modelName
        );
        return { savedId };
      }),

    getSavedResponses: protectedProcedure.query(async ({ ctx }) => {
      return getUserSavedResponses(ctx.user.id);
    }),

    deleteSavedResponse: protectedProcedure
      .input(z.object({ savedId: z.string() }))
      .mutation(async ({ input }) => {
        await deleteSavedResponse(input.savedId);
        return { success: true };
      }),

    updateSavedResponse: protectedProcedure
      .input(z.object({
        savedId: z.string(),
        tags: z.array(z.string()).optional(),
        notes: z.string().optional(),
        rating: z.number().min(1).max(5).optional(),
      }))
      .mutation(async ({ input }) => {
        await updateSavedResponse(input.savedId, {
          tags: input.tags,
          notes: input.notes,
          rating: input.rating,
        });
        return { success: true };
      }),
  }),

  // AI Models
  models: router({
    getAvailable: publicProcedure.query(async () => {
      return getActiveAIModels();
    }),
  }),
});

export type AppRouter = typeof appRouter;
