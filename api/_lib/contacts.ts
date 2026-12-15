export interface ContactEntry {
  id: string;
  label: string;
  type: "portal" | "helpline" | "office";
  value: string;
  url?: string;
  topics: string[];
  description: string;
}

export const CONTACTS_DIRECTORY: ContactEntry[] = [
  {
    id: "emergency_112",
    label: "National Emergency Helpline",
    type: "helpline",
    value: "112",
    topics: ["emergency", "police", "medical", "fire", "danger", "safety"],
    description: "24x7 integrated emergency response for police, medical, or fire emergencies.",
  },
  {
    id: "uidai_1947",
    label: "UIDAI Aadhaar Helpline",
    type: "helpline",
    value: "1947",
    topics: ["aadhaar", "aadhar", "uidai", "stolen", "misuse", "biometric", "lock"],
    description: "Toll-free Aadhaar assistance for enrolment, updates, and locking compromised biometrics.",
  },
  {
    id: "cyber_1930",
    label: "National Cyber Crime Helpline",
    type: "helpline",
    value: "1930",
    topics: ["fraud", "scam", "otp", "cyber", "phishing", "upi", "fake"],
    description: "Immediate helpline to report financial cyber fraud and block unauthorized transfers.",
  },
  {
    id: "cybercrime_portal",
    label: "National Cyber Crime Reporting Portal",
    type: "portal",
    value: "https://cybercrime.gov.in",
    url: "https://cybercrime.gov.in",
    topics: ["fraud", "scam", "otp", "cyber", "phishing", "fake", "report"],
    description: "Official portal for filing cyber crime and online financial fraud complaints.",
  },
  {
    id: "uidai_portal",
    label: "UIDAI Official Portal (Aadhaar)",
    type: "portal",
    value: "https://uidai.gov.in",
    url: "https://uidai.gov.in",
    topics: ["aadhaar", "aadhar", "uidai", "enrolment", "update", "pvc"],
    description: "Official Aadhaar portal for enrolment centres, address updates, and PVC card orders.",
  },
  {
    id: "incometax_portal",
    label: "Income Tax e-Filing Portal (PAN)",
    type: "portal",
    value: "https://www.incometax.gov.in",
    url: "https://www.incometax.gov.in",
    topics: ["pan", "income", "tax", "aadhaar_link", "correction"],
    description: "Official Income Tax portal for PAN services, verification, and Aadhaar-PAN linking.",
  },
  {
    id: "passport_portal",
    label: "Passport Seva Official Portal",
    type: "portal",
    value: "https://www.passportindia.gov.in",
    url: "https://www.passportindia.gov.in",
    topics: ["passport", "renewal", "psk", "police_verification", "tatkaal"],
    description: "Official Ministry of External Affairs portal for new passports, renewals, and PSK appointments.",
  },
  {
    id: "parivahan_portal",
    label: "Parivahan Sewa Official Portal (Driving Licence)",
    type: "portal",
    value: "https://parivahan.gov.in",
    url: "https://parivahan.gov.in",
    topics: ["driving_licence", "licence", "license", "dl", "ll", "rto", "sarathi"],
    description: "Official Ministry of Road Transport portal for learner's and permanent driving licences.",
  },
  {
    id: "voters_portal",
    label: "Voters' Service Portal (ECI)",
    type: "portal",
    value: "https://voters.eci.gov.in",
    url: "https://voters.eci.gov.in",
    topics: ["voter_id", "voter", "epic", "election", "form6", "form8"],
    description: "Official Election Commission of India portal for voter registration and EPIC corrections.",
  },
  {
    id: "digilocker_portal",
    label: "DigiLocker Official Portal",
    type: "portal",
    value: "https://www.digilocker.gov.in",
    url: "https://www.digilocker.gov.in",
    topics: ["digilocker", "certificates", "birth_certificate", "income_certificate", "domicile", "ration_card"],
    description: "Official digital document wallet for accessing issued certificates and IDs.",
  },
  {
    id: "umang_portal",
    label: "UMANG Official Web Portal",
    type: "portal",
    value: "https://web.umang.gov.in",
    url: "https://web.umang.gov.in",
    topics: ["umang", "epf", "ration_card", "scholarships", "certificates", "digilocker"],
    description: "Unified Mobile Application for New-age Governance — central access to state & central services.",
  },
  {
    id: "epf_portal",
    label: "EPFO Official Portal (EPF / UAN)",
    type: "portal",
    value: "https://www.epfindia.gov.in",
    url: "https://www.epfindia.gov.in",
    topics: ["epf", "uan", "pf", "provident_fund", "passbook", "kyc"],
    description: "Official Employees' Provident Fund Organisation portal for UAN, passbook, and claims.",
  },
  {
    id: "scholarships_portal",
    label: "National Scholarship Portal (NSP)",
    type: "portal",
    value: "https://scholarships.gov.in",
    url: "https://scholarships.gov.in",
    topics: ["scholarships", "scholarship", "nsp", "student", "otr"],
    description: "Official portal for central, UGC/AICTE, and participating state scholarship applications.",
  },
  {
    id: "cpgrams_portal",
    label: "CPGRAMS Public Grievance Portal",
    type: "portal",
    value: "https://pgportal.gov.in",
    url: "https://pgportal.gov.in",
    topics: ["grievance", "complaint", "cpgrams", "escalation", "delay"],
    description: "Centralized Public Grievance Redress and Monitoring System for service complaints.",
  },
  {
    id: "csc_office",
    label: "In-Person Assistance",
    type: "office",
    value: "Your nearest Common Service Centre / district office",
    topics: [
      "aadhaar",
      "pan",
      "passport",
      "driving_licence",
      "voter_id",
      "ration_card",
      "birth_certificate",
      "income_certificate",
      "domicile_certificate",
      "epf",
      "scholarships",
      "grievance",
      "certificates",
      "general",
    ],
    description: "Assisted digital filing and verification counter in your locality or district.",
  },
];

export function getContactsByTopic(topic: string): ContactEntry[] {
  const normalized = topic.toLowerCase().trim();
  const tokens = normalized.split(/[^a-z0-9_]+/).filter(Boolean);

  const matched = CONTACTS_DIRECTORY.filter((entry) => {
    if (entry.topics.some((t) => normalized.includes(t))) return true;
    if (tokens.some((tok) => entry.topics.includes(tok) || entry.label.toLowerCase().includes(tok))) {
      return true;
    }
    return false;
  });

  if (matched.length === 0) {
    return CONTACTS_DIRECTORY.filter((e) => e.id === "csc_office" || e.id === "cpgrams_portal");
  }

  // Always include CSC office as a grounded local option if only portals matched
  const hasOffice = matched.some((e) => e.id === "csc_office");
  if (!hasOffice) {
    const csc = CONTACTS_DIRECTORY.find((e) => e.id === "csc_office");
    if (csc) matched.push(csc);
  }
  return matched;
}
