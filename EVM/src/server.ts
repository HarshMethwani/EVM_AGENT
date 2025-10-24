import "dotenv/config";
import express from "express";
import cors from "cors";
import OpenAI from "openai";
import { createAssistant } from "./openai/createAssistant.js";
import { createThread } from "./openai/createThread.js";
import { ChatService } from "./services/chatService.js";

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Global OpenAI client
const client = new OpenAI();

// Store chat sessions in memory (in production, use Redis or database)
const chatSessions = new Map<string, ChatService>();

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

// Create a new chat session
app.post("/chat/session", async (req, res) => {
  try {
    const assistant = await createAssistant(client);
    const thread = await createThread(client);
    const chatService = new ChatService(client, assistant, thread);

    const sessionId = thread.id; // Use thread ID as session ID
    chatSessions.set(sessionId, chatService);

    res.json({
      success: true,
      sessionId,
      assistantId: assistant.id,
      threadId: thread.id,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Failed to create chat session",
    });
  }
});

// Send a message to an existing chat session
app.post("/chat/:sessionId/message", async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        error: "Message is required",
      });
    }

    const chatService = chatSessions.get(sessionId);
    if (!chatService) {
      return res.status(404).json({
        success: false,
        error: "Chat session not found",
      });
    }

    const response = await chatService.processMessage(message);
    res.json(response);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Internal server error",
    });
  }
});

// Get session info
app.get("/chat/:sessionId", (req, res) => {
  const { sessionId } = req.params;
  const chatService = chatSessions.get(sessionId);

  if (!chatService) {
    return res.status(404).json({
      success: false,
      error: "Chat session not found",
    });
  }

  res.json({
    success: true,
    sessionId,
    assistantId: chatService.getAssistantId(),
    threadId: chatService.getThreadId(),
  });
});

// Delete a chat session
app.delete("/chat/:sessionId", (req, res) => {
  const { sessionId } = req.params;
  const deleted = chatSessions.delete(sessionId);

  if (deleted) {
    res.json({
      success: true,
      message: "Session deleted successfully",
    });
  } else {
    res.status(404).json({
      success: false,
      error: "Chat session not found",
    });
  }
});

// List all active sessions
app.get("/chat/sessions", (req, res) => {
  const sessions = Array.from(chatSessions.keys()).map(sessionId => {
    const chatService = chatSessions.get(sessionId)!;
    return {
      sessionId,
      assistantId: chatService.getAssistantId(),
      threadId: chatService.getThreadId(),
    };
  });

  res.json({
    success: true,
    sessions,
    count: sessions.length,
  });
});

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    success: false,
    error: "Internal server error",
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Endpoint not found",
  });
});

// Start server
app.listen(port, () => {
  console.log(`🚀 EVM Agent REST API server running on port ${port}`);
  console.log(`📖 API Documentation:`);
  console.log(`   GET  /health                     - Health check`);
  console.log(`   POST /chat/session               - Create new chat session`);
  console.log(`   POST /chat/:sessionId/message    - Send message to session`);
  console.log(`   GET  /chat/:sessionId            - Get session info`);
  console.log(`   DELETE /chat/:sessionId          - Delete session`);
  console.log(`   GET  /chat/sessions              - List all sessions`);
});

export default app;