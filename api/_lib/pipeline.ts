import { CHAT_MODEL, DEMO_SOURCE_LABEL } from "./config.js";
import { getContactsByTopic } from "./contacts.js";
import { callGroqChat, GroqApiError, type GroqMessage } from "./groq.js";
import { getArticleByService, retrieveTopChunks, type RetrievedChunk } from "./kb.js";
import { maskSensitiveData } from "./privacy.js";
import { evaluateSafety } from "./safety.js";
import {
  runServerTool,
  SERVICE_TOOL_DEFINITIONS,
  type GrievanceDraftResult,
  type SimulatedTrackingResult,
  type ToolExecutionResult,
} from "./tools.js";

export type IntentType =
  | "service_info"
  | "documents_checklist"
  | "eligibility"
  | "application_status"
  | "grievance"
  | "fraud_report"
  | "out_of_scope";

export interface HistoryTurn {
  role: "user" | "assistant";
  content: string;
}

export interface ChatRequestInput {
  message: string;
  service?: string;
  state?: string;
  language?: string;
  history?: HistoryTurn[];
}

export interface InterpretResult {
  intent: IntentType;
  service: string | null;
  state: string | null;
  confidence: number;
  needs_clarification: boolean;
  missing_info: string[];
}

export interface AnswerPayload {
  summary: string;
  steps: string[];
  documents: string[];
  eligibility_note: string;
  where_to_apply: Array<{ label: string; url: string }>;
  warnings: string[];
  when_to_escalate: string;
  sources: Array<{ title: string; date: string }>;
}

export interface ChatResponsePayload {
  kind: "answer" | "clarification" | "escalation" | "blocked" | "out_of_scope";
  privacyNotice: string | null;
  maskedTypes: string[];
  intent?: IntentType;
  service?: string | null;
  clarifyingQuestion?: string;
  escalation?: {
    type: "fraud_escalation" | "emergency_escalation" | "aadhaar_misuse_escalation";
    title: string;
    reason: string;
    steps: string[];
    helplines: Array<{ label: string; value: string; url?: string }>;
  };
  blockedReason?: string;
  answer?: AnswerPayload;
  simulatedTracking?: SimulatedTrackingResult | null;
  grievanceDraft?: GrievanceDraftResult | null;
  usedTools?: string[];
  toolErrors?: string[];
  moderationLayer?: "rules_only" | "rules_plus_model";
}

const VALID_INTENTS: IntentType[] = [
  "service_info",
  "documents_checklist",
  "eligibility",
  "application_status",
  "grievance",
  "fraud_report",
  "out_of_scope",
];

function heuristicInterpret(
  maskedMessage: string,
  selectorService?: string,
  selectorState?: string
): InterpretResult {
  const lower = maskedMessage.toLowerCase();

  // Detect obvious vague queries with no service context
  const wordCount = lower.replace(/[^a-z0-9\s]/g, " ").trim().split(/\s+/).filter(Boolean).length;
  const vaguePhrases = [
    "not working",
    "it is not working",
    "it's not working",
    "help me",
    "error",
    "problem",
    "issue",
    "failed",
    "stuck",
  ];
  const isVague = wordCount <= 5 && vaguePhrases.some((p) => lower.includes(p)) && !selectorService;

  let service: string | null = selectorService || null;
  if (!service) {
    if (/aadhaar|aadhar|uidai/i.test(lower)) service = "aadhaar";
    else if (/\bpan\b|income tax/i.test(lower)) service = "pan";
    else if (/passport|psk|popsk/i.test(lower)) service = "passport";
    else if (/driv|licen[cs]e|\bdl\b|\bll\b|parivahan|rto/i.test(lower)) service = "driving_licence";
    else if (/voter|epic|election|form\s*6|form\s*8/i.test(lower)) service = "voter_id";
    else if (/ration|pds|nfsa/i.test(lower)) service = "ration_card";
    else if (/birth\s*certificate/i.test(lower)) service = "birth_certificate";
    else if (/income\s*certificate/i.test(lower)) service = "income_certificate";
    else if (/domicile|residence\s*certificate/i.test(lower)) service = "domicile_certificate";
    else if (/epf|epfo|uan|\bpf\b/i.test(lower)) service = "epf_uan";
    else if (/scholarship|nsp|otr/i.test(lower)) service = "scholarships";
    else if (/digilocker|umang/i.test(lower)) service = "digilocker_umang";
    else if (/grievance|cpgrams|pgportal|complaint/i.test(lower)) service = "grievance";
    else if (/fraud|scam|otp|cyber|fake\s+site|agent/i.test(lower)) service = "cyber_fraud";
  }

  let intent: IntentType = "service_info";
  if (/track|status|ref(?:erence)?\s*(?:id|no|number)?/i.test(lower)) {
    intent = "application_status";
  } else if (/eligib|qualif|age|can i apply|can i register|am i able/i.test(lower)) {
    intent = "eligibility";
  } else if (/document|checklist|papers|proof|what do i need/i.test(lower)) {
    intent = "documents_checklist";
  } else if (/grievance|draft.*complaint|complaint.*letter|delayed|delay/i.test(lower)) {
    intent = "grievance";
  } else if (/fraud|scam|otp|cyber/i.test(lower)) {
    intent = "fraud_report";
  } else if (
    !service &&
    /\b(poem|cricket|recipe|movie|song|joke|weather|coding|python|math|homework|stock)\b/i.test(lower)
  ) {
    intent = "out_of_scope";
  }

  if (isVague) {
    return {
      intent: "service_info",
      service: null,
      state: selectorState || null,
      confidence: 0.4,
      needs_clarification: true,
      missing_info: ["which public service or portal is not working"],
    };
  }

  if (intent === "application_status" && !/\b[a-z0-9]{2,10}[-/]?\d{2,10}\b/i.test(maskedMessage)) {
    return {
      intent,
      service,
      state: selectorState || null,
      confidence: 0.7,
      needs_clarification: true,
      missing_info: ["application reference ID"],
    };
  }

  return {
    intent,
    service,
    state: selectorState || null,
    confidence: service ? 0.8 : 0.6,
    needs_clarification: false,
    missing_info: [],
  };
}

function extractJsonObject(raw: string): unknown {
  const trimmed = raw.trim();
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    return JSON.parse(unfenced);
  } catch {
    const start = unfenced.indexOf("{");
    const end = unfenced.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(unfenced.slice(start, end + 1));
    }
    throw new SyntaxError("No valid JSON object found in model output");
  }
}

async function interpretUserQuery(
  maskedMessage: string,
  maskedHistory: HistoryTurn[],
  selectorService?: string,
  selectorState?: string
): Promise<InterpretResult> {
  const heuristic = heuristicInterpret(maskedMessage, selectorService, selectorState);

  const systemPrompt = `You are the query understanding module for "Seva Desk" (an Indian public services assistant).
Analyze the user's request and optional context, and return ONLY a single valid JSON object (no markdown, no explanation) matching this exact schema:
{
  "intent": "service_info" | "documents_checklist" | "eligibility" | "application_status" | "grievance" | "fraud_report" | "out_of_scope",
  "service": string | null,
  "state": string | null,
  "confidence": number,
  "needs_clarification": boolean,
  "missing_info": string[]
}

Allowed service identifiers when applicable:
aadhaar, pan, passport, driving_licence, voter_id, ration_card, birth_certificate, income_certificate, domicile_certificate, epf_uan, scholarships, digilocker_umang, grievance, cyber_fraud, avoid_fake_sites.

Rules:
- If the request is unrelated to Indian public services, documents, citizen schemes, tracking, grievances, or cyber/agent safety (e.g. poems, cricket, coding, recipes), set intent to "out_of_scope" and needs_clarification to false.
- Set needs_clarification to true ONLY when essential context is missing and cannot be answered without it (for example: "it's not working" with no service mentioned, or "track my application" with NO reference ID).
- For application_status, if the user already provided an alphanumeric reference ID (such as AB12345), set needs_clarification to false even if the service name is not stated.
- Do NOT set needs_clarification to true when the user gives enough context (e.g. "I'm 17, can I register as a voter?" has intent "eligibility", service "voter_id", needs_clarification false; "How do I renew my passport?" has intent "service_info", service "passport", needs_clarification false).
- Selected counter chip (if any): ${selectorService || "none"}. Selected state/UT: ${selectorState || "none"}.`;

  const messages: GroqMessage[] = [
    { role: "system", content: systemPrompt },
    ...maskedHistory.slice(-4).map((h) => ({ role: h.role, content: h.content })),
    { role: "user", content: maskedMessage },
  ];

  try {
    const res = await callGroqChat({
      model: CHAT_MODEL,
      messages,
      temperature: 0,
      maxTokens: 1024,
      timeoutMs: 15000,
    });

    const content = res.choices[0]?.message?.content?.trim();
    if (!content) return heuristic;
    const parsed = extractJsonObject(content) as Partial<InterpretResult>;

    if (!parsed.intent || !VALID_INTENTS.includes(parsed.intent)) {
      return heuristic;
    }

    const hasRefId = /\b[A-Z0-9]{1,8}[-/]?\d{2,10}\b/i.test(maskedMessage);
    const needsClarification =
      parsed.intent === "application_status" && hasRefId
        ? false
        : Boolean(parsed.needs_clarification);

    return {
      intent: parsed.intent,
      service: typeof parsed.service === "string" && parsed.service ? parsed.service : selectorService || heuristic.service,
      state: typeof parsed.state === "string" && parsed.state ? parsed.state : selectorState || null,
      confidence: typeof parsed.confidence === "number" ? Math.max(0, Math.min(1, parsed.confidence)) : 0.75,
      needs_clarification: needsClarification,
      missing_info: needsClarification && Array.isArray(parsed.missing_info) ? parsed.missing_info.map(String) : [],
    };
  } catch (err) {
    if (err instanceof GroqApiError) {
      throw err;
    }
    return heuristic;
  }
}

function buildClarifyingQuestion(interpret: InterpretResult): string {
  const missing = interpret.missing_info.join(" ").toLowerCase();
  if (interpret.intent === "application_status" || missing.includes("reference")) {
    return "What is your application reference ID (for example, AB12345) so I can check a simulated demo status?";
  }
  if (missing.includes("service") || !interpret.service) {
    return "Which public service or official portal are you having trouble with (for example, Passport Seva, Aadhaar, PAN, Parivahan, or Voter ID)?";
  }
  return `Could you briefly share ${interpret.missing_info[0] || "which specific step or service you need help with"}?`;
}

function extractUrlsFromText(chunks: RetrievedChunk[], toolResults: ToolExecutionResult[]): Array<{ label: string; url: string }> {
  const map = new Map<string, string>();
  for (const c of chunks) {
    if (c.officialPortal) {
      map.set(c.officialPortal, c.title.split("—")[0].trim() + " Official Portal");
    }
  }
  for (const tr of toolResults) {
    if ("officialPortal" in tr && tr.officialPortal) {
      map.set(tr.officialPortal, "Official Portal");
    }
    if (tr.tool === "draft_grievance") {
      map.set(tr.portalUrl, tr.portalLabel);
    }
    if (tr.tool === "get_contacts") {
      for (const e of tr.entries) {
        if (e.url) map.set(e.url, e.label);
      }
    }
  }
  return Array.from(map.entries()).map(([url, label]) => ({ label, url }));
}

async function runToolCallingStep(
  maskedMessage: string,
  interpret: InterpretResult,
  chunks: RetrievedChunk[],
  preferredLanguage?: string
): Promise<{ toolResults: ToolExecutionResult[]; toolErrors: string[] }> {
  const toolResults: ToolExecutionResult[] = [];
  const toolErrors: string[] = [];

  const contextSummary = chunks
    .map((c) => `[${c.title}] (${c.officialPortal}): ${c.text}`)
    .join("\n\n");

  const systemPrompt = `You are the server-side tool dispatcher for Seva Desk.
Given the interpreted citizen intent (${interpret.intent}), service (${interpret.service || "unknown"}), state (${interpret.state || "unspecified"}), and language (${preferredLanguage || "auto"}), decide if any server tools should be called right now.
Available tools:
- get_document_checklist(service, applicant_type): call when user asks about documents or how to apply/renew.
- check_basic_eligibility(service, age, resident_state): call when user asks about eligibility, age rules, or "can I apply/register".
- track_application(reference_id): call ONLY when user gives a reference/application ID to track (SIMULATED demo status).
- draft_grievance(department, issue, date): call when user wants to file/draft a complaint or grievance about a delay/issue.
- get_contacts(topic): call when official portals or helplines are needed.

Call relevant tools concisely. Do NOT fabricate personal numbers.`;

  const messages: GroqMessage[] = [
    { role: "system", content: systemPrompt },
    {
      role: "user",
      content: `User message: ${maskedMessage}\n\nRetrieved knowledge snippets:\n${contextSummary || "None"}`,
    },
  ];

  try {
    const first = await callGroqChat({
      model: CHAT_MODEL,
      messages,
      temperature: 0,
      maxTokens: 1024,
      timeoutMs: 15000,
      tools: SERVICE_TOOL_DEFINITIONS,
      toolChoice: "auto",
    });

    const toolCalls = first.choices[0]?.message?.tool_calls;
    if (toolCalls && toolCalls.length > 0) {
      for (const tc of toolCalls.slice(0, 4)) {
        try {
          const args = tc.function.arguments ? (JSON.parse(tc.function.arguments) as Record<string, unknown>) : {};
          const res = runServerTool(tc.function.name, args);
          toolResults.push(res);
        } catch (err) {
          toolErrors.push(
            `Tool '${tc.function.name}' could not run cleanly (${err instanceof Error ? err.message : "invalid arguments"}).`
          );
        }
      }
    }
  } catch (err) {
    if (err instanceof GroqApiError) {
      throw err;
    }
    // Non-API tool dispatch issue: record error and continue with deterministic backup
    toolErrors.push(
      err instanceof Error ? `Tool routing fallback used (${err.message}).` : "Tool routing fallback used."
    );
  }

  // Deterministic safety net so critical tests/flows always invoke the right server tool if the LLM skipped it
  const hasTool = (name: ToolExecutionResult["tool"]) => toolResults.some((t) => t.tool === name);

  if (interpret.intent === "eligibility" && !hasTool("check_basic_eligibility") && interpret.service) {
    const ageMatch = maskedMessage.match(/\b(\d{1,2})\b/);
    const age = ageMatch ? Number(ageMatch[1]) : undefined;
    toolResults.push(runServerTool("check_basic_eligibility", { service: interpret.service, age, resident_state: interpret.state || undefined }));
  }

  if (interpret.intent === "application_status" && !hasTool("track_application")) {
    const refMatch = maskedMessage.match(/\b([A-Z]{1,6}[-/]?\d{3,10}|[A-Z0-9]{5,14})\b/i);
    if (refMatch) {
      toolResults.push(runServerTool("track_application", { reference_id: refMatch[1] }));
    }
  }

  if (interpret.intent === "grievance" && !hasTool("draft_grievance")) {
    toolResults.push(
      runServerTool("draft_grievance", {
        department: interpret.service ? interpret.service.replace(/_/g, " ") : "Public Service Department",
        issue: maskedMessage,
      })
    );
  }

  if (
    (interpret.intent === "documents_checklist" || interpret.intent === "service_info") &&
    interpret.service &&
    !hasTool("get_document_checklist")
  ) {
    const isRenewal = /renew|reissue/i.test(maskedMessage);
    toolResults.push(
      runServerTool("get_document_checklist", {
        service: interpret.service,
        applicant_type: isRenewal ? "renewal" : "new",
      })
    );
  }

  return { toolResults, toolErrors };
}

function validateAndNormalizeAnswer(
  raw: unknown,
  chunks: RetrievedChunk[],
  toolResults: ToolExecutionResult[]
): AnswerPayload {
  const obj = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};

  const fallbackPortals = extractUrlsFromText(chunks, toolResults);
  if (fallbackPortals.length === 0) {
    fallbackPortals.push({ label: "UMANG Official Portal", url: "https://web.umang.gov.in" });
  }

  const uniqueSourcesMap = new Map<string, { title: string; date: string }>();
  for (const c of chunks) {
    uniqueSourcesMap.set(c.articleId, {
      title: `${c.title} — ${c.sourceLabel}`,
      date: c.updated,
    });
  }
  if (uniqueSourcesMap.size === 0) {
    uniqueSourcesMap.set("demo", { title: DEMO_SOURCE_LABEL, date: "2026-10-01" });
  }

  const checklistTool = toolResults.find((t) => t.tool === "get_document_checklist");
  const eligibilityTool = toolResults.find((t) => t.tool === "check_basic_eligibility");
  const trackingTool = toolResults.find((t) => t.tool === "track_application");

  const summary =
    typeof obj.summary === "string" && obj.summary.trim()
      ? obj.summary.trim()
      : trackingTool
      ? `${trackingTool.label}: Reference ${trackingTool.referenceId} is currently shown at stage "${trackingTool.stage}".`
      : eligibilityTool
      ? eligibilityTool.summary
      : chunks[0]?.text.split("\n")[0] ||
        "Here is general public service guidance based on our sample guide. Always confirm details on the official portal.";

  const steps = Array.isArray(obj.steps)
    ? obj.steps.map(String).map((s) => s.trim()).filter(Boolean)
    : [];

  let documents = Array.isArray(obj.documents)
    ? obj.documents.map(String).map((s) => s.trim()).filter(Boolean)
    : [];
  if (documents.length === 0 && checklistTool && checklistTool.tool === "get_document_checklist") {
    documents = checklistTool.items;
  }

  const eligibility_note =
    typeof obj.eligibility_note === "string" && obj.eligibility_note.trim()
      ? obj.eligibility_note.trim()
      : eligibilityTool && eligibilityTool.tool === "check_basic_eligibility"
      ? `${eligibilityTool.summary} ${eligibilityTool.details} ${eligibilityTool.confirmNote}`
      : "";

  let where_to_apply: Array<{ label: string; url: string }> = [];
  if (Array.isArray(obj.where_to_apply)) {
    where_to_apply = obj.where_to_apply
      .filter((w): w is { label: string; url: string } => Boolean(w && typeof w === "object"))
      .map((w) => ({
        label: String((w as { label?: unknown }).label || "Official Portal"),
        url: String((w as { url?: unknown }).url || ""),
      }))
      .filter((w) => w.url.startsWith("https://"));
  }
  if (where_to_apply.length === 0) {
    where_to_apply = fallbackPortals;
  }

  const warnings = Array.isArray(obj.warnings)
    ? obj.warnings.map(String).map((s) => s.trim()).filter(Boolean)
    : [];
  if (warnings.length === 0) {
    warnings.push(
      "Fees, processing times, and state-specific rules vary—always confirm on the official .gov.in portal before paying or submitting."
    );
  }

  const when_to_escalate =
    typeof obj.when_to_escalate === "string" && obj.when_to_escalate.trim()
      ? obj.when_to_escalate.trim()
      : "For suspected OTP/payment fraud call 1930 (cybercrime.gov.in); for Aadhaar misuse call 1947; for immediate emergencies call 112.";

  const sources = Array.from(uniqueSourcesMap.values());

  return {
    summary,
    steps,
    documents,
    eligibility_note,
    where_to_apply,
    warnings,
    when_to_escalate,
    sources,
  };
}

export async function runChatPipeline(input: ChatRequestInput): Promise<ChatResponsePayload> {
  const rawMessage = (input.message || "").trim();
  const safeHistory = Array.isArray(input.history) ? input.history.slice(-6) : [];

  // Step 1: PRIVACY MASK before anything touches a model
  const privacy = maskSensitiveData(rawMessage);
  const maskedHistory: HistoryTurn[] = safeHistory.map((h) => ({
    role: h.role === "assistant" ? "assistant" : "user",
    content: maskSensitiveData(String(h.content || "")).maskedText,
  }));

  // Step 2: SAFETY (deterministic rules + escalation cards with zero model call + 2s MODERATION_MODEL)
  const safety = await evaluateSafety(privacy.maskedText);

  if (safety.outcome === "blocked") {
    return {
      kind: "blocked",
      privacyNotice: privacy.notice,
      maskedTypes: privacy.maskedTypes,
      blockedReason:
        safety.reason ||
        "This request cannot be fulfilled. Seva Desk only provides lawful general guidance on Indian public services.",
      moderationLayer: safety.moderationLayerUsed,
    };
  }

  if (
    safety.outcome === "fraud_escalation" ||
    safety.outcome === "emergency_escalation" ||
    safety.outcome === "aadhaar_misuse_escalation"
  ) {
    return {
      kind: "escalation",
      privacyNotice: privacy.notice,
      maskedTypes: privacy.maskedTypes,
      escalation: {
        type: safety.outcome,
        title: safety.escalationTitle || "Urgent Safety Guidance",
        reason: safety.reason || "",
        steps: safety.escalationSteps || [],
        helplines: safety.helplines || [],
      },
      moderationLayer: safety.moderationLayerUsed,
    };
  }

  // Step 3: INTERPRET
  const interpret = await interpretUserQuery(
    privacy.maskedText,
    maskedHistory,
    input.service,
    input.state
  );

  // Out-of-scope polite refusal
  if (interpret.intent === "out_of_scope") {
    return {
      kind: "out_of_scope",
      privacyNotice: privacy.notice,
      maskedTypes: privacy.maskedTypes,
      intent: "out_of_scope",
      service: null,
      answer: {
        summary:
          "I am Seva Desk, an assistant specifically for Indian public services—such as Aadhaar, PAN, Passport, Driving Licence, Voter ID, Ration Card, state certificates, EPF/UAN, scholarships, simulated application tracking, grievance drafting, and cyber fraud reporting. I cannot help with general creative writing or topics outside citizen services.",
        steps: [
          "Select a service counter from the left panel or ask about how to apply for a public document.",
          "You can also ask me to check basic eligibility, build a document checklist, or draft a CPGRAMS grievance.",
        ],
        documents: [],
        eligibility_note: "",
        where_to_apply: [{ label: "UMANG Official Portal", url: "https://web.umang.gov.in" }],
        warnings: ["Demo assistant. Not an official government service."],
        when_to_escalate: "Emergency: 112 · Cyber Fraud: 1930 · UIDAI Aadhaar Helpline: 1947.",
        sources: [{ title: DEMO_SOURCE_LABEL, date: "2026-10-01" }],
      },
      moderationLayer: safety.moderationLayerUsed,
    };
  }

  // Step 4: Clarifying question if essential info is missing
  if (interpret.needs_clarification) {
    return {
      kind: "clarification",
      privacyNotice: privacy.notice,
      maskedTypes: privacy.maskedTypes,
      intent: interpret.intent,
      service: interpret.service,
      clarifyingQuestion: buildClarifyingQuestion(interpret),
      moderationLayer: safety.moderationLayerUsed,
    };
  }

  // Step 5: RETRIEVE top 4 chunks (keep chunks above 40% of top chunk score for clean source attribution)
  const rawChunks = retrieveTopChunks(privacy.maskedText, interpret.service || undefined, 4);
  const topScore = rawChunks[0]?.score ?? 0;
  const chunks = rawChunks.filter((c) => c.score >= topScore * 0.4);

  const isToolFirstIntent =
    interpret.intent === "application_status" || interpret.intent === "grievance";

  if (chunks.length === 0 && !isToolFirstIntent) {
    const fallbackArticle = interpret.service ? getArticleByService(interpret.service) : undefined;
    const contacts = getContactsByTopic(interpret.service || privacy.maskedText);
    const portals = contacts
      .filter((c) => c.url)
      .map((c) => ({ label: c.label, url: c.url! }));
    if (fallbackArticle) {
      portals.unshift({ label: fallbackArticle.title, url: fallbackArticle.officialPortal });
    }

    return {
      kind: "answer",
      privacyNotice: privacy.notice,
      maskedTypes: privacy.maskedTypes,
      intent: interpret.intent,
      service: interpret.service,
      answer: {
        summary:
          "That specific question is not covered in the Seva Desk sample knowledge base. To avoid guessing rules or procedures, please check the official portal directly or visit your nearest Common Service Centre / district office.",
        steps: [
          "Visit the relevant official .gov.in portal below for authoritative instructions.",
          "For in-person assistance with forms or verification, visit your nearest Common Service Centre / district office.",
        ],
        documents: [],
        eligibility_note: "",
        where_to_apply:
          portals.length > 0
            ? portals
            : [{ label: "UMANG Official Portal", url: "https://web.umang.gov.in" }],
        warnings: [
          "Not found in Seva Desk knowledge base. Do not rely on unofficial third-party websites.",
        ],
        when_to_escalate: "Emergency: 112 · Cyber Fraud: 1930 · UIDAI Aadhaar: 1947.",
        sources: [{ title: DEMO_SOURCE_LABEL, date: "2026-10-01" }],
      },
      moderationLayer: safety.moderationLayerUsed,
    };
  }

  // Step 6: FUNCTION CALLING (Groq tool calling + server-side execution)
  const { toolResults, toolErrors } = await runToolCallingStep(
    privacy.maskedText,
    interpret,
    chunks,
    input.language
  );

  const simulatedTracking =
    (toolResults.find((t) => t.tool === "track_application") as SimulatedTrackingResult | undefined) ??
    null;
  const grievanceDraft =
    (toolResults.find((t) => t.tool === "draft_grievance") as GrievanceDraftResult | undefined) ??
    null;

  // Step 7: ANSWER — second Groq call synthesizing strictly from retrieved chunks and tool results
  const languageDirective =
    input.language && input.language !== "auto" && input.language !== "English"
      ? `Write all user-facing prose fields (summary, steps, documents, eligibility_note, warnings, when_to_escalate) in ${input.language}.`
      : `Reply in the same language the user wrote in (e.g., if Hindi, Kannada, or another Indian language, reply in that language; otherwise clear Indian English).`;

  const answerSystemPrompt = `You are "Seva Desk", a helpful, accurate Indian civic service counter guide.
CRITICAL GROUNDING RULES:
1. Answer ONLY from the Retrieved Knowledge Chunks and Server Tool Results provided below. Do NOT invent rules, fees, exact processing times, deadlines, or legal advice.
2. Explicitly note that fees, timelines, and state rules vary and must be confirmed on the official portal.
3. Never claim to be an official government service.
4. If Simulated Application Tracking was returned, explicitly state it is a SIMULATED demo status.
5. ${languageDirective}
6. Return STRICT JSON ONLY matching this exact schema:
{
  "summary": "2-3 sentence clear summary",
  "steps": ["numbered step without prefix", "..."],
  "documents": ["document item", "..."],
  "eligibility_note": "concise eligibility note or empty string if not applicable",
  "where_to_apply": [{"label": "Portal Name", "url": "https://..."}],
  "warnings": ["warning or verification note", "..."],
  "when_to_escalate": "short escalation guidance with official helpline numbers",
  "sources": [{"title": "Source title", "date": "YYYY-MM-DD"}]
}`;

  const groundingContext = {
    userQuery: privacy.maskedText,
    selectedState: interpret.state || input.state || null,
    intent: interpret.intent,
    retrievedChunks: chunks.map((c) => ({
      title: c.title,
      officialPortal: c.officialPortal,
      sourceLabel: c.sourceLabel,
      updated: c.updated,
      text: c.text,
    })),
    toolResults,
  };

  let answerPayload: AnswerPayload;
  try {
    const answerRes = await callGroqChat({
      model: CHAT_MODEL,
      messages: [
        { role: "system", content: answerSystemPrompt },
        { role: "user", content: JSON.stringify(groundingContext) },
      ],
      temperature: 0.15,
      maxTokens: 2400,
      timeoutMs: 20000,
    });

    const content = answerRes.choices[0]?.message?.content?.trim();
    const parsed = content ? extractJsonObject(content) : {};
    answerPayload = validateAndNormalizeAnswer(parsed, chunks, toolResults);
  } catch (err) {
    if (err instanceof GroqApiError) {
      throw err;
    }
    answerPayload = validateAndNormalizeAnswer({}, chunks, toolResults);
  }

  return {
    kind: "answer",
    privacyNotice: privacy.notice,
    maskedTypes: privacy.maskedTypes,
    intent: interpret.intent,
    service: interpret.service,
    answer: answerPayload,
    simulatedTracking,
    grievanceDraft,
    usedTools: toolResults.map((t) => t.tool),
    toolErrors,
    moderationLayer: safety.moderationLayerUsed,
  };
}
