import { GROQ_CHAT_COMPLETIONS_URL } from "./config.js";

export type GroqErrorCode =
  | "MISSING_API_KEY"
  | "UNAUTHORIZED"
  | "MODEL_NOT_FOUND"
  | "RATE_LIMITED"
  | "NETWORK_ERROR"
  | "BAD_RESPONSE";

export class GroqApiError extends Error {
  code: GroqErrorCode;
  statusCode: number;

  constructor(code: GroqErrorCode, message: string, statusCode = 500) {
    super(message);
    this.name = "GroqApiError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

export interface GroqMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  tool_calls?: GroqToolCall[];
  tool_call_id?: string;
  name?: string;
}

export interface GroqToolCall {
  id: string;
  type: "function";
  function: {
    name: string;
    arguments: string;
  };
}

export interface GroqToolDefinition {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

export interface GroqChatOptions {
  model: string;
  messages: GroqMessage[];
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
  maxRetries?: number;
  responseFormatJson?: boolean;
  tools?: GroqToolDefinition[];
  toolChoice?: "auto" | "none";
}

export interface GroqChatResponse {
  id?: string;
  model?: string;
  choices: Array<{
    index: number;
    finish_reason: string | null;
    message: {
      role: string;
      content: string | null;
      tool_calls?: GroqToolCall[];
    };
  }>;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseRetryAfterMs(headerVal: string | null): number | null {
  if (!headerVal) return null;
  const seconds = Number(headerVal);
  if (!Number.isNaN(seconds) && seconds > 0) {
    return Math.min(seconds * 1000, 8000);
  }
  return null;
}

export async function callGroqChat(options: GroqChatOptions): Promise<GroqChatResponse> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    throw new GroqApiError(
      "MISSING_API_KEY",
      "GROQ_API_KEY is not configured on the server. Add GROQ_API_KEY to your environment settings.",
      503
    );
  }

  const maxRetries = options.maxRetries ?? 3;
  const timeoutMs = options.timeoutMs ?? 20000;

  const payload: Record<string, unknown> = {
    model: options.model,
    messages: options.messages,
    temperature: options.temperature ?? 0.2,
    max_tokens: options.maxTokens ?? 1200,
  };

  if (options.responseFormatJson) {
    payload.response_format = { type: "json_object" };
  }

  if (options.tools && options.tools.length > 0) {
    payload.tools = options.tools;
    payload.tool_choice = options.toolChoice ?? "auto";
  }

  let lastError: GroqApiError | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(GROQ_CHAT_COMPLETIONS_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (res.ok) {
        const json = (await res.json()) as GroqChatResponse;
        if (!json || !Array.isArray(json.choices) || json.choices.length === 0) {
          throw new GroqApiError(
            "BAD_RESPONSE",
            "The language model returned an empty or unexpected response.",
            502
          );
        }
        return json;
      }

      const errorText = await res.text().catch(() => "");
      let apiMessage = "";
      try {
        const parsed = JSON.parse(errorText) as { error?: { message?: string } };
        apiMessage = parsed?.error?.message || "";
      } catch {
        apiMessage = errorText.slice(0, 200);
      }

      if (res.status === 401 || res.status === 403) {
        throw new GroqApiError(
          "UNAUTHORIZED",
          "Groq API authentication failed (401). Please verify that GROQ_API_KEY is valid.",
          401
        );
      }

      if (res.status === 404) {
        throw new GroqApiError(
          "MODEL_NOT_FOUND",
          `Model '${options.model}' was not found on Groq (404). ${apiMessage}`.trim(),
          404
        );
      }

      if (res.status === 429) {
        lastError = new GroqApiError(
          "RATE_LIMITED",
          "The AI counter is temporarily busy due to rate limits (429). Please retry in a few seconds.",
          429
        );
        if (attempt < maxRetries) {
          const retryAfter = parseRetryAfterMs(res.headers.get("retry-after"));
          const backoff = retryAfter ?? Math.min(500 * Math.pow(2, attempt) + Math.random() * 250, 5000);
          await sleep(backoff);
          continue;
        }
        throw lastError;
      }

      if (res.status >= 500 && attempt < maxRetries) {
        lastError = new GroqApiError(
          "BAD_RESPONSE",
          `Upstream service returned ${res.status}. ${apiMessage}`.trim(),
          502
        );
        const backoff = Math.min(400 * Math.pow(2, attempt), 3000);
        await sleep(backoff);
        continue;
      }

      throw new GroqApiError(
        "BAD_RESPONSE",
        `Model request failed (${res.status}). ${apiMessage || "Please try again."}`.trim(),
        res.status >= 400 && res.status < 600 ? res.status : 502
      );
    } catch (err) {
      clearTimeout(timer);
      if (err instanceof GroqApiError) {
        if (err.code === "RATE_LIMITED" && attempt < maxRetries) {
          continue;
        }
        throw err;
      }

      const isAbort = err instanceof Error && err.name === "AbortError";
      lastError = new GroqApiError(
        "NETWORK_ERROR",
        isAbort
          ? "Request to Groq timed out. Please try again."
          : "Network error reaching the Groq API. Check connectivity and try again.",
        503
      );

      if (attempt < maxRetries) {
        const backoff = Math.min(400 * Math.pow(2, attempt), 2500);
        await sleep(backoff);
        continue;
      }
      throw lastError;
    }
  }

  throw (
    lastError ??
    new GroqApiError("NETWORK_ERROR", "Unable to complete request to Groq API.", 503)
  );
}
