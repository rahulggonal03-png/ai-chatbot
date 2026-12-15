import { getContactsByTopic, type ContactEntry } from "./contacts.js";
import type { GroqToolDefinition } from "./groq.js";
import { getArticleByService, KB_ARTICLES } from "./kb.js";

export const SERVICE_TOOL_DEFINITIONS: GroqToolDefinition[] = [
  {
    type: "function",
    function: {
      name: "get_document_checklist",
      description:
        "Returns a structured document checklist from the Seva Desk knowledge base for a given public service and applicant type.",
      parameters: {
        type: "object",
        properties: {
          service: {
            type: "string",
            description:
              "Service identifier such as aadhaar, pan, passport, driving_licence, voter_id, ration_card, birth_certificate, income_certificate, domicile_certificate, epf_uan, scholarships, digilocker_umang, grievance, cyber_fraud.",
          },
          applicant_type: {
            type: "string",
            description: "Applicant context such as new, renewal, correction, minor, student, senior.",
          },
        },
        required: ["service"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "check_basic_eligibility",
      description:
        "Checks simple documented age and residency rules for a public service (rule-based, always advises confirming on the official portal).",
      parameters: {
        type: "object",
        properties: {
          service: {
            type: "string",
            description: "Service identifier such as voter_id, driving_licence, passport, pan, scholarships, epf_uan.",
          },
          age: {
            type: "number",
            description: "Applicant age in years if stated.",
          },
          resident_state: {
            type: "string",
            description: "Indian state or Union Territory if stated.",
          },
        },
        required: ["service"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "track_application",
      description:
        "Returns a SIMULATED deterministic application status computed from a hash of the reference ID (demo only, not real government data).",
      parameters: {
        type: "object",
        properties: {
          reference_id: {
            type: "string",
            description: "Application reference or token ID provided by the user.",
          },
        },
        required: ["reference_id"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "draft_grievance",
      description:
        "Generates a structured public grievance draft (subject, body, details to attach) that the user can copy into CPGRAMS or a department portal.",
      parameters: {
        type: "object",
        properties: {
          department: {
            type: "string",
            description: "Relevant public department or service (e.g., Passport Seva, Revenue/Income Certificate, EPFO, Ration Card).",
          },
          issue: {
            type: "string",
            description: "Brief factual summary of the problem or delay.",
          },
          date: {
            type: "string",
            description: "Date of original application or incident, if known.",
          },
        },
        required: ["department", "issue"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_contacts",
      description:
        "Returns verified official portals and helplines from the Seva Desk allowlisted directory for a topic.",
      parameters: {
        type: "object",
        properties: {
          topic: {
            type: "string",
            description: "Service or topic keyword (e.g., passport, voter_id, cyber_fraud, aadhaar, grievance).",
          },
        },
        required: ["topic"],
      },
    },
  },
];

export interface DocumentChecklistResult {
  tool: "get_document_checklist";
  service: string;
  applicantType: string;
  items: string[];
  officialPortal: string;
  note: string;
}

export interface EligibilityCheckResult {
  tool: "check_basic_eligibility";
  ruleBased: true;
  service: string;
  eligible: boolean | "conditional";
  summary: string;
  details: string;
  confirmNote: string;
  officialPortal: string;
}

export interface SimulatedTrackingResult {
  tool: "track_application";
  simulated: true;
  label: "Simulated demo status";
  referenceId: string;
  stage: string;
  stageIndex: number;
  totalStages: number;
  lastUpdatedNote: string;
  nextAction: string;
  disclaimer: string;
}

export interface GrievanceDraftResult {
  tool: "draft_grievance";
  department: string;
  subject: string;
  body: string;
  detailsToAttach: string[];
  portalUrl: string;
  portalLabel: string;
}

export interface ContactsResult {
  tool: "get_contacts";
  topic: string;
  entries: ContactEntry[];
}

export type ToolExecutionResult =
  | DocumentChecklistResult
  | EligibilityCheckResult
  | SimulatedTrackingResult
  | GrievanceDraftResult
  | ContactsResult;

function normalizeServiceKey(raw?: string): string {
  const s = (raw || "").toLowerCase().trim();
  if (s.includes("aadhaar") || s.includes("aadhar") || s.includes("uid")) return "aadhaar";
  if (s.includes("pan")) return "pan";
  if (s.includes("passport")) return "passport";
  if (s.includes("driv") || s.includes("licen") || s === "dl" || s === "ll") return "driving_licence";
  if (s.includes("voter") || s.includes("epic") || s.includes("elect")) return "voter_id";
  if (s.includes("ration") || s.includes("pds")) return "ration_card";
  if (s.includes("birth")) return "birth_certificate";
  if (s.includes("income")) return "income_certificate";
  if (s.includes("domicile") || s.includes("residen")) return "domicile_certificate";
  if (s.includes("epf") || s.includes("uan") || s.includes("pf")) return "epf_uan";
  if (s.includes("scholar") || s.includes("nsp")) return "scholarships";
  if (s.includes("digi") || s.includes("umang")) return "digilocker_umang";
  if (s.includes("griev") || s.includes("complain") || s.includes("cpgrams")) return "grievance";
  if (s.includes("fraud") || s.includes("scam") || s.includes("cyber") || s.includes("otp")) return "cyber_fraud";
  return s || "general";
}

const SERVICE_CHECKLISTS: Record<string, Record<string, string[]>> = {
  aadhaar: {
    default: [
      "Proof of Identity (Passport, PAN card, Voter ID, or Driving Licence)",
      "Proof of Address (Passport, bank statement, utility bill, or Ration Card)",
      "Proof of Date of Birth (Birth Certificate or Passport, if updating DOB)",
      "Active mobile number (for OTP-based online updates and status alerts)",
    ],
  },
  pan: {
    default: [
      "Proof of Identity (Aadhaar card, Voter ID, Passport, or Driving Licence)",
      "Proof of Address (Aadhaar, utility bill, or bank passbook)",
      "Proof of Date of Birth (Birth Certificate, Matriculation certificate, or Passport)",
      "Recent passport-size colour photographs (for upload/physical routes)",
    ],
  },
  passport: {
    renewal: [
      "Old original Passport (plus self-attested copies of first and last pages)",
      "Current Proof of Address if address has changed (Aadhaar, utility bill, or bank passbook)",
      "Identity proof and ECR/Non-ECR supporting document (such as Class 10+ certificate) if applicable",
      "Appointment confirmation receipt from Passport Seva portal",
    ],
    default: [
      "Proof of Date of Birth (Birth Certificate, Class 10 certificate, or accepted ID)",
      "Proof of Present Address (Aadhaar, Passport, bank passbook, or electricity/water bill)",
      "Proof of Identity (Aadhaar, PAN, or Voter ID)",
      "Supporting document for Non-ECR category if applicable",
    ],
  },
  driving_licence: {
    default: [
      "Proof of Age and Address (Aadhaar, Passport, Birth Certificate, or Voter ID)",
      "Valid Learner's Licence (when applying for a Permanent Driving Licence)",
      "Medical Certificate Form 1A (where required by age or vehicle class)",
      "Passport-size photographs and signature scan (if required by state RTO)",
    ],
  },
  voter_id: {
    default: [
      "Proof of Age / Date of Birth (Birth Certificate, Aadhaar, PAN, Passport, or Class 10 marksheet)",
      "Proof of Ordinary Residence (utility bill, Aadhaar, bank passbook, or rent agreement)",
      "Recent passport-size colour photograph",
    ],
  },
  ration_card: {
    default: [
      "Aadhaar and identity proofs for head of household and listed family members",
      "Proof of Residence within the State/UT",
      "Household income details or declaration (as required by state PDS rules)",
      "Passport-size photographs of head of household",
      "Surrender/deletion certificate (if transferring from an existing ration card)",
    ],
  },
  birth_certificate: {
    default: [
      "Hospital birth report or discharge summary",
      "Parents' identity and address proofs (such as Aadhaar or Passport)",
      "Marriage certificate or declaration (if requested for delayed registration)",
    ],
  },
  income_certificate: {
    default: [
      "Proof of Identity (Aadhaar, Voter ID, or PAN)",
      "Proof of Address in the State/District",
      "Salary slips / Form 16 or local revenue income declaration",
      "Ration card copy (if requested by your state e-District portal)",
    ],
  },
  domicile_certificate: {
    default: [
      "Proof of Identity (Aadhaar, Voter ID, or Passport)",
      "Proof of continuous residence in the State (utility bills, ration card, property receipt, or school certificates)",
      "Birth Certificate or age proof",
      "Self-declaration / residency affidavit if required by state rules",
    ],
  },
  epf_uan: {
    default: [
      "Active Universal Account Number (UAN)",
      "Aadhaar linked to an active mobile number",
      "PAN card details (seeded in UAN KYC)",
      "Bank account passbook or cancelled cheque matching EPFO name",
    ],
  },
  scholarships: {
    default: [
      "One-Time Registration (OTR) / Aadhaar details",
      "Recent academic marksheets and bonafide student certificate",
      "Valid Income Certificate from competent state authority",
      "Caste/Category certificate (if applying under a reserved category scheme)",
      "Aadhaar-seeded active bank account in student's name",
    ],
  },
  grievance: {
    default: [
      "Original application reference or acknowledgement number",
      "Dates of submission and previous follow-ups",
      "Non-sensitive screenshots or PDFs of status pages (redact OTPs/passwords)",
    ],
  },
};

export function executeGetDocumentChecklist(
  serviceInput: string,
  applicantType = "new"
): DocumentChecklistResult {
  const service = normalizeServiceKey(serviceInput);
  const article = getArticleByService(service) ?? KB_ARTICLES[0];
  const group = SERVICE_CHECKLISTS[service];
  const typeKey = applicantType.toLowerCase();

  let items: string[] = [];
  if (group) {
    if (typeKey.includes("renew") && group.renewal) {
      items = group.renewal;
    } else {
      items = group.default;
    }
  } else {
    items = [
      "Proof of Identity (such as Aadhaar, Passport, Voter ID, or PAN)",
      "Proof of Address (such as Aadhaar, Passport, or recent utility bill)",
      "Application acknowledgement or reference details if already submitted",
    ];
  }

  return {
    tool: "get_document_checklist",
    service,
    applicantType,
    items,
    officialPortal: article.officialPortal,
    note: "Document lists vary by state and applicant category. Always confirm the exact list on the official portal before submitting.",
  };
}

export function executeCheckBasicEligibility(
  serviceInput: string,
  age?: number,
  residentState?: string
): EligibilityCheckResult {
  const service = normalizeServiceKey(serviceInput);
  const article = getArticleByService(service);
  const portal = article?.officialPortal ?? "https://web.umang.gov.in";
  const stateNote = residentState ? ` (State noted: ${residentState})` : "";

  if (service === "voter_id") {
    if (typeof age === "number") {
      if (age < 18) {
        return {
          tool: "check_basic_eligibility",
          ruleBased: true,
          service,
          eligible: false,
          summary: `Not yet eligible to register as a voter at age ${age}.`,
          details: `Indian electoral rules require an applicant to be at least 18 years old on the qualifying date to register on the electoral roll (Form 6). Note: 17-year-olds can check ECI's advance application window rules if turning 18 on upcoming qualifying dates.`,
          confirmNote: "Confirm exact qualifying dates and advance registration rules on https://voters.eci.gov.in.",
          officialPortal: "https://voters.eci.gov.in",
        };
      }
      return {
        tool: "check_basic_eligibility",
        ruleBased: true,
        service,
        eligible: true,
        summary: `Age ${age} meets the basic 18+ age requirement for voter registration${stateNote}.`,
        details: "You must also be an Indian citizen and ordinarily resident in the constituency where you apply.",
        confirmNote: "Confirm eligibility and qualifying dates on https://voters.eci.gov.in.",
        officialPortal: "https://voters.eci.gov.in",
      };
    }
    return {
      tool: "check_basic_eligibility",
      ruleBased: true,
      service,
      eligible: "conditional",
      summary: "Voter registration requires age 18+ and Indian citizenship.",
      details: "Applicants must be at least 18 years old on the qualifying date and ordinarily resident in the constituency.",
      confirmNote: "Confirm on https://voters.eci.gov.in.",
      officialPortal: "https://voters.eci.gov.in",
    };
  }

  if (service === "driving_licence") {
    if (typeof age === "number") {
      if (age < 16) {
        return {
          tool: "check_basic_eligibility",
          ruleBased: true,
          service,
          eligible: false,
          summary: `Not eligible for a driving licence at age ${age}.`,
          details: "Under Indian motor vehicle rules, minimum age is generally 18+ for geared/private motor vehicles (or 16+ only for gearless motorcycles up to 50cc with parent/guardian consent).",
          confirmNote: "Confirm vehicle-class age rules on https://parivahan.gov.in.",
          officialPortal: "https://parivahan.gov.in",
        };
      }
      if (age >= 16 && age < 18) {
        return {
          tool: "check_basic_eligibility",
          ruleBased: true,
          service,
          eligible: "conditional",
          summary: `At age ${age}, eligibility is restricted to gearless two-wheelers up to 50cc with guardian consent.`,
          details: "Standard private geared motorcycles and cars generally require age 18+.",
          confirmNote: "Confirm vehicle class rules on https://parivahan.gov.in.",
          officialPortal: "https://parivahan.gov.in",
        };
      }
      return {
        tool: "check_basic_eligibility",
        ruleBased: true,
        service,
        eligible: true,
        summary: `Age ${age} meets the general 18+ minimum age for private non-transport driving licences${stateNote}.`,
        details: "You must first obtain a valid Learner's Licence before taking the permanent driving test.",
        confirmNote: "Confirm state RTO rules and transport-vehicle age requirements on https://parivahan.gov.in.",
        officialPortal: "https://parivahan.gov.in",
      };
    }
    return {
      tool: "check_basic_eligibility",
      ruleBased: true,
      service,
      eligible: "conditional",
      summary: "Driving licence eligibility depends on age and vehicle class (generally 18+, or 16+ for <=50cc gearless with consent).",
      details: "Commercial/transport licences have additional age and experience requirements.",
      confirmNote: "Confirm on https://parivahan.gov.in.",
      officialPortal: "https://parivahan.gov.in",
    };
  }

  if (service === "passport") {
    return {
      tool: "check_basic_eligibility",
      ruleBased: true,
      service,
      eligible: true,
      summary:
        typeof age === "number" && age < 18
          ? `Indian citizens under 18 (age ${age}) can apply for a minor passport with parent/guardian consent.`
          : "All Indian citizens can apply for a passport if they meet identity, address, and verification rules.",
      details: "Minors require parent/guardian consent and annexures as specified by Passport Seva.",
      confirmNote: "Confirm exact minor/adult rules on https://www.passportindia.gov.in.",
      officialPortal: "https://www.passportindia.gov.in",
    };
  }

  if (service === "domicile_certificate") {
    return {
      tool: "check_basic_eligibility",
      ruleBased: true,
      service,
      eligible: "conditional",
      summary: `Domicile certificate eligibility depends on continuous residence rules in ${residentState || "your State/UT"}.`,
      details: "Each State/UT sets its own minimum years of continuous residence or educational/birth criteria.",
      confirmNote: "Confirm your State/UT residency criteria on https://web.umang.gov.in or your state e-District portal.",
      officialPortal: "https://web.umang.gov.in",
    };
  }

  return {
    tool: "check_basic_eligibility",
    ruleBased: true,
    service,
    eligible: "conditional",
    summary: `Basic eligibility for ${service.replace(/_/g, " ")}${stateNote} depends on official scheme/portal criteria.`,
    details:
      typeof age === "number"
        ? `Age ${age} noted. Specific age, income, or residency rules depend on the exact scheme or state workflow.`
        : "Check age, residency, and category criteria before applying.",
    confirmNote: `Always confirm eligibility on the official portal (${portal}).`,
    officialPortal: portal,
  };
}

const SIMULATED_STAGES = [
  {
    stage: "Application Received at Counter",
    nextAction: "Keep your reference ID handy; initial document scrutiny is pending.",
  },
  {
    stage: "Document Verification in Progress",
    nextAction: "Ensure your registered mobile number is active for any SMS or verification requests.",
  },
  {
    stage: "Field / Authority Review Pending",
    nextAction: "Check the official portal regularly in case an officer requests an in-person visit or clarification.",
  },
  {
    stage: "Approved — Printing / Digital Issuance Queued",
    nextAction: "Once issued, check DigiLocker or the official portal for download or dispatch details.",
  },
];

export function executeTrackApplication(referenceIdInput: string): SimulatedTrackingResult {
  const cleanId = referenceIdInput.trim().toUpperCase().slice(0, 32) || "DEMO-REF";

  // Deterministic hash from reference ID
  let hash = 2166136261;
  for (let i = 0; i < cleanId.length; i++) {
    hash ^= cleanId.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const idx = Math.abs(hash) % SIMULATED_STAGES.length;
  const chosen = SIMULATED_STAGES[idx];

  return {
    tool: "track_application",
    simulated: true,
    label: "Simulated demo status",
    referenceId: cleanId,
    stage: chosen.stage,
    stageIndex: idx + 1,
    totalStages: SIMULATED_STAGES.length,
    lastUpdatedNote: `Deterministic demo stage ${idx + 1} of ${SIMULATED_STAGES.length} for reference ${cleanId}`,
    nextAction: chosen.nextAction,
    disclaimer:
      "SIMULATED DEMO STATUS: Seva Desk is not connected to any government database. Check the real status only on the official portal.",
  };
}

export function executeDraftGrievance(
  department: string,
  issue: string,
  date?: string
): GrievanceDraftResult {
  const cleanDept = department.trim() || "Public Service Department";
  const cleanIssue = issue.trim() || "Pending application / service delay";
  const dateClause = date?.trim() ? ` submitted on ${date.trim()}` : "";

  const subject = `Grievance regarding ${cleanDept}: ${cleanIssue.slice(0, 72)}`;
  const body = `To,
The Public Grievance Officer,
${cleanDept}

Subject: ${subject}

Respected Sir/Madam,

I am writing to seek redressal regarding my public service request${dateClause}.

Summary of issue:
${cleanIssue}

I request your kind intervention to review the matter and share the current status or required corrective steps at the earliest. I have kept my acknowledgement receipt ready for verification (personal ID numbers and OTPs intentionally omitted from this draft).

Thank you,
[Your Full Name]
[Your District & State]
[Application Reference Number — enter only on the official portal]`;

  return {
    tool: "draft_grievance",
    department: cleanDept,
    subject,
    body,
    detailsToAttach: [
      "Application reference / acknowledgement number",
      "Date of original submission and centre/portal used",
      "Non-sensitive status page screenshot (never attach OTPs or passwords)",
    ],
    portalUrl: "https://pgportal.gov.in",
    portalLabel: "CPGRAMS Official Portal",
  };
}

export function executeGetContacts(topic: string): ContactsResult {
  return {
    tool: "get_contacts",
    topic,
    entries: getContactsByTopic(topic),
  };
}

export function runServerTool(
  name: string,
  rawArgs: Record<string, unknown>
): ToolExecutionResult {
  switch (name) {
    case "get_document_checklist":
      return executeGetDocumentChecklist(
        String(rawArgs.service || "general"),
        rawArgs.applicant_type ? String(rawArgs.applicant_type) : "new"
      );
    case "check_basic_eligibility":
      return executeCheckBasicEligibility(
        String(rawArgs.service || "general"),
        typeof rawArgs.age === "number"
          ? rawArgs.age
          : rawArgs.age !== undefined && !Number.isNaN(Number(rawArgs.age))
          ? Number(rawArgs.age)
          : undefined,
        rawArgs.resident_state ? String(rawArgs.resident_state) : undefined
      );
    case "track_application":
      return executeTrackApplication(String(rawArgs.reference_id || "DEMO"));
    case "draft_grievance":
      return executeDraftGrievance(
        String(rawArgs.department || "Public Service Department"),
        String(rawArgs.issue || "Service delay"),
        rawArgs.date ? String(rawArgs.date) : undefined
      );
    case "get_contacts":
      return executeGetContacts(String(rawArgs.topic || "general"));
    default:
      throw new Error(`Unknown tool requested: ${name}`);
  }
}
