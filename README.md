# Seva Desk — Indian Civic Services Assistant

> **Demo assistant. Not an official government service. Always confirm on the official portal.**

Seva Desk is a single-deployment civic counter web application that guides citizens in India through common public services (Aadhaar, PAN, Passport, Driving Licence, Voter ID, Ration Card, State Certificates, EPF/UAN, Scholarships, DigiLocker/UMANG, CPGRAMS grievances, and cyber/fake-site safety), builds a local document checklist, checks basic documented eligibility rules, simulates application tracking, and drafts copy-ready grievances.

---

## Single Environment Variable

| Variable | Required | Purpose |
| --- | --- | --- |
| `GROQ_API_KEY` | Yes (for AI steps) | Server-side Bearer token for Groq OpenAI-compatible chat & moderation calls (`POST https://api.groq.com/openai/v1/chat/completions`). Never exposed to the browser. |

Model constants are defined in `api/_lib/config.ts`:
- `CHAT_MODEL = "openai/gpt-oss-120b"`
- `MODERATION_MODEL = "openai/gpt-oss-safeguard-20b"`

---

## Local Setup & Running

1. **Install dependencies** (`.npmrc` sets `legacy-peer-deps=true`):
   ```bash
   npm install
   ```
2. **Set your Groq API key** in your shell or `.env` (never commit `.env`):
   ```bash
   export GROQ_API_KEY="your_groq_api_key"
   ```
3. **Run in development** (mounts `api/chat.ts` and `api/health.ts` alongside Vite middleware on port 3000):
   ```bash
   npm run dev
   ```
4. **Build for production**:
   ```bash
   npm run build
   ```

---

## Deploying to Vercel

1. Push the repository to GitHub/GitLab/Bitbucket and import it into Vercel.
2. Add `GROQ_API_KEY` under **Project Settings → Environment Variables**.
3. Deploy — `vercel.json` configures `maxDuration: 30` for `api/*.ts` serverless functions and rewrites non-API routes to `/index.html` from `dist/`.

---

## Architecture & Spec Phase Mapping

> **Note on Model & Retrieval Layer**: All model calls go directly to Groq's OpenAI-compatible `/v1/chat/completions` endpoint from server code (`api/_lib/groq.ts`). Knowledge retrieval (`api/_lib/kb.ts`) uses an in-memory BM25-style keyword ranker with a synonym map and minimum-score threshold as a built-in replacement for File Search (no external vector DB or embeddings).

| Spec Phase | Exact Files | Responsibilities |
| --- | --- | --- |
| **UI ("Civic Counter")** | `src/App.tsx`, `src/components/CountersSidebar.tsx`, `src/components/TokenSlipCard.tsx`, `src/components/CivicArtwork.tsx`, `src/components/HelpFaqView.tsx`, `src/components/SystemCheckView.tsx`, `src/data/services.ts`, `src/index.css` | Perforated token slips, Counters rail + mobile bottom sheet, `localStorage` document checklist/history/feedback, Night Shift theme, Web Speech voice input, hand-made architectural inline SVGs |
| **Privacy Masking** | `api/_lib/privacy.ts` | Masks 12-digit Aadhaar-like numbers, PAN (`AAAAA9999A`), OTPs, and phone numbers before any text reaches a model |
| **Safety & Escalation** | `api/_lib/safety.ts`, `api/_lib/contacts.ts` | Rules-first prompt injection/forgery/bribery/privacy blocking; zero-model escalation cards (`1930` & `cybercrime.gov.in`, `112`, `1947`); `MODERATION_MODEL` second layer with 2s timeout |
| **Query Understanding** | `api/_lib/pipeline.ts` (`interpretUserQuery`) | Groq strict-JSON intent, service, state, and clarification detection with keyword heuristic fallback |
| **Knowledge Retrieval** | `api/_lib/kb.ts` | 15 curated demo articles (never stating fees/timelines/legal advice), chunked & ranked with BM25-style scoring + synonyms + minimum threshold |
| **Function Calling** | `api/_lib/tools.ts`, `api/_lib/contacts.ts` | Server-side tools: `get_document_checklist`, `check_basic_eligibility`, `track_application` (SIMULATED hash status), `draft_grievance`, and `get_contacts` |
| **Final Grounded Answer** | `api/_lib/pipeline.ts`, `api/chat.ts`, `api/health.ts`, `server.ts` | Strict-JSON synthesis from retrieved chunks + tool outputs; Vercel serverless handlers + unified local `server.ts` adapter |
