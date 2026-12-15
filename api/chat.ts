import { GroqApiError } from "./_lib/groq.js";
import { runChatPipeline, type ChatRequestInput } from "./_lib/pipeline.js";

interface ApiRequest {
  method?: string;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => void;
}

function parseBody(raw: unknown): Record<string, unknown> {
  if (!raw) return {};
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  if (typeof raw === "object") {
    return raw as Record<string, unknown>;
  }
  return {};
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  try {
    if (req.method && req.method !== "POST") {
      return res.status(405).json({ ok: false, error: "Method not allowed. Use POST." });
    }

    const body = parseBody(req.body);
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!message) {
      return res.status(400).json({ ok: false, error: "Please enter a question or request." });
    }

    if (message.length > 2000) {
      return res
        .status(400)
        .json({ ok: false, error: "Message is too long. Please keep it under 2000 characters." });
    }

    const input: ChatRequestInput = {
      message,
      service: typeof body.service === "string" && body.service.trim() ? body.service.trim() : undefined,
      state: typeof body.state === "string" && body.state.trim() ? body.state.trim() : undefined,
      language: typeof body.language === "string" && body.language.trim() ? body.language.trim() : undefined,
      history: Array.isArray(body.history)
        ? body.history
            .filter(
              (item): item is { role: "user" | "assistant"; content: string } =>
                Boolean(
                  item &&
                    typeof item === "object" &&
                    ((item as { role?: unknown }).role === "user" ||
                      (item as { role?: unknown }).role === "assistant") &&
                    typeof (item as { content?: unknown }).content === "string"
                )
            )
            .slice(-6)
        : [],
    };

    const result = await runChatPipeline(input);
    return res.status(200).json(result);
  } catch (err) {
    if (err instanceof GroqApiError) {
      return res.status(err.statusCode).json({
        ok: false,
        error: err.message,
        code: err.code,
      });
    }

    return res.status(500).json({
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Unexpected server error while processing your request. Please try again.",
    });
  }
}
