import { CheckSquare, Plus, Square, Trash2, X } from "lucide-react";
import React, { useState } from "react";
import { COUNTER_SERVICES } from "../data/services";
import type { ChecklistItem, CounterServiceId, CounterServiceMeta } from "../types";
import { ServiceIconSvg } from "./CivicArtwork";

interface CountersPanelContentProps {
  selectedService: CounterServiceId | "";
  onSelectService: (service: CounterServiceMeta) => void;
  checklist: ChecklistItem[];
  onToggleDoc: (id: string) => void;
  onAddCustomDoc: (label: string) => void;
  onRemoveDoc: (id: string) => void;
  onResetDocs: () => void;
  onCloseMobile?: () => void;
}

const CountersPanelContent: React.FC<CountersPanelContentProps> = ({
  selectedService,
  onSelectService,
  checklist,
  onToggleDoc,
  onAddCustomDoc,
  onRemoveDoc,
  onResetDocs,
  onCloseMobile,
}) => {
  const [newDocText, setNewDocText] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newDocText.trim();
    if (!trimmed) return;
    onAddCustomDoc(trimmed);
    setNewDocText("");
  };

  const completedCount = checklist.filter((item) => item.checked).length;

  return (
    <div className="flex flex-col gap-6">
      {/* Service Counters */}
      <section aria-labelledby="counters-heading">
        <div className="flex items-center justify-between border-b border-[var(--rule-hairline)] pb-2.5 mb-3">
          <div>
            <h2
              id="counters-heading"
              className="font-display text-base font-semibold text-[var(--ink-primary)]"
            >
              Counters
            </h2>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
              Pick a desk to focus your query
            </p>
          </div>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close counters panel"
              className="lg:hidden p-2 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--paper-well)] focus-visible:outline-2 focus-visible:outline-[var(--stamp-vermilion)]"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1.5">
          {COUNTER_SERVICES.map((svc, idx) => {
            const isActive = selectedService === svc.id;
            const counterNum = String(idx + 1).padStart(2, "0");
            return (
              <button
                key={svc.id}
                type="button"
                onClick={() => {
                  onSelectService(svc);
                  if (onCloseMobile) onCloseMobile();
                }}
                aria-pressed={isActive}
                className={`group w-full min-h-[44px] text-left px-3 py-2.5 rounded-md border transition-colors flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-[var(--stamp-vermilion)] ${
                  isActive
                    ? "bg-[var(--ink-primary)] text-[var(--paper-card)] border-[var(--ink-primary)]"
                    : "bg-[var(--paper-card)] text-[var(--ink-primary)] border-[var(--rule-hairline)] hover:bg-[var(--paper-well)]"
                }`}
              >
                <span
                  className={`font-mono-token text-[11px] shrink-0 ${
                    isActive ? "text-[var(--paper-well)]" : "text-[var(--ink-muted)]"
                  }`}
                >
                  {counterNum}
                </span>
                <ServiceIconSvg
                  serviceId={svc.id}
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? "text-[var(--paper-card)]" : "text-[var(--stamp-vermilion)]"
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium leading-tight truncate">{svc.label}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* My Documents Local Checklist */}
      <section
        aria-labelledby="my-docs-heading"
        className="border border-[var(--rule-hairline)] rounded-md bg-[var(--paper-card)] p-4"
      >
        <div className="flex items-baseline justify-between gap-2 border-b border-[var(--rule-hairline)] pb-2.5 mb-3">
          <div>
            <h2
              id="my-docs-heading"
              className="font-display text-base font-semibold text-[var(--ink-primary)]"
            >
              My documents
            </h2>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
              Saved on this device only · No uploads
            </p>
          </div>
          <span className="font-mono-token text-xs text-[var(--ink-muted)] shrink-0">
            {completedCount}/{checklist.length}
          </span>
        </div>

        <ul className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {checklist.map((item) => (
            <li
              key={item.id}
              className="flex items-start justify-between gap-2 text-xs leading-snug group"
            >
              <button
                type="button"
                onClick={() => onToggleDoc(item.id)}
                aria-pressed={item.checked}
                className="flex items-start gap-2 text-left flex-1 py-1 rounded focus-visible:outline-2 focus-visible:outline-[var(--stamp-vermilion)]"
              >
                {item.checked ? (
                  <CheckSquare className="w-4 h-4 text-[var(--stamp-vermilion)] shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-4 h-4 text-[var(--ink-muted)] shrink-0 mt-0.5" />
                )}
                <span
                  className={
                    item.checked
                      ? "line-through text-[var(--ink-muted)]"
                      : "text-[var(--ink-primary)]"
                  }
                >
                  {item.label}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onRemoveDoc(item.id)}
                aria-label={`Remove ${item.label}`}
                className="p-1 text-[var(--ink-muted)] hover:text-[var(--stamp-vermilion)] opacity-70 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-[var(--stamp-vermilion)]"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </li>
          ))}
        </ul>

        <form onSubmit={handleAdd} className="mt-3 pt-3 border-t border-[var(--rule-hairline)] flex gap-1.5">
          <input
            type="text"
            value={newDocText}
            onChange={(e) => setNewDocText(e.target.value)}
            placeholder="Add document reminder..."
            aria-label="Add document reminder"
            className="flex-1 min-w-0 text-xs px-2.5 py-2 rounded border border-[var(--rule-hairline)] bg-[var(--paper-bg)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--stamp-vermilion)]"
          />
          <button
            type="submit"
            aria-label="Add document"
            className="px-2.5 py-2 rounded border border-[var(--rule-hairline)] bg-[var(--paper-well)] text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--paper-card)] transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-2.5 flex justify-end">
          <button
            type="button"
            onClick={onResetDocs}
            className="text-[11px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] underline underline-offset-2"
          >
            Reset starter list
          </button>
        </div>
      </section>
    </div>
  );
};

interface CountersSidebarProps extends CountersPanelContentProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const CountersSidebar: React.FC<CountersSidebarProps> = ({
  mobileOpen,
  onCloseMobile,
  ...rest
}) => {
  return (
    <>
      {/* Desktop Sticky Rail */}
      <aside
        aria-label="Service Counters and My Documents"
        className="hidden lg:block w-[296px] shrink-0"
      >
        <div className="sticky top-6 max-h-[calc(100vh-3rem)] overflow-y-auto pr-1">
          <CountersPanelContent {...rest} />
        </div>
      </aside>

      {/* Mobile Bottom Sheet */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Counters and Document Checklist"
        >
          <div
            className="fixed inset-0 bg-black/50"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 bg-[var(--paper-bg)] border-t border-[var(--rule-hairline)] rounded-t-xl max-h-[84vh] overflow-y-auto p-5 shadow-xl">
            <div className="w-10 h-1 bg-[var(--rule-hairline)] rounded-full mx-auto mb-4" />
            <CountersPanelContent {...rest} onCloseMobile={onCloseMobile} />
          </div>
        </div>
      )}
    </>
  );
};
