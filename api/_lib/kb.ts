import { DEMO_SOURCE_LABEL } from "./config.js";

export interface KBArticle {
  id: string;
  title: string;
  category: string;
  keywords: string[];
  text: string;
  officialPortal: string;
  sourceLabel: string;
  updated: string;
}

export interface KBChunk {
  chunkId: string;
  articleId: string;
  title: string;
  category: string;
  keywords: string[];
  text: string;
  officialPortal: string;
  sourceLabel: string;
  updated: string;
}

export interface RetrievedChunk extends KBChunk {
  score: number;
}

const UPDATED_DATE = "2026-10-01";

export const KB_ARTICLES: KBArticle[] = [
  {
    id: "aadhaar",
    title: "Aadhaar Enrolment and Updates",
    category: "Identity",
    keywords: ["aadhaar", "aadhar", "uidai", "uid", "enrolment", "enrollment", "biometric", "address", "pvc", "1947"],
    officialPortal: "https://uidai.gov.in",
    sourceLabel: DEMO_SOURCE_LABEL,
    updated: UPDATED_DATE,
    text: `Typical Process: New Aadhaar enrolment and biometric updates (fingerprints, iris, photograph) must be completed in person at an authorised Aadhaar Seva Kendra or enrolment centre. You can book an appointment online on the official UIDAI portal, visit the centre with original supporting documents for verification, complete biometric capture, and collect the acknowledgement slip containing your Enrolment ID. Address updates with valid proof may be available online through the official portal depending on current UIDAI rules.
Typical Documents: Proof of Identity (such as Passport, PAN card, Voter ID, or Driving Licence), Proof of Address (such as Passport, utility bill, bank statement, or ration card), and Proof of Date of Birth (such as Birth Certificate or Passport). Check UIDAI's current list of valid supporting documents on the portal before visiting.
Important Notes: Rules, applicable charges, and processing timelines vary by update type and must be confirmed directly on https://uidai.gov.in. You can also visit your nearest Common Service Centre / district office or call UIDAI helpline 1947 for help.`,
  },
  {
    id: "pan",
    title: "PAN Card Application and Correction",
    category: "Tax & Identity",
    keywords: ["pan", "permanent account number", "income tax", "correction", "reprint", "aadhaar link", "form 49a"],
    officialPortal: "https://www.incometax.gov.in",
    sourceLabel: DEMO_SOURCE_LABEL,
    updated: UPDATED_DATE,
    text: `Typical Process: To apply for a new PAN or request a correction (name, date of birth, father's name, or reprint), start from the official Income Tax portal, which directs applicants to authorised PAN service providers (such as Protean/NSDL e-Gov or UTIITSL), or use instant e-PAN if eligible with Aadhaar-linked mobile OTP. Fill out the application form carefully, upload or submit supporting documents, complete Aadhaar e-KYC or physical document dispatch if required, and save your acknowledgement number.
Typical Documents: Proof of Identity, Proof of Address, and Proof of Date of Birth (Aadhaar card, Passport, Voter ID, Driving Licence, or Birth Certificate as applicable), plus passport-size photographs for physical/upload routes.
Important Notes: Applicable fees, Aadhaar-PAN linking requirements, and processing durations vary by mode and applicant category and must be checked on https://www.incometax.gov.in.`,
  },
  {
    id: "passport",
    title: "Passport — New Application and Renewal",
    category: "Travel & Identity",
    keywords: ["passport", "renewal", "reissue", "psk", "popsk", "police verification", "tatkaal", "seva"],
    officialPortal: "https://www.passportindia.gov.in",
    sourceLabel: DEMO_SOURCE_LABEL,
    updated: UPDATED_DATE,
    text: `Typical Process: Register or log in on the official Passport Seva portal, select Fresh Passport or Re-issue/Renewal of Passport, fill in your personal and address details accurately, submit the form online, and schedule an appointment at your nearest Passport Seva Kendra (PSK) or Post Office Passport Seva Kendra (POPSK). Visit the centre on your appointment date with original documents and photocopies for biometric capture and verification. Police verification is coordinated as per standard procedure.
Typical Documents: For renewal/re-issue: your old original passport (first and last pages self-attested), current Proof of Address if your address has changed (such as Aadhaar, bank passbook, or utility bill), and identity proof. For a fresh passport: Proof of Date of Birth (Birth Certificate, school leaving/matriculation certificate, or PAN/Aadhaar where accepted), Proof of Present Address, and supporting documents for ECR/Non-ECR status if applicable.
Important Notes: Exact document lists, fee schedules, Tatkaal rules, and appointment availability vary by applicant category and must be confirmed on https://www.passportindia.gov.in.`,
  },
  {
    id: "driving_licence",
    title: "Driving Licence — Learner's and Permanent",
    category: "Transport",
    keywords: ["driving", "licence", "license", "dl", "ll", "learner", "rto", "parivahan", "sarathi", "vehicle"],
    officialPortal: "https://parivahan.gov.in",
    sourceLabel: DEMO_SOURCE_LABEL,
    updated: UPDATED_DATE,
    text: `Typical Process: Most states handle driving licences through the Parivahan Sarathi portal. First apply for a Learner's Licence (LL) by selecting your state and RTO, filling out the online form, uploading documents, and taking the traffic rules test (online Aadhaar-authenticated or at the RTO depending on your state). Once you hold a valid Learner's Licence for the mandatory holding period, apply for a Permanent Driving Licence (DL) on Parivahan, book a driving skill test slot at the RTO, and appear with an eligible vehicle.
Typical Documents: Proof of Age and Address (Aadhaar, Passport, Birth Certificate, or Voter ID), passport-size photographs (if required by state workflow), Medical Certificate (Form 1A) where required by age or vehicle class, and your valid Learner's Licence number when applying for a permanent DL.
Important Notes: Minimum age depends on vehicle category (check state RTO rules on Parivahan). Fees, test procedures, and timelines vary by state and must be verified on https://parivahan.gov.in.`,
  },
  {
    id: "voter_id",
    title: "Voter ID (EPIC) Registration and Correction",
    category: "Civic & Electoral",
    keywords: ["voter", "epic", "election", "eci", "form 6", "form 8", "electoral roll", "voting", "18"],
    officialPortal: "https://voters.eci.gov.in",
    sourceLabel: DEMO_SOURCE_LABEL,
    updated: UPDATED_DATE,
    text: `Typical Process: Eligible Indian citizens aged 18 or above on the qualifying date can register as a new voter using Form 6 on the official Election Commission of India Voters' Service Portal. For corrections in name, photo, or shifting of constituency/address, use Form 8. After submitting online, a Booth Level Officer (BLO) may verify your details at your residence before your name is added or updated on the electoral roll and your EPIC card is issued.
Typical Documents: Proof of Age/Date of Birth (Birth Certificate, Aadhaar, PAN, Passport, Class 10/12 marksheet, or Driving Licence), Proof of Ordinary Residence (utility bill, Aadhaar, bank passbook, Passport, or rent agreement), and a recent passport-size colour photograph.
Important Notes: Qualifying dates, revision schedules, and verification steps vary and should be confirmed on https://voters.eci.gov.in or at your local Electoral Registration Office / Common Service Centre.`,
  },
  {
    id: "ration_card",
    title: "Ration Card — New Application and Modifications",
    category: "Food & Welfare",
    keywords: ["ration", "pds", "nfsa", "food", "family", "member", "state", "supply"],
    officialPortal: "https://web.umang.gov.in",
    sourceLabel: DEMO_SOURCE_LABEL,
    updated: UPDATED_DATE,
    text: `Typical Process: Ration cards are issued and managed by State and Union Territory Food & Civil Supplies departments. You can check integrated services via the UMANG portal or apply through your state's official e-District / Food & Civil Supplies portal or nearest Common Service Centre. Applications typically cover new household registration, adding a family member (e.g., newborn or spouse), deleting a member, or address transfer.
Typical Documents: Identity and Aadhaar details of head of family and members, Proof of Residence in the state, household income details if requested under state NFSA rules, passport-size photographs of the head of family, and surrender/deletion certificate if transferring from another ration card.
Important Notes: Eligibility categories (such as Priority Household or AAY), forms, fees, and timelines vary significantly by State/UT. Always confirm rules on your state portal, UMANG (https://web.umang.gov.in), or at your nearest Common Service Centre / district office.`,
  },
  {
    id: "birth_certificate",
    title: "Birth Certificate Registration",
    category: "Certificates",
    keywords: ["birth", "certificate", "municipal", "panchayat", "crs", "newborn", "hospital", "dob"],
    officialPortal: "https://www.digilocker.gov.in",
    sourceLabel: DEMO_SOURCE_LABEL,
    updated: UPDATED_DATE,
    text: `Typical Process: Births in hospitals or nursing homes are usually reported directly to the local Municipal Corporation, Municipality, or Gram Panchayat registrar. Parents register the child's name and collect the certificate through the local civic body portal or state e-District / Civil Registration System (CRS) workflow. Once issued, many states allow downloading verified digital copies through DigiLocker.
Typical Documents: Hospital discharge slip or birth report issued by the medical institution, parents' identity and address proofs (such as Aadhaar or Passport), and marriage certificate or affidavit if requested for delayed registration.
Important Notes: Delayed registration procedures, local registrar rules, and fees differ across states and municipalities. Confirm requirements at your local municipal/panchayat office, Common Service Centre, or DigiLocker (https://www.digilocker.gov.in).`,
  },
  {
    id: "income_certificate",
    title: "Income Certificate",
    category: "Certificates",
    keywords: ["income", "certificate", "tehsildar", "edistrict", "scholarship", "ews", "revenue"],
    officialPortal: "https://web.umang.gov.in",
    sourceLabel: DEMO_SOURCE_LABEL,
    updated: UPDATED_DATE,
    text: `Typical Process: Income certificates are issued by the State Revenue Department (such as Tehsildar, Taluk, or Sub-Divisional Magistrate offices) via your state's e-District portal, UMANG where integrated, or a Common Service Centre. Fill out the state application form, declare annual household income accurately, upload supporting documents, and await local revenue field verification.
Typical Documents: Proof of Identity (Aadhaar, Voter ID, or PAN), Proof of Address, salary slips or Form 16 (for salaried applicants) or self-declaration / income proof from local revenue authority (for self-employed/agricultural households), and ration card copy if requested by the state.
Important Notes: Validity periods, income calculation rules, fees, and processing timelines vary by state. Confirm exact requirements on https://web.umang.gov.in, your state e-District portal, or your nearest Common Service Centre / district office.`,
  },
  {
    id: "domicile_certificate",
    title: "Domicile / Residence Certificate",
    category: "Certificates",
    keywords: ["domicile", "residence", "bonafide", "state", "edistrict", "nativity", "resident"],
    officialPortal: "https://web.umang.gov.in",
    sourceLabel: DEMO_SOURCE_LABEL,
    updated: UPDATED_DATE,
    text: `Typical Process: A Domicile or Residence Certificate establishes continuous residence in a State or Union Territory for education, state employment, or welfare benefits. Apply through your state's e-District portal, integrated UMANG services, or an authorised Common Service Centre / Tehsil office. Local revenue verification may be conducted before issuance.
Typical Documents: Proof of Identity, Proof of continuous residence in the state (such as ration card, utility bills, property tax receipt, or school/college certificates showing years of study in the state), Birth Certificate, and a self-declaration or affidavit if prescribed by state rules.
Important Notes: Minimum years of residence required and exact document lists differ across states. Always confirm state-specific rules on https://web.umang.gov.in or at your nearest Common Service Centre / district office.`,
  },
  {
    id: "epf_uan",
    title: "EPF and UAN Basics",
    category: "Employment & Savings",
    keywords: ["epf", "epfo", "uan", "pf", "provident fund", "passbook", "kyc", "withdrawal", "nomination"],
    officialPortal: "https://www.epfindia.gov.in",
    sourceLabel: DEMO_SOURCE_LABEL,
    updated: UPDATED_DATE,
    text: `Typical Process: Your Universal Account Number (UAN) links multiple Member IDs across employers under EPFO. Activate your UAN on the official EPFO Unified Member Portal using your Aadhaar-linked mobile number, complete KYC seeding (Aadhaar, PAN, and bank account verified by your employer/OTP), and file e-nomination. Once KYC is approved, you can view passbooks, transfer old PF balances, or submit advance/final claims online.
Typical Documents: Active UAN, Aadhaar linked to an active mobile number, PAN card, and bank account passbook or cancelled cheque (matching your name in EPFO records).
Important Notes: Claim eligibility, tax rules, and processing timelines depend on service duration and claim type. Always check official guidelines on https://www.epfindia.gov.in or via UMANG (https://web.umang.gov.in).`,
  },
  {
    id: "scholarships",
    title: "Scholarships — National Scholarship Portal (NSP)",
    category: "Education",
    keywords: ["scholarship", "scholarships", "nsp", "student", "otr", "pre-matric", "post-matric", "merit"],
    officialPortal: "https://scholarships.gov.in",
    sourceLabel: DEMO_SOURCE_LABEL,
    updated: UPDATED_DATE,
    text: `Typical Process: Central and participating state student scholarships are hosted on the National Scholarship Portal (NSP). Students first generate a One-Time Registration (OTR) number using Aadhaar/e-KYC, log in to select an eligible scheme (pre-matric, post-matric, or merit-cum-means), upload required academic and income documents, and submit for verification by their school/institute and state nodal officer.
Typical Documents: Student Aadhaar / OTR details, recent marksheets, bonafide student certificate from your institution, valid Income Certificate (issued by competent state authority), Caste/Category Certificate if applicable, fee receipt, and an Aadhaar-seeded active bank account in the student's name.
Important Notes: Scheme opening dates, income ceilings, and renewal rules vary by ministry and state and must be checked directly on https://scholarships.gov.in.`,
  },
  {
    id: "digilocker_umang",
    title: "DigiLocker and UMANG Digital Services",
    category: "Digital Public Infrastructure",
    keywords: ["digilocker", "umang", "digital", "certificate", "wallet", "dl", "marksheet", "issued documents"],
    officialPortal: "https://www.digilocker.gov.in",
    sourceLabel: DEMO_SOURCE_LABEL,
    updated: UPDATED_DATE,
    text: `Typical Process: DigiLocker lets citizens sign in with Aadhaar/mobile number and pull authentic digital records (such as Driving Licence, Vehicle RC, Class 10/12 marksheets, PAN verification record, and state certificates) directly from issuing authorities. UMANG provides a unified web and mobile gateway to access hundreds of central and state services including EPFO, pension, utility, and certificate trackers.
Typical Documents: Active mobile number and Aadhaar number for account creation and OTP-based document fetching.
Important Notes: Always verify you are on the official domains https://www.digilocker.gov.in and https://web.umang.gov.in before signing in.`,
  },
  {
    id: "grievance",
    title: "Filing a Public Grievance (CPGRAMS)",
    category: "Grievance Redressal",
    keywords: ["grievance", "complaint", "cpgrams", "pgportal", "delay", "pending", "redressal", "ombudsman"],
    officialPortal: "https://pgportal.gov.in",
    sourceLabel: DEMO_SOURCE_LABEL,
    updated: UPDATED_DATE,
    text: `Typical Process: If a central government service application is unduly delayed or unresolved after approaching the department's helpdesk, register on the official CPGRAMS portal. Select the relevant Ministry/Department, write a clear factual summary including your application reference number and dates, upload supporting acknowledgement slips (without sharing sensitive OTPs/passwords), and save your unique registration number to track status. For state-level departments, check your state's grievance portal or CPGRAMS state routing.
Typical Documents: Application acknowledgement or reference number, dates of prior communication, and non-sensitive supporting PDFs or screenshots.
Important Notes: Resolution timelines vary by department and complexity. Confirm details on https://pgportal.gov.in or seek help at your nearest Common Service Centre / district office.`,
  },
  {
    id: "cyber_fraud",
    title: "Reporting Cyber Fraud and OTP Scams",
    category: "Safety & Fraud",
    keywords: ["cyber", "fraud", "scam", "otp", "phishing", "upi", "1930", "cybercrime", "caller", "blackmail"],
    officialPortal: "https://cybercrime.gov.in",
    sourceLabel: DEMO_SOURCE_LABEL,
    updated: UPDATED_DATE,
    text: `Typical Process: If someone asks for your OTP, UPI PIN, card CVV, or threatens you with "digital arrest" or "Aadhaar/SIM disconnection" demanding money, stop engaging immediately. If money has been debited or credentials exposed, call the National Cyber Crime Helpline 1930 immediately (rapid reporting improves the chance of holding fraudulent transfers) and submit a detailed complaint on the official National Cyber Crime Reporting Portal.
Typical Documents: Transaction UTR/reference number, bank account/UPI details involved, screenshots of SMS/chats, caller phone numbers, and date/time of the incident.
Important Notes: Official portals and government officers NEVER ask for OTPs or UPI PINs over phone calls. Call 1930 or report on https://cybercrime.gov.in. For immediate physical danger, dial 112.`,
  },
  {
    id: "avoid_fake_sites",
    title: "Avoiding Agents and Fake Service Websites",
    category: "Safety & Fraud",
    keywords: ["agent", "fake", "website", "tout", "broker", "unofficial", "scam", "gov.in", "middleman"],
    officialPortal: "https://cybercrime.gov.in",
    sourceLabel: DEMO_SOURCE_LABEL,
    updated: UPDATED_DATE,
    text: `Typical Process: Always verify that the website ends in .gov.in or .nic.in (or is explicitly linked from an official government portal) before entering personal details or paying official portal charges. Avoid sponsored search ads or lookalike ".org"/".com" sites that charge extra fees for free forms or ask for OTPs on WhatsApp. If you need assisted filing, use an authorised Common Service Centre (CSC) or official Seva Kendra rather than unverified middlemen.
Typical Documents: Keep your own acknowledgement receipts and never hand over original identity cards unnecessarily or share OTPs with unofficial agents.
Important Notes: If you encounter a fraudulent website or someone impersonating a government officer, report it at https://cybercrime.gov.in or call 1930.`,
  },
];

const STOPWORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "can", "do", "does", "for",
  "from", "get", "how", "i", "if", "in", "is", "it", "its", "me", "my", "need",
  "of", "on", "or", "please", "should", "tell", "that", "the", "their", "this",
  "to", "up", "was", "what", "when", "where", "which", "who", "will", "with",
  "you", "your", "want", "apply", "process", "details", "help", "about", "india",
  "write", "give", "make", "show", "check", "know", "explain", "send", "find",
]);

const SYNONYM_MAP: Record<string, string[]> = {
  licence: ["license", "dl", "driving", "parivahan", "rto"],
  license: ["licence", "dl", "driving", "parivahan", "rto"],
  dl: ["licence", "license", "driving", "parivahan"],
  ll: ["learner", "licence", "driving", "parivahan"],
  voter: ["epic", "election", "eci", "voting", "form6"],
  epic: ["voter", "election", "eci"],
  ration: ["pds", "nfsa", "food"],
  pds: ["ration", "food"],
  aadhar: ["aadhaar", "uidai", "uid"],
  aadhaar: ["aadhar", "uidai", "uid"],
  uid: ["aadhaar", "uidai"],
  passport: ["psk", "popsk", "reissue", "renewal"],
  epf: ["epfo", "uan", "pf", "provident"],
  pf: ["epf", "epfo", "uan"],
  uan: ["epf", "epfo", "pf"],
  grievance: ["complaint", "cpgrams", "pgportal", "delay"],
  complaint: ["grievance", "cpgrams", "pgportal"],
  cpgrams: ["grievance", "complaint", "pgportal"],
  fraud: ["scam", "cyber", "otp", "phishing", "1930"],
  scam: ["fraud", "cyber", "otp", "fake"],
  otp: ["fraud", "scam", "cyber", "1930"],
  scholarship: ["scholarships", "nsp", "otr", "student"],
  scholarships: ["scholarship", "nsp", "otr", "student"],
  birth: ["dob", "municipal", "newborn"],
  domicile: ["residence", "nativity", "bonafide"],
  residence: ["domicile", "nativity"],
  income: ["tehsildar", "edistrict", "revenue"],
  pan: ["incometax", "49a"],
  digilocker: ["digital", "umang", "wallet"],
  umang: ["digilocker", "edistrict"],
  fake: ["agent", "scam", "unofficial", "website"],
  agent: ["fake", "middleman", "tout"],
};

function tokenize(text: string): string[] {
  const raw = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((tok) => tok.length > 1 && !STOPWORDS.has(tok));
  return raw;
}

function expandQueryTokens(tokens: string[]): string[] {
  const expanded = new Set<string>(tokens);
  for (const tok of tokens) {
    const syns = SYNONYM_MAP[tok];
    if (syns) {
      for (const s of syns) expanded.add(s);
    }
  }
  return Array.from(expanded);
}

// Chunk each article into focused paragraphs so BM25 ranks specific chunks accurately
export const KB_CHUNKS: KBChunk[] = KB_ARTICLES.flatMap((article) => {
  const paragraphs = article.text
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return paragraphs.map((paragraph, idx) => ({
    chunkId: `${article.id}_chunk_${idx + 1}`,
    articleId: article.id,
    title: article.title,
    category: article.category,
    keywords: article.keywords,
    text: paragraph,
    officialPortal: article.officialPortal,
    sourceLabel: article.sourceLabel,
    updated: article.updated,
  }));
});

const AVG_DOC_LEN =
  KB_CHUNKS.reduce((sum, c) => sum + tokenize(`${c.title} ${c.keywords.join(" ")} ${c.text}`).length, 0) /
  Math.max(KB_CHUNKS.length, 1);

// Precompute document frequency across chunks
const DOC_FREQ = new Map<string, number>();
for (const chunk of KB_CHUNKS) {
  const uniqueTokens = new Set(tokenize(`${chunk.title} ${chunk.keywords.join(" ")} ${chunk.text}`));
  for (const t of uniqueTokens) {
    DOC_FREQ.set(t, (DOC_FREQ.get(t) ?? 0) + 1);
  }
}

export const KB_MIN_SCORE_THRESHOLD = 2.5;

export function retrieveTopChunks(query: string, serviceHint?: string, topK = 4): RetrievedChunk[] {
  const combinedQuery = serviceHint ? `${serviceHint.replace(/_/g, " ")} ${query}` : query;
  const baseTokens = tokenize(combinedQuery);
  if (baseTokens.length === 0) return [];

  const queryTokens = expandQueryTokens(baseTokens);
  const N = KB_CHUNKS.length;
  const k1 = 1.5;
  const b = 0.75;

  const scored: RetrievedChunk[] = KB_CHUNKS.map((chunk) => {
    const bodyTokens = tokenize(chunk.text);
    const titleTokens = new Set(tokenize(chunk.title));
    const keywordTokens = new Set(chunk.keywords.flatMap((k) => tokenize(k)));

    const dl = Math.max(bodyTokens.length, 1);
    const tfMap = new Map<string, number>();
    for (const t of bodyTokens) {
      tfMap.set(t, (tfMap.get(t) ?? 0) + 1);
    }

    let score = 0;
    for (const qt of queryTokens) {
      const df = DOC_FREQ.get(qt) ?? 0;
      if (df === 0 && !titleTokens.has(qt) && !keywordTokens.has(qt)) continue;

      const idf = Math.log((N - df + 0.5) / (df + 0.5) + 1);
      const tf = tfMap.get(qt) ?? 0;

      if (tf > 0) {
        const tfNorm = (tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * dl) / AVG_DOC_LEN));
        score += idf * tfNorm;
      }

      // Boost direct title and keyword matches (higher weight for original query tokens)
      const isDirectToken = baseTokens.includes(qt);
      if (titleTokens.has(qt)) {
        score += isDirectToken ? 2.4 : 1.0;
      }
      if (keywordTokens.has(qt)) {
        score += isDirectToken ? 1.8 : 0.75;
      }
    }

    // Small boost if serviceHint matches articleId directly
    if (serviceHint && chunk.articleId === serviceHint) {
      score += 2.2;
    }

    return {
      ...chunk,
      score: Number(score.toFixed(3)),
    };
  });

  return scored
    .filter((c) => c.score >= KB_MIN_SCORE_THRESHOLD)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

export function getArticleByService(serviceId: string): KBArticle | undefined {
  return KB_ARTICLES.find((a) => a.id === serviceId);
}
