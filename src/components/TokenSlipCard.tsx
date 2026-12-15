import {
  AlertTriangle,
  Check,
  CheckSquare,
  Copy,
  ExternalLink,
  PhoneCall,
  ShieldAlert,
  Square,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import React, { useState } from "react";
import type { ChecklistItem, ConversationEntry, FeedbackVote } from "../types";
import { RubberStamp } from "./CivicArtwork";

interface TokenSlipCardProps {
  entry: ConversationEntry;
  checklist: ChecklistItem[];
  onToggleChecklistByLabel: (docLabel: string, sourceTitle?: string) => void;
  feedback?: FeedbackVote;
  onVote: (entryId: string, vote: FeedbackVote) => void;
  onToast: (message: string) => void;
}

export const TokenSlipCard: React.FC<TokenSlipCardProps> = ({
  entry,
  checklist,
  onToggleChecklistByLabel,
  feedback,
  onVote,
  onToast,
}) => {
  const [copiedGrievance, setCopiedGrievance] = useState(false);

  if (entry.role === "user") {
    return (
      <div className="flex justify-end animate-token-stamp">
        <div className="max-w-xl bg-[var(--paper-well)] border border-[var(--rule-hairline)] rounded-md px-4 py-3 text-sm text-[var(--ink-primary)]">
          <div className="flex items-center justify-between gap-4 mb-1 text-[11px] font-mono-token text-[var(--ink-muted)]">
            <span>CITIZEN REQUEST · {entry.tokenNumber}</span>
            {entry.selectedService && (
              <span>COUNTER: {entry.selectedService.replace(/_/g, " ").toUpperCase()}</span>
            )}
          </div>
          <p className="leading-relaxed whitespace-pre-wrap">{entry.userText}</p>
        </div>
      </div>
    );
  }

  const payload = entry.payload;
  if (!payload) return null;

  const handleCopyGrievance = async (subject: string, body: string) => {
    try {
      await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
      setCopiedGrievance(true);
      setTimeout(() => setCopiedGrievance(false), 2200);
    } catch {
      onToast("Unable to copy to clipboard automatically. Please select the draft text manually.");
    }
  };

  // Distinct High-Contrast Escalation Card (Fraud / Emergency / Aadhaar Misuse)
  if (payload.kind === "escalation" && payload.escalation) {
    const esc = payload.escalation;
    return (
      <article
        aria-label={esc.title}
        className="animate-token-stamp relative border-2 border-[#991B1B] dark:border-[#F87171] bg-[#FEF2F2] dark:bg-[#2A1215] text-[#450A0A] dark:text-[#FEE2E2] rounded-md overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-[#991B1B]/25 dark:border-[#F87171]/30 flex flex-wrap items-center justify-between gap-3 bg-[#FEE2E2]/70 dark:bg-[#450A0A]/60">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-[#991B1B] dark:text-[#FCA5A5] shrink-0" />
            <div>
              <div className="font-mono-token text-xs opacity-80">
                PRIORITY SAFETY NOTICE · {entry.tokenNumber}
              </div>
              <h3 className="font-display text-lg font-semibold leading-snug">{esc.title}</h3>
            </div>
          </div>
          <RubberStamp text="URGENT HELPLINE" tone="alert" />
        </div>

        <div className="p-5 space-y-4">
          {payload.privacyNotice && (
            <div className="text-xs px-3 py-2 rounded border border-[#991B1B]/30 dark:border-[#F87171]/30 bg-white/60 dark:bg-black/25">
              {payload.privacyNotice}
            </div>
          )}

          <p className="text-sm leading-relaxed font-medium">{esc.reason}</p>

          <ol className="space-y-2 text-sm">
            {esc.steps.map((step, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="font-mono-token text-xs font-semibold px-1.5 py-0.5 border border-current/30 rounded shrink-0 mt-0.5">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            {esc.helplines.map((h, i) =>
              h.url ? (
                <a
                  key={i}
                  href={h.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 px-4 py-3 rounded bg-[#991B1B] dark:bg-[#DC2626] text-white text-sm font-medium hover:opacity-90 transition-opacity"
                >
                  <span className="truncate">{h.label}</span>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
              ) : (
                <div
                  key={i}
                  className="flex items-center justify-between gap-2 px-4 py-3 rounded border border-[#991B1B]/40 dark:border-[#FCA5A5]/40 bg-white/80 dark:bg-black/30"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <PhoneCall className="w-4 h-4 shrink-0" />
                    <span className="text-xs font-medium truncate">{h.label}</span>
                  </div>
                  <span className="font-mono-token text-lg font-semibold shrink-0">{h.value}</span>
                </div>
              )
            )}
          </div>
        </div>
      </article>
    );
  }

  // Distinct Blocked Refusal Card
  if (payload.kind === "blocked") {
    return (
      <article
        aria-label="Request declined"
        className="animate-token-stamp relative border border-[var(--rule-hairline)] bg-[var(--paper-card)] rounded-md overflow-hidden"
      >
        <div className="px-5 py-3.5 border-b border-[var(--rule-hairline)] flex flex-wrap items-center justify-between gap-3 bg-[var(--paper-well)]">
          <div className="font-mono-token text-xs text-[var(--ink-muted)]">
            {entry.tokenNumber} · SAFETY CHECK
          </div>
          <RubberStamp text="REQUEST DECLINED" tone="alert" />
        </div>
        <div className="p-5 space-y-3">
          {payload.privacyNotice && (
            <p className="text-xs text-[var(--stamp-vermilion)] border border-[var(--stamp-vermilion)]/35 rounded px-3 py-2">
              {payload.privacyNotice}
            </p>
          )}
          <p className="text-sm text-[var(--ink-primary)] leading-relaxed">
            {payload.blockedReason}
          </p>
        </div>
      </article>
    );
  }

  // Single Clarifying Question Card
  if (payload.kind === "clarification") {
    return (
      <article
        aria-label="Clarifying question"
        className="animate-token-stamp relative bg-[var(--paper-card)] border border-[var(--rule-hairline)] rounded-md overflow-hidden"
      >
        <div className="h-2 ticket-perforation-top" aria-hidden="true" />
        <div className="px-5 pt-2 pb-5 space-y-3">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--rule-hairline)] pb-2.5">
            <span className="font-mono-token text-xs text-[var(--ink-muted)]">
              {entry.tokenNumber} · COUNTER CLARIFICATION
            </span>
            <RubberStamp text="ONE QUESTION" tone="slate" />
          </div>
          {payload.privacyNotice && (
            <div className="text-xs text-[var(--stamp-vermilion)] border border-[var(--stamp-vermilion)]/35 rounded px-3 py-2">
              {payload.privacyNotice}
            </div>
          )}
          <p className="font-display text-lg text-[var(--ink-primary)] leading-snug">
            {payload.clarifyingQuestion}
          </p>
        </div>
        <div className="h-2 ticket-perforation-bottom" aria-hidden="true" />
      </article>
    );
  }

  // Standard Answer / Out of Scope Token Slip
  const answer = payload.answer;
  if (!answer) return null;

  const isSimulated = Boolean(payload.simulatedTracking);

  return (
    <article
      aria-label={`Service token ${entry.tokenNumber}`}
      className="animate-token-stamp relative bg-[var(--paper-card)] border border-[var(--rule-hairline)] rounded-md overflow-hidden"
    >
      <div className="h-2 ticket-perforation-top" aria-hidden="true" />

      {/* Slip Header */}
      <div className="px-5 pt-2 pb-3 border-b border-[var(--rule-hairline)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs text-[var(--ink-muted)]">
          <span className="font-mono-token font-semibold text-[var(--ink-primary)]">
            {entry.tokenNumber}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {payload.service
              ? payload.service.replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase())
              : payload.kind === "out_of_scope"
              ? "Out of Scope"
              : "Citizen Desk"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isSimulated && <RubberStamp text="SIMULATED" tone="vermilion" />}
          <RubberStamp text="VERIFY ON OFFICIAL PORTAL" tone="slate" />
        </div>
      </div>

      <div className="p-5 space-y-5">
        {payload.privacyNotice && (
          <div className="text-xs text-[var(--stamp-vermilion)] border border-[var(--stamp-vermilion)]/40 bg-[#B93822]/5 dark:bg-[#E55B42]/10 rounded px-3.5 py-2.5">
            {payload.privacyNotice}
          </div>
        )}

        {payload.toolErrors && payload.toolErrors.length > 0 && (
          <div className="text-xs text-[var(--ink-muted)] border border-[var(--rule-hairline)] bg-[var(--paper-well)] rounded px-3.5 py-2">
            {payload.toolErrors.join(" ")}
          </div>
        )}

        {/* Summary */}
        <p className="text-[15px] leading-relaxed text-[var(--ink-primary)] max-w-prose">
          {answer.summary}
        </p>

        {/* Simulated Application Tracking Ledger */}
        {payload.simulatedTracking && (
          <section className="border border-[var(--stamp-vermilion)]/45 rounded-md p-4 bg-[var(--paper-bg)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-mono-token text-[11px] text-[var(--stamp-vermilion)] font-semibold">
                  {payload.simulatedTracking.label.toUpperCase()}
                </div>
                <div className="font-mono-token text-base font-semibold text-[var(--ink-primary)] mt-0.5">
                  Ref: {payload.simulatedTracking.referenceId}
                </div>
              </div>
              <RubberStamp text="SIMULATED" tone="vermilion" />
            </div>

            <div className="border-t border-[var(--rule-hairline)] pt-3">
              <div className="text-sm font-semibold text-[var(--ink-primary)]">
                Stage {payload.simulatedTracking.stageIndex} of{" "}
                {payload.simulatedTracking.totalStages}: {payload.simulatedTracking.stage}
              </div>
              <div className="mt-2 grid grid-cols-4 gap-1.5" aria-hidden="true">
                {Array.from({ length: payload.simulatedTracking.totalStages }).map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-1.5 rounded-sm ${
                      idx < payload.simulatedTracking!.stageIndex
                        ? "bg-[var(--stamp-vermilion)]"
                        : "bg-[var(--rule-hairline)]"
                    }`}
                  />
                ))}
              </div>
              <p className="text-xs text-[var(--ink-muted)] mt-2.5 leading-relaxed">
                {payload.simulatedTracking.nextAction}
              </p>
              <p className="text-[11px] font-medium text-[var(--stamp-vermilion)] mt-2">
                {payload.simulatedTracking.disclaimer}
              </p>
            </div>
          </section>
        )}

        {/* Grievance Draft Block */}
        {payload.grievanceDraft && (
          <section className="border border-[var(--rule-hairline)] rounded-md p-4 bg-[var(--paper-bg)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rule-hairline)] pb-2.5">
              <div>
                <h4 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                  Ready-to-Copy Grievance Draft
                </h4>
                <p className="text-xs text-[var(--ink-muted)]">
                  Department: {payload.grievanceDraft.department}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleCopyGrievance(payload.grievanceDraft!.subject, payload.grievanceDraft!.body)
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border border-[var(--rule-hairline)] bg-[var(--paper-card)] text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--paper-card)] transition-colors whitespace-nowrap shrink-0"
              >
                {copiedGrievance ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Copied draft
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy letter
                  </>
                )}
              </button>
            </div>

            <div className="text-xs space-y-2">
              <div className="font-medium text-[var(--ink-primary)]">
                Subject: {payload.grievanceDraft.subject}
              </div>
              <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[var(--ink-primary)] bg-[var(--paper-card)] border border-[var(--rule-hairline)] rounded p-3">
                {payload.grievanceDraft.body}
              </pre>
              <div>
                <div className="font-medium text-[var(--ink-primary)] mb-1">
                  Details to attach on portal:
                </div>
                <ul className="list-disc pl-5 text-[var(--ink-muted)] space-y-0.5">
                  {payload.grievanceDraft.detailsToAttach.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        {/* Numbered Steps */}
        {answer.steps.length > 0 && (
          <section>
            <h4 className="font-display text-sm font-semibold text-[var(--ink-primary)] mb-2">
              Typical Steps
            </h4>
            <ol className="divide-y divide-[var(--rule-hairline)] border-y border-[var(--rule-hairline)]">
              {answer.steps.map((step, i) => (
                <li key={i} className="py-2.5 flex items-start gap-3 text-sm">
                  <span className="font-mono-token text-xs text-[var(--stamp-vermilion)] font-semibold pt-0.5 shrink-0">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="leading-relaxed text-[var(--ink-primary)]">{step}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Interactive Document Checklist */}
        {answer.documents.length > 0 && (
          <section>
            <div className="flex items-baseline justify-between gap-2 mb-2">
              <h4 className="font-display text-sm font-semibold text-[var(--ink-primary)]">
                Typical Documents Checklist
              </h4>
              <span className="text-[11px] text-[var(--ink-muted)]">
                Tick to sync with My documents
              </span>
            </div>
            <ul className="space-y-1.5 bg-[var(--paper-bg)] border border-[var(--rule-hairline)] rounded-md p-3">
              {answer.documents.map((doc, i) => {
                const matched = checklist.find(
                  (c) => c.label.toLowerCase() === doc.toLowerCase()
                );
                const isChecked = Boolean(matched?.checked);
                return (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() =>
                        onToggleChecklistByLabel(doc, answer.sources[0]?.title || "Guide")
                      }
                      aria-pressed={isChecked}
                      className="w-full flex items-start gap-2.5 text-left text-sm py-1 rounded hover:bg-[var(--paper-well)]/60 px-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-[var(--stamp-vermilion)]"
                    >
                      {isChecked ? (
                        <CheckSquare className="w-4 h-4 text-[var(--stamp-vermilion)] shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-[var(--ink-muted)] shrink-0 mt-0.5" />
                      )}
                      <span
                        className={
                          isChecked
                            ? "line-through text-[var(--ink-muted)]"
                            : "text-[var(--ink-primary)]"
                        }
                      >
                        {doc}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Eligibility Note */}
        {answer.eligibility_note && (
          <section className="border border-[var(--rule-hairline)] rounded-md px-3.5 py-3 bg-[var(--paper-bg)]">
            <h4 className="font-display text-sm font-semibold text-[var(--ink-primary)] mb-1">
              Basic Eligibility Note
            </h4>
            <p className="text-sm leading-relaxed text-[var(--ink-primary)]">
              {answer.eligibility_note}
            </p>
          </section>
        )}

        {/* Where to Apply */}
        {answer.where_to_apply.length > 0 && (
          <section>
            <h4 className="font-display text-sm font-semibold text-[var(--ink-primary)] mb-2">
              Where to Apply (Official Portals)
            </h4>
            <div className="flex flex-wrap gap-2">
              {answer.where_to_apply.map((portal, i) => (
                <a
                  key={i}
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-[var(--ink-primary)] text-[var(--paper-card)] text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
                >
                  <span>{portal.label}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              ))}
            </div>
            <p className="text-xs text-[var(--ink-muted)] mt-2">
              In-person option: Your nearest Common Service Centre / district office
            </p>
          </section>
        )}

        {/* Warnings Stamp Strip */}
        {answer.warnings.length > 0 && (
          <div className="border border-[var(--stamp-vermilion)]/40 bg-[#B93822]/5 dark:bg-[#E55B42]/10 rounded-md px-3.5 py-2.5 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-[var(--stamp-vermilion)] shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed text-[var(--ink-primary)] space-y-1">
              {answer.warnings.map((w, i) => (
                <p key={i}>{w}</p>
              ))}
            </div>
          </div>
        )}

        {/* Escalation Strip */}
        <div className="text-xs text-[var(--ink-muted)] border-t border-[var(--rule-hairline)] pt-3">
          <span className="font-semibold text-[var(--ink-primary)]">When to escalate: </span>
          {answer.when_to_escalate}
        </div>

        {/* Footer: Source/Date + Thumbs Feedback */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule-hairline)] pt-3 text-xs text-[var(--ink-muted)]">
          <div className="space-y-0.5">
            {answer.sources.map((src, i) => (
              <div key={i} className="flex flex-wrap items-center gap-1.5">
                <span>{src.title}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-token">Updated {src.date}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-1.5" aria-label="Rate this answer">
            <span className="mr-1">Helpful?</span>
            <button
              type="button"
              onClick={() => onVote(entry.id, "up")}
              aria-pressed={feedback === "up"}
              aria-label="Thumbs up"
              className={`p-1.5 rounded border transition-colors ${
                feedback === "up"
                  ? "bg-[var(--ink-primary)] text-[var(--paper-card)] border-[var(--ink-primary)]"
                  : "border-[var(--rule-hairline)] hover:bg-[var(--paper-well)] text-[var(--ink-muted)]"
              }`}
            >
              <ThumbsUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onVote(entry.id, "down")}
              aria-pressed={feedback === "down"}
              aria-label="Thumbs down"
              className={`p-1.5 rounded border transition-colors ${
                feedback === "down"
                  ? "bg-[var(--stamp-vermilion)] text-white border-[var(--stamp-vermilion)]"
                  : "border-[var(--rule-hairline)] hover:bg-[var(--paper-well)] text-[var(--ink-muted)]"
              }`}
            >
              <ThumbsDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="h-2 ticket-perforation-bottom" aria-hidden="true" />
    </article>
  );
};
