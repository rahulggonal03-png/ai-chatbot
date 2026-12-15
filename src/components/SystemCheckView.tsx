import { CheckCircle2, RefreshCw, XCircle } from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";
import type { HealthResponse } from "../types";
import { RubberStamp } from "./CivicArtwork";

export const SystemCheckView: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runCheck = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/health");
      const data = (await res.json()) as HealthResponse;
      setHealth(data);
    } catch {
      setError("Could not reach /api/health. Verify the server is running.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void runCheck();
  }, [runCheck]);

  return (
    <div className="max-w-3xl mx-auto">
      <section className="border border-[var(--rule-hairline)] bg-[var(--paper-card)] rounded-md p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--rule-hairline)] pb-4">
          <div>
            <div className="font-mono-token text-xs text-[var(--ink-muted)]">
              SERVER DIAGNOSTIC · /api/health
            </div>
            <h1 className="font-display text-2xl font-semibold text-[var(--ink-primary)] mt-1">
              Groq Model Connectivity Check
            </h1>
          </div>

          <button
            type="button"
            onClick={() => void runCheck()}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[var(--ink-primary)] text-[var(--paper-card)] text-xs font-medium hover:opacity-90 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>{loading ? "Checking..." : "Re-check models"}</span>
          </button>
        </div>

        {error && (
          <div className="border border-[#991B1B]/40 bg-[#FEF2F2] dark:bg-[#2A1215] text-[#991B1B] dark:text-[#FCA5A5] rounded-md p-4 text-sm">
            {error}
          </div>
        )}

        {health && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-md bg-[var(--paper-bg)] border border-[var(--rule-hairline)]">
              <div className="text-sm font-medium text-[var(--ink-primary)]">
                Overall Status
              </div>
              <RubberStamp
                text={health.ok ? "READY" : "ATTENTION NEEDED"}
                tone={health.ok ? "slate" : "alert"}
              />
            </div>

            {!health.keyConfigured && (
              <div className="border border-[var(--stamp-vermilion)]/40 bg-[#B93822]/5 dark:bg-[#E55B42]/10 rounded-md p-4 text-xs leading-relaxed text-[var(--ink-primary)]">
                <strong>GROQ_API_KEY missing:</strong> Set <code className="font-mono-token">GROQ_API_KEY</code> in your server environment or AI Studio Secrets panel (and Vercel Environment Variables for production) to enable AI query interpretation and grounded answers. Deterministic safety & fraud cards still operate locally.
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { label: "Chat Model", data: health.models.chat },
                { label: "Moderation Model", data: health.models.moderation },
              ].map((item) => (
                <div
                  key={item.label}
                  className="border border-[var(--rule-hairline)] rounded-md p-4 bg-[var(--paper-bg)] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--ink-muted)]">
                      {item.label}
                    </span>
                    {item.data.ok ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" /> OK
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                        <XCircle className="w-4 h-4" /> Issue
                      </span>
                    )}
                  </div>
                  <div className="font-mono-token text-xs text-[var(--ink-primary)] break-all">
                    {item.data.model}
                  </div>
                  {item.data.reason && (
                    <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                      {item.data.reason}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="text-xs text-[var(--ink-muted)] font-mono-token">
              Checked at {new Date(health.timestamp).toLocaleString()}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
