import { ExternalLink, PhoneCall } from "lucide-react";
import React from "react";
import { ServicePavilionStripSvg } from "./CivicArtwork";

const OFFICIAL_PORTALS = [
  { name: "UIDAI (Aadhaar)", url: "https://uidai.gov.in", desc: "Aadhaar enrolment, address updates, PVC card, 1947 helpline" },
  { name: "Income Tax e-Filing (PAN)", url: "https://www.incometax.gov.in", desc: "New PAN, corrections, Aadhaar-PAN linking" },
  { name: "Passport Seva", url: "https://www.passportindia.gov.in", desc: "Fresh passport, renewal/re-issue, PSK appointments" },
  { name: "Parivahan Sewa", url: "https://parivahan.gov.in", desc: "Learner's & Permanent Driving Licence, Sarathi RTO services" },
  { name: "Voters' Service Portal (ECI)", url: "https://voters.eci.gov.in", desc: "Form 6 new voter registration & Form 8 corrections" },
  { name: "DigiLocker", url: "https://www.digilocker.gov.in", desc: "Verified digital certificates, marksheets & driving licence" },
  { name: "UMANG", url: "https://web.umang.gov.in", desc: "Unified central & state citizen services gateway" },
  { name: "EPFO Member Portal", url: "https://www.epfindia.gov.in", desc: "UAN activation, KYC seeding, PF passbook & claims" },
  { name: "National Scholarship Portal", url: "https://scholarships.gov.in", desc: "OTR registration & central/state scholarships" },
  { name: "CPGRAMS Grievance Portal", url: "https://pgportal.gov.in", desc: "Formal public service grievance filing & tracking" },
  { name: "Cyber Crime Portal", url: "https://cybercrime.gov.in", desc: "Report online fraud, OTP scams & phishing (Helpline 1930)" },
];

export const HelpFaqView: React.FC<{ onBackToCounter: () => void }> = ({ onBackToCounter }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <section className="border border-[var(--rule-hairline)] bg-[var(--paper-card)] rounded-md p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[var(--rule-hairline)] pb-6">
          <div className="space-y-2 max-w-xl">
            <div className="font-mono-token text-xs text-[var(--stamp-vermilion)]">
              CITIZEN GUIDE · FAQ & PORTALS
            </div>
            <h1 className="font-display text-3xl font-semibold text-[var(--ink-primary)] text-balance">
              How Seva Desk Works
            </h1>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
              Seva Desk is an independent demonstration civic counter that organizes general application steps, document checklists, basic eligibility checks, simulated tracking, and grievance drafts. Always confirm fees, timelines, and state rules on the official portal.
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToCounter}
            className="px-4 py-2.5 rounded-md bg-[var(--ink-primary)] text-[var(--paper-card)] text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 self-start"
          >
            Return to Counter
          </button>
        </div>

        {/* Three Civic Pillars with Hand-Made Architectural SVGs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
          <div className="space-y-2.5">
            <ServicePavilionStripSvg variant="counter" className="w-full h-24 text-[var(--ink-primary)]" />
            <h2 className="font-display text-base font-semibold text-[var(--ink-primary)]">
              01. Step-by-Step Guidance
            </h2>
            <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
              Answers come strictly from 15 curated demo guides covering Aadhaar, PAN, Passport, Driving Licence, Voter ID, Ration Card, State Certificates, EPF, and Scholarships.
            </p>
          </div>
          <div className="space-y-2.5">
            <ServicePavilionStripSvg variant="records" className="w-full h-24 text-[var(--ink-primary)]" />
            <h2 className="font-display text-base font-semibold text-[var(--ink-primary)]">
              02. Local Privacy First
            </h2>
            <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
              12-digit Aadhaar numbers, PANs, OTPs, and phone numbers are masked on the server before any AI processing. Your document checklist and chat stay in browser localStorage.
            </p>
          </div>
          <div className="space-y-2.5">
            <ServicePavilionStripSvg variant="shield" className="w-full h-24 text-[var(--ink-primary)]" />
            <h2 className="font-display text-base font-semibold text-[var(--ink-primary)]">
              03. Fraud & Scam Protection
            </h2>
            <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
              Suspected OTP scams, fake KYC calls, or emergencies trigger immediate safety cards with verified helplines (1930, 112, 1947) without calling external models.
            </p>
          </div>
        </div>
      </section>

      {/* Emergency Helplines */}
      <section className="border border-[var(--rule-hairline)] bg-[var(--paper-card)] rounded-md p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
          Verified Helplines
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="border border-[var(--rule-hairline)] rounded-md p-4 bg-[var(--paper-bg)]">
            <div className="flex items-center gap-2 text-xs text-[var(--stamp-vermilion)] font-medium">
              <PhoneCall className="w-3.5 h-3.5" />
              <span>National Emergency</span>
            </div>
            <div className="font-mono-token text-2xl font-semibold text-[var(--ink-primary)] mt-1">
              112
            </div>
            <p className="text-xs text-[var(--ink-muted)] mt-1">Police, ambulance, and fire response.</p>
          </div>
          <div className="border border-[var(--rule-hairline)] rounded-md p-4 bg-[var(--paper-bg)]">
            <div className="flex items-center gap-2 text-xs text-[var(--stamp-vermilion)] font-medium">
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Cyber Crime Helpline</span>
            </div>
            <div className="font-mono-token text-2xl font-semibold text-[var(--ink-primary)] mt-1">
              1930
            </div>
            <p className="text-xs text-[var(--ink-muted)] mt-1">Report OTP/UPI scams & cybercrime.gov.in.</p>
          </div>
          <div className="border border-[var(--rule-hairline)] rounded-md p-4 bg-[var(--paper-bg)]">
            <div className="flex items-center gap-2 text-xs text-[var(--stamp-vermilion)] font-medium">
              <PhoneCall className="w-3.5 h-3.5" />
              <span>UIDAI Aadhaar Helpline</span>
            </div>
            <div className="font-mono-token text-2xl font-semibold text-[var(--ink-primary)] mt-1">
              1947
            </div>
            <p className="text-xs text-[var(--ink-muted)] mt-1">Lost Aadhaar or biometric lock help.</p>
          </div>
        </div>
      </section>

      {/* Official Portals Directory */}
      <section className="border border-[var(--rule-hairline)] bg-[var(--paper-card)] rounded-md p-6 space-y-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
            Official Government Portals Directory
          </h2>
          <p className="text-xs text-[var(--ink-muted)] mt-1">
            Always check that the domain ends in .gov.in or .nic.in. For in-person help, visit your nearest Common Service Centre / district office.
          </p>
        </div>

        <div className="divide-y divide-[var(--rule-hairline)] border-y border-[var(--rule-hairline)]">
          {OFFICIAL_PORTALS.map((p) => (
            <div key={p.url} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-sm font-medium text-[var(--ink-primary)]">{p.name}</div>
                <div className="text-xs text-[var(--ink-muted)]">{p.desc}</div>
              </div>
              <a
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-mono-token text-[var(--stamp-vermilion)] hover:underline whitespace-nowrap shrink-0"
              >
                <span>{p.url.replace("https://", "")}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
