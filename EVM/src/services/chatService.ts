import OpenAI from "openai";
import type { Thread } from "openai/resources/beta/threads/threads";
import type { Assistant } from "openai/resources/beta/assistants";
import { createRun } from "../openai/createRun.js";
import { performRun } from "../openai/performRuns.js";

export interface ChatResponse {
  success: boolean;
  message?: string;
  error?: string;
}

export class ChatService {
  private client: OpenAI;
  private assistant: Assistant;
  private thread: Thread;

  constructor(client: OpenAI, assistant: Assistant, thread: Thread) {
    this.client = client;
    this.assistant = assistant;
    this.thread = thread;
  }

  async processMessage(userMessage: string): Promise<ChatResponse> {
    try {
      // Add the user's message to the thread
      await this.client.beta.threads.messages.create(this.thread.id, {
        role: "user",
        content: userMessage,
      });

      // Create and perform the run
      const run = await createRun(this.client, this.thread, this.assistant.id);
      const result = await performRun(run, this.client, this.thread);

      if (result?.type === "text") {
        return {
          success: true,
          message: result.text.value,
        };
      } else {
        return {
          success: false,
          error: "No valid response received from assistant",
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  }

  getThreadId(): string {
    return this.thread.id;
  }

  getAssistantId(): string {
    return this.assistant.id;
  }
}