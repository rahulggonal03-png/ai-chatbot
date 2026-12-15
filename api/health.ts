import { CHAT_MODEL, MODERATION_MODEL } from "./_lib/config.js";
import { callGroqChat, GroqApiError } from "./_lib/groq.js";

interface ApiRequest {
  method?: string;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => void;
  setHeader?: (name: string, value: string) => void;
}

async function probeModel(model: string): Promise<{ model: string; ok: boolean; reason?: string }> {
  try {
    await callGroqChat({
      model,
      messages: [{ role: "user", content: "Reply with ok." }],
      temperature: 0,
      maxTokens: 8,
      timeoutMs: 8000,
      maxRetries: 1,
    });
    return { model, ok: true };
  } catch (err) {
    if (err instanceof GroqApiError) {
      return { model, ok: false, reason: `${err.code}: ${err.message}` };
    }
    return {
      model,
      ok: false,
      reason: err instanceof Error ? err.message : "Unknown error checking model",
    };
  }
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  try {
    if (req.method && req.method !== "GET") {
      return res.status(405).json({ ok: false, error: "Method not allowed. Use GET." });
    }

    const hasKey = Boolean(process.env.GROQ_API_KEY?.trim());
    if (!hasKey) {
      return res.status(200).json({
        ok: false,
        keyConfigured: false,
        error: "GROQ_API_KEY is not set in server environment variables.",
        reason: "GROQ_API_KEY is not set in server environment variables.",
        models: {
          chat: { model: CHAT_MODEL, ok: false, reason: "MISSING_API_KEY" },
          moderation: { model: MODERATION_MODEL, ok: false, reason: "MISSING_API_KEY" },
        },
        timestamp: new Date().toISOString(),
      });
    }

    const [chat, moderation] = await Promise.all([
      probeModel(CHAT_MODEL),
      probeModel(MODERATION_MODEL),
    ]);

    const ok = chat.ok && moderation.ok;

    return res.status(200).json({
      ok,
      keyConfigured: true,
      models: {
        chat,
        moderation,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : "Unexpected health check failure.",
    });
  }
}
