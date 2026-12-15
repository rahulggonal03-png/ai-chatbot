import {
  AlertCircle,
  BookOpen,
  FileCheck2,
  ListFilter,
  Mic,
  MicOff,
  Moon,
  Send,
  Sun,
  X,
} from "lucide-react";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  RubberStamp,
  SecretariatSkylineSvg,
  ServicePavilionStripSvg,
} from "./components/CivicArtwork";
import { CountersSidebar } from "./components/CountersSidebar";
import { HelpFaqView } from "./components/HelpFaqView";
import { SystemCheckView } from "./components/SystemCheckView";
import { TokenSlipCard } from "./components/TokenSlipCard";
import {
  COUNTER_SERVICES,
  DEFAULT_MY_DOCUMENTS,
  INDIAN_STATES_AND_UTS,
  LANGUAGE_OPTIONS,
  TEAR_OFF_PROMPTS,
} from "./data/services";
import type {
  ChatResponsePayload,
  ChecklistItem,
  ConversationEntry,
  CounterServiceId,
  CounterServiceMeta,
  FeedbackVote,
} from "./types";

const PERSISTENT_NOTICE =
  "Demo assistant. Not an official government service. Always confirm on the official portal.";

const STORAGE_KEYS = {
  history: "seva_desk_history_v1",
  docs: "seva_desk_my_docs_v1",
  feedback: "seva_desk_feedback_v1",
  theme: "seva_desk_theme_v1",
};

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstanceLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

function formatTokenNumber(index: number): string {
  return `TOKEN ${String(index).padStart(3, "0")}`;
}

function loadJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<"counter" | "help" | "health">("counter");
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.theme) === "dark";
    } catch {
      return false;
    }
  });

  const [selectedService, setSelectedService] = useState<CounterServiceId | "">("");
  const [selectedState, setSelectedState] = useState<string>(INDIAN_STATES_AND_UTS[0]);
  const [selectedLanguage, setSelectedLanguage] = useState<string>("auto");

  const [history, setHistory] = useState<ConversationEntry[]>(() =>
    loadJsonStorage<ConversationEntry[]>(STORAGE_KEYS.history, [])
  );
  const [checklist, setChecklist] = useState<ChecklistItem[]>(() =>
    loadJsonStorage<ChecklistItem[]>(STORAGE_KEYS.docs, DEFAULT_MY_DOCUMENTS)
  );
  const [feedbackMap, setFeedbackMap] = useState<Record<string, FeedbackVote>>(() =>
    loadJsonStorage<Record<string, FeedbackVote>>(STORAGE_KEYS.feedback, {})
  );

  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);

  const speechRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const bottomAnchorRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const speechSupported = useMemo(() => Boolean(getSpeechRecognitionCtor()), []);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, darkMode ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history.slice(-40)));
    } catch {
      // ignore storage errors
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.docs, JSON.stringify(checklist));
    } catch {
      // ignore storage errors
    }
  }, [checklist]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.feedback, JSON.stringify(feedbackMap));
    } catch {
      // ignore storage errors
    }
  }, [feedbackMap]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 5000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    if (history.length > 0) {
      bottomAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [history.length, isSending]);

  const activeServiceMeta = useMemo(
    () => COUNTER_SERVICES.find((s) => s.id === selectedService) || null,
    [selectedService]
  );

  const nextTokenNumber = useMemo(() => {
    const assistantCount = history.filter((h) => h.role === "assistant").length;
    return formatTokenNumber(assistantCount + 2);
  }, [history]);

  const sendMessage = useCallback(
    async (textOverride?: string, serviceOverride?: string) => {
      const text = (textOverride ?? inputText).trim();
      if (!text || isSending) return;

      const svcId =
        serviceOverride !== undefined
          ? serviceOverride
          : activeServiceMeta?.kbServiceId || undefined;

      const userTokenIndex = history.filter((h) => h.role === "user").length + 2;
      const userEntry: ConversationEntry = {
        id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        tokenNumber: formatTokenNumber(userTokenIndex),
        role: "user",
        userText: text,
        selectedService: svcId || undefined,
        timestamp: new Date().toISOString(),
      };

      const recentHistory = history
        .slice(-6)
        .map((h) => ({
          role: h.role,
          content:
            h.role === "user"
              ? h.userText || ""
              : h.payload?.answer?.summary ||
                h.payload?.clarifyingQuestion ||
                h.payload?.blockedReason ||
                h.payload?.escalation?.title ||
                "",
        }))
        .filter((h) => h.content.trim().length > 0);

      setHistory((prev) => [...prev, userEntry]);
      if (!textOverride) setInputText("");
      setIsSending(true);
      setActiveView("counter");

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: text,
            service: svcId,
            state:
              selectedState && selectedState !== INDIAN_STATES_AND_UTS[0]
                ? selectedState
                : undefined,
            language: selectedLanguage !== "auto" ? selectedLanguage : undefined,
            history: recentHistory,
          }),
        });

        const data = (await res.json()) as ChatResponsePayload & { error?: string };

        if (!res.ok) {
          showToast(data.error || "Unable to get a response from the service counter.");
          return;
        }

        const assistantEntry: ConversationEntry = {
          id: `ast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          tokenNumber: formatTokenNumber(userTokenIndex),
          role: "assistant",
          payload: data,
          timestamp: new Date().toISOString(),
        };
        setHistory((prev) => [...prev, assistantEntry]);
      } catch {
        showToast("Network error contacting Seva Desk server. Check your connection and retry.");
      } finally {
        setIsSending(false);
      }
    },
    [activeServiceMeta, history, inputText, isSending, selectedLanguage, selectedState, showToast]
  );

  const handleSelectCounter = (svc: CounterServiceMeta) => {
    setActiveView("counter");
    if (selectedService === svc.id) {
      setSelectedService("");
      return;
    }
    setSelectedService(svc.id);
    if (!inputText.trim()) {
      setInputText(svc.starterPrompt);
      inputRef.current?.focus();
    }
  };

  const handleNewToken = () => {
    setHistory([]);
    setSelectedService("");
    setInputText("");
    setActiveView("counter");
  };

  const handleToggleDoc = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  };

  const handleAddCustomDoc = (label: string) => {
    setChecklist((prev) => [
      ...prev,
      {
        id: `doc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        label,
        checked: false,
        source: "Custom",
      },
    ]);
  };

  const handleRemoveDoc = (id: string) => {
    setChecklist((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetDocs = () => {
    setChecklist(DEFAULT_MY_DOCUMENTS);
  };

  const handleToggleChecklistByLabel = (docLabel: string, sourceTitle?: string) => {
    setChecklist((prev) => {
      const idx = prev.findIndex((i) => i.label.toLowerCase() === docLabel.toLowerCase());
      if (idx >= 0) {
        return prev.map((item, i) => (i === idx ? { ...item, checked: !item.checked } : item));
      }
      return [
        ...prev,
        {
          id: `doc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          label: docLabel,
          checked: true,
          source: sourceTitle || "Guide",
        },
      ];
    });
  };

  const handleVote = (entryId: string, vote: FeedbackVote) => {
    setFeedbackMap((prev) => ({ ...prev, [entryId]: vote }));
  };

  const toggleVoiceInput = () => {
    if (isListening && speechRef.current) {
      speechRef.current.stop();
      setIsListening(false);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      showToast("Voice input is not supported in this browser.");
      return;
    }

    try {
      const recognition = new Ctor();
      recognition.lang =
        selectedLanguage === "Hindi"
          ? "hi-IN"
          : selectedLanguage === "Kannada"
          ? "kn-IN"
          : selectedLanguage === "Tamil"
          ? "ta-IN"
          : selectedLanguage === "Bengali"
          ? "bn-IN"
          : selectedLanguage === "Marathi"
          ? "mr-IN"
          : "en-IN";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || "";
        if (transcript) {
          setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };
      recognition.onerror = () => {
        setIsListening(false);
        showToast("Voice capture stopped or microphone permission was declined.");
      };
      recognition.onend = () => {
        setIsListening(false);
      };

      speechRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      showToast("Unable to start voice recognition.");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessage();
    }
  };

  return (
    <div className="min-h-screen civic-paper-grain flex flex-col">
      {/* 3-Zone Top Bar */}
      <header className="border-b border-[var(--rule-hairline)] bg-[var(--paper-card)]">
        <div className="max-w-[1380px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3 md:gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveView("counter")}
            className="font-display text-lg sm:text-2xl font-bold tracking-tight text-[var(--ink-primary)] whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-[var(--stamp-vermilion)]"
          >
            Seva Desk
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-3 sm:gap-7 text-xs sm:text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => setActiveView("counter")}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeView === "counter"
                  ? "border-[var(--stamp-vermilion)] text-[var(--ink-primary)]"
                  : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              }`}
            >
              Counter
            </button>
            <button
              type="button"
              onClick={() => setActiveView("help")}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeView === "help"
                  ? "border-[var(--stamp-vermilion)] text-[var(--ink-primary)]"
                  : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              }`}
            >
              Help &amp; FAQ
            </button>
            <button
              type="button"
              onClick={() => setActiveView("health")}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeView === "health"
                  ? "border-[var(--stamp-vermilion)] text-[var(--ink-primary)]"
                  : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              }`}
            >
              Health
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleNewToken}
              className="px-3 sm:px-4 py-2 rounded-md bg-[var(--stamp-fill)] text-white text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink-primary)]"
            >
              New Token
            </button>
          </div>
        </div>
      </header>

      {/* Persistent Required Civic Notice */}
      <div
        role="note"
        className="border-b border-[var(--rule-hairline)] bg-[var(--paper-well)] px-4 sm:px-6 py-2"
      >
        <div className="max-w-[1380px] mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-primary)]">
          <span className="font-medium">{PERSISTENT_NOTICE}</span>
          <span className="font-mono-token text-[11px] text-[var(--ink-muted)]">
            Emergency: 112 · Cyber Fraud: 1930 · UIDAI: 1947
          </span>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 py-5 sm:py-7">
        {activeView === "help" ? (
          <HelpFaqView onBackToCounter={() => setActiveView("counter")} />
        ) : activeView === "health" ? (
          <SystemCheckView />
        ) : (
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            {/* Left Panel (Desktop Rail + Mobile Bottom Sheet) */}
            <CountersSidebar
              selectedService={selectedService}
              onSelectService={handleSelectCounter}
              checklist={checklist}
              onToggleDoc={handleToggleDoc}
              onAddCustomDoc={handleAddCustomDoc}
              onRemoveDoc={handleRemoveDoc}
              onResetDocs={handleResetDocs}
              mobileOpen={mobileDrawerOpen}
              onCloseMobile={() => setMobileDrawerOpen(false)}
            />

            {/* Centre Conversation Counter */}
            <section
              aria-label="Citizen conversation counter"
              className="flex-1 min-w-0 w-full flex flex-col gap-5"
            >
              {/* Workspace Controls Toolbar (State, Language, Night Shift, Mobile Drawer) */}
              <div className="border border-[var(--rule-hairline)] bg-[var(--paper-card)] rounded-md px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(true)}
                    className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[var(--rule-hairline)] bg-[var(--paper-bg)] text-xs font-medium text-[var(--ink-primary)] whitespace-nowrap shrink-0"
                  >
                    <ListFilter className="w-3.5 h-3.5" />
                    <span>Counters &amp; Docs</span>
                  </button>

                  <label className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                    <span className="whitespace-nowrap">State / UT</span>
                    <select
                      value={selectedState}
                      onChange={(e) => setSelectedState(e.target.value)}
                      className="text-xs px-2.5 py-1.5 rounded border border-[var(--rule-hairline)] bg-[var(--paper-bg)] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--stamp-vermilion)]"
                    >
                      {INDIAN_STATES_AND_UTS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                    <span className="whitespace-nowrap">Language</span>
                    <select
                      value={selectedLanguage}
                      onChange={(e) => setSelectedLanguage(e.target.value)}
                      className="text-xs px-2.5 py-1.5 rounded border border-[var(--rule-hairline)] bg-[var(--paper-bg)] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--stamp-vermilion)]"
                    >
                      {LANGUAGE_OPTIONS.map((lang) => (
                        <option key={lang.value} value={lang.value}>
                          {lang.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDarkMode((d) => !d)}
                    aria-pressed={darkMode}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[var(--rule-hairline)] bg-[var(--paper-bg)] text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--paper-well)] transition-colors whitespace-nowrap shrink-0"
                  >
                    {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                    <span>{darkMode ? "Day Counter" : "Night Shift"}</span>
                  </button>
                </div>
              </div>

              {/* Architectural Civic Secretariat Header & Welcome Token 001 Slip */}
              <div className="relative border border-[var(--rule-hairline)] bg-[var(--paper-card)] rounded-md overflow-hidden">
                <div className="h-2 ticket-perforation-top" aria-hidden="true" />

                {/* Subtle architectural civic building line-drawing backdrop */}
                <div className="relative px-5 sm:px-7 pt-4 pb-5 border-b border-[var(--rule-hairline)] overflow-hidden">
                  <SecretariatSkylineSvg className="pointer-events-none select-none w-full h-28 sm:h-36 text-[var(--ink-primary)] opacity-[0.18] dark:opacity-[0.22] -mb-6" />

                  <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4 pt-2">
                    <div className="space-y-1.5 max-w-2xl">
                      <div className="flex items-center gap-2.5 text-xs text-[var(--ink-muted)]">
                        <span className="font-mono-token font-semibold text-[var(--stamp-vermilion)]">
                          TOKEN 001
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>PUBLIC SERVICE INFORMATION DESK</span>
                      </div>
                      <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--ink-primary)] leading-tight text-balance">
                        Token 001 — Tell us what public service you need
                      </h1>
                      {history.length === 0 && (
                        <p className="text-sm text-[var(--ink-muted)] leading-relaxed max-w-prose">
                          Ask for application steps, build a personal document checklist, check basic eligibility rules, view a simulated tracking status, or draft a grievance for CPGRAMS. Do not enter real Aadhaar numbers, PANs, or OTPs.
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
                      <RubberStamp text="VERIFY ON OFFICIAL PORTAL" tone="slate" />
                      <button
                        type="button"
                        onClick={() => setActiveView("help")}
                        className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)] underline underline-offset-2"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>View all 15 guides &amp; portals</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Tear-off Suggested Prompt Tabs (shown prominently on initial screen) */}
                {history.length === 0 && (
                  <div className="px-5 sm:px-7 py-4 bg-[var(--paper-bg)]/60">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="font-mono-token text-[11px] text-[var(--ink-muted)]">
                        TEAR-OFF QUICK REQUESTS
                      </span>
                      <span className="text-[11px] text-[var(--ink-muted)]">
                        Click any tab to open a token
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
                      {TEAR_OFF_PROMPTS.map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          disabled={isSending}
                          onClick={() => void sendMessage(tab.label, tab.service)}
                          className="group text-left border border-dashed border-[var(--rule-hairline)] hover:border-[var(--stamp-vermilion)] bg-[var(--paper-card)] hover:bg-[var(--paper-well)]/60 rounded px-3.5 py-2.5 transition-colors disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[var(--stamp-vermilion)]"
                        >
                          <div className="font-mono-token text-[10px] text-[var(--stamp-vermilion)] font-semibold">
                            {tab.code}
                          </div>
                          <div className="text-xs font-medium text-[var(--ink-primary)] mt-0.5 leading-snug">
                            {tab.label}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="h-2 ticket-perforation-bottom" aria-hidden="true" />
              </div>

              {/* Three Visual Civic Service Highlights when conversation is empty */}
              {history.length === 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="border border-[var(--rule-hairline)] bg-[var(--paper-card)] rounded-md p-4 flex flex-col gap-2">
                    <ServicePavilionStripSvg
                      variant="counter"
                      className="w-full h-20 text-[var(--ink-primary)]"
                    />
                    <div className="font-display text-sm font-semibold text-[var(--ink-primary)]">
                      Application &amp; Document Guides
                    </div>
                    <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                      Step-by-step instructions and interactive checklists for passports, PAN, Aadhaar, licences, and state certificates.
                    </p>
                  </div>
                  <div className="border border-[var(--rule-hairline)] bg-[var(--paper-card)] rounded-md p-4 flex flex-col gap-2">
                    <ServicePavilionStripSvg
                      variant="records"
                      className="w-full h-20 text-[var(--ink-primary)]"
                    />
                    <div className="font-display text-sm font-semibold text-[var(--ink-primary)]">
                      Simulated Status &amp; Grievances
                    </div>
                    <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                      Test deterministic demo tracking with a reference ID or generate a structured grievance letter ready for CPGRAMS.
                    </p>
                  </div>
                  <div className="border border-[var(--rule-hairline)] bg-[var(--paper-card)] rounded-md p-4 flex flex-col gap-2">
                    <ServicePavilionStripSvg
                      variant="shield"
                      className="w-full h-20 text-[var(--ink-primary)]"
                    />
                    <div className="font-display text-sm font-semibold text-[var(--ink-primary)]">
                      Scam &amp; Privacy Guardrails
                    </div>
                    <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                      Masks sensitive IDs automatically and surfaces immediate 1930 / 112 / 1947 help if an OTP scam is reported.
                    </p>
                  </div>
                </div>
              )}

              {/* Conversation Token Slips */}
              {history.length > 0 && (
                <div className="space-y-4" aria-live="polite">
                  {history.map((entry) => (
                    <TokenSlipCard
                      key={entry.id}
                      entry={entry}
                      checklist={checklist}
                      onToggleChecklistByLabel={handleToggleChecklistByLabel}
                      feedback={feedbackMap[entry.id]}
                      onVote={handleVote}
                      onToast={showToast}
                    />
                  ))}
                </div>
              )}

              {/* Ticking Token Counter Typing Indicator */}
              {isSending && (
                <div
                  role="status"
                  aria-label="Issuing next service token"
                  className="border border-[var(--rule-hairline)] bg-[var(--paper-card)] rounded-md px-5 py-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono-token text-xs font-semibold px-2.5 py-1 rounded border border-[var(--stamp-vermilion)] text-[var(--stamp-vermilion)] animate-token-tick">
                      {nextTokenNumber}
                    </span>
                    <span className="text-sm text-[var(--ink-muted)]">
                      Preparing your civic counter slip...
                    </span>
                  </div>
                  <span className="font-mono-token text-xs text-[var(--ink-muted)]">
                    PLEASE WAIT
                  </span>
                </div>
              )}

              <div ref={bottomAnchorRef} />

              {/* Composer (sticky on md+ desktop; normal flow on mobile so sticky cap stays <=15%) */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendMessage();
                }}
                className="md:sticky md:bottom-3 z-20 border border-[var(--rule-hairline)] bg-[var(--paper-card)] rounded-md p-3 sm:p-4 shadow-sm"
              >
                {activeServiceMeta && (
                  <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[var(--rule-hairline)] text-xs">
                    <span className="text-[var(--ink-muted)]">
                      Active Counter:{" "}
                      <strong className="text-[var(--ink-primary)]">
                        {activeServiceMeta.label}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedService("")}
                      className="text-[var(--stamp-vermilion)] hover:underline text-xs"
                    >
                      Clear desk filter
                    </button>
                  </div>
                )}

                <div className="flex items-end gap-2.5">
                  <textarea
                    ref={inputRef}
                    rows={2}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask about a service, document checklist, eligibility, reference tracking (simulated), or drafting a grievance..."
                    aria-label="Ask Seva Desk a question"
                    className="flex-1 min-w-0 resize-none text-sm bg-[var(--paper-bg)] border border-[var(--rule-hairline)] rounded-md px-3.5 py-2.5 text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--stamp-vermilion)]"
                  />

                  <div className="flex items-center gap-2 shrink-0">
                    {speechSupported && (
                      <button
                        type="button"
                        onClick={toggleVoiceInput}
                        aria-label={isListening ? "Stop voice input" : "Start voice input"}
                        aria-pressed={isListening}
                        title={isListening ? "Listening — click to stop" : "Speak your query"}
                        className={`p-2.5 rounded-md border transition-colors ${
                          isListening
                            ? "bg-[var(--stamp-vermilion)] text-white border-[var(--stamp-vermilion)]"
                            : "border-[var(--rule-hairline)] bg-[var(--paper-bg)] text-[var(--ink-primary)] hover:bg-[var(--paper-well)]"
                        }`}
                      >
                        {isListening ? (
                          <MicOff className="w-4 h-4" />
                        ) : (
                          <Mic className="w-4 h-4" />
                        )}
                      </button>
                    )}

                    <button
                      type="submit"
                      disabled={isSending || !inputText.trim()}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[var(--ink-primary)] text-[var(--paper-card)] text-xs font-semibold hover:opacity-90 disabled:opacity-45 transition-opacity whitespace-nowrap shrink-0"
                    >
                      <span>Issue Token</span>
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--ink-muted)]">
                  <span>
                    <FileCheck2 className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />
                    Never share real Aadhaar numbers, PANs, or OTPs.
                  </span>
                  <span>Press Enter to submit · Shift+Enter for new line</span>
                </div>
              </form>
            </section>
          </div>
        )}
      </main>

      {/* Error Toast */}
      {toastMessage && (
        <div
          role="alert"
          className="fixed bottom-5 right-5 z-50 max-w-sm border border-[#991B1B] bg-[#FEF2F2] dark:bg-[#2A1215] text-[#450A0A] dark:text-[#FEE2E2] rounded-md px-4 py-3 shadow-lg flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 text-[#991B1B] dark:text-[#FCA5A5] shrink-0 mt-0.5" />
          <p className="text-xs leading-relaxed flex-1">{toastMessage}</p>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="p-0.5 hover:opacity-75"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
