export type CounterServiceId =
  | "aadhaar"
  | "pan"
  | "passport"
  | "driving_licence"
  | "voter_id"
  | "ration_card"
  | "certificates"
  | "epf_uan"
  | "scholarships"
  | "grievance"
  | "cyber_fraud";

export interface CounterServiceMeta {
  id: CounterServiceId;
  label: string;
  shortDesc: string;
  portalUrl: string;
  kbServiceId: string;
  starterPrompt: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
  source?: string;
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

export interface SimulatedTrackingData {
  simulated: true;
  label: string;
  referenceId: string;
  stage: string;
  stageIndex: number;
  totalStages: number;
  lastUpdatedNote: string;
  nextAction: string;
  disclaimer: string;
}

export interface GrievanceDraftData {
  department: string;
  subject: string;
  body: string;
  detailsToAttach: string[];
  portalUrl: string;
  portalLabel: string;
}

export interface ChatResponsePayload {
  kind: "answer" | "clarification" | "escalation" | "blocked" | "out_of_scope";
  privacyNotice: string | null;
  maskedTypes: string[];
  intent?: string;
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
  simulatedTracking?: SimulatedTrackingData | null;
  grievanceDraft?: GrievanceDraftData | null;
  usedTools?: string[];
  toolErrors?: string[];
  moderationLayer?: "rules_only" | "rules_plus_model";
}

export interface ConversationEntry {
  id: string;
  tokenNumber: string;
  role: "user" | "assistant";
  userText?: string;
  selectedService?: string;
  payload?: ChatResponsePayload;
  timestamp: string;
}

export type FeedbackVote = "up" | "down";

export interface HealthResponse {
  ok: boolean;
  keyConfigured?: boolean;
  reason?: string;
  models: {
    chat: { model: string; ok: boolean; reason?: string };
    moderation: { model: string; ok: boolean; reason?: string };
  };
  timestamp: string;
}
