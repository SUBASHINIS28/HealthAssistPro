# HealthAssist (Clinical Conversational Assistant)

## 1. The Problem
Healthcare professionals and informed patients often need *structured* clinical reasoning quickly: summarising symptoms over time, forming a primary diagnosis, listing differentials, and deciding next steps. Traditional chatbots return plain text – no timeline, no transparent confidence, no comparative reasoning. This leads to:
- Lost temporal context ("when did each symptom start?")
- Opaque diagnostic confidence
- Weak support for differential discrimination
- Manual effort to copy, re‑format, export, or review past threads

## 2. Our Solution
HealthAssist is an AI‑augmented clinical dialogue workspace that transforms free‑text questions (and optional images) into:
- Structured diagnostic JSON (primary + differentials + next steps)
- Auto‑extracted clinical timeline (temporal phrases → ordered events)
- Differential comparison matrix (feature heuristics, ICD codes)
- Confidence & evidence badges (transparent heuristic scoring)
- Persistent conversation history with rename / delete / search / export

Instead of just “chat”, users get *reasoning artifacts* that accelerate decision support, teaching, and documentation.

## 3. Core Approach
1. User sends a clinical query (+ optional image)
2. Backend crafts a strict structured prompt for Gemini (JSON-only response contract)
3. Gemini returns structured fields (diagnoses, ICD codes, recommended steps)
4. Frontend renders messages plus derived layers:
   - Temporal phrase scan → Clinical Timeline
   - Diagnosis list → Heuristic feature extraction → Differential Matrix
   - Linguistic + structural heuristics → Confidence Badge
5. User can refine, branch, or export the enriched conversation.

Design pillars: deterministic parsing, graceful fallbacks, additive clinical layers, transparency of heuristics, minimal cognitive load.

## 4. Tech Stack
### Backend
- Node.js + Express 5: Fast, minimal, middleware rich HTTP layer
- MongoDB + Mongoose: Flexible document model for nested messages & diagnoses
- Multer: Robust image upload handling
- Axios: External API calls (Gemini, remote images)
- dotenv: Environment isolation
- CORS: Safe cross‑origin frontend access

### Frontend
- React 19: Modern concurrent-ready UI base
- Material UI (MUI) + Tailwind utility layering: Rapid adaptive design + consistent component system
- Axios: API client
- React Markdown: Safe rendering of assistant formatted content
- date-fns: Lightweight date formatting

### Why This Stack?
- JSON heavy + rapid iteration suits Node/Express
- Flexible evolving schema (diagnostic structures) suits MongoDB
- React + MUI speed UI experimentation (chips, drawers, tables) while Tailwind provides fine-grained spacing/theme utility
- Ecosystem maturity → fewer surprises under clinical feature rapid prototyping

## 5. Feature Catalogue (What & Why)
| Feature | Why It Matters | How Implemented |
|---------|----------------|-----------------|
| Structured LLM Output | Reliable downstream parsing & UI layering | Strict JSON prompt contract + server parse/normalise
| Image Support | Adds visual context (e.g., rashes) | Multer upload → optional base64 embed for Gemini
| Primary + Differential Diagnoses | Mirrors real clinical reasoning | LLM returns arrays; schema enforces structure
| ICD‑10 Codes | Documentation & billing alignment | Prompt requests codes; gracefully empty when missing
| Recommended Next Steps | Actionability & safety net | Parsed list of steps; rendered in message card
| Clinical Timeline | Tracks symptom evolution | Regex scan of assistant text → relative date ordering
| Differential Comparison Matrix | Rapid contrast of possibilities | Heuristic feature extraction + table view + copy export
| Confidence Badges | Transparency of certainty | Counts qualifiers, differentials, steps → High/Moderate/Low logic
| Conversation Persistence | Continuity & review | MongoDB Conversation model storing message array
| Rename / Delete Conversations | Organisational hygiene | History routes + frontend controls
| Conversation Search | Fast retrieval | Client filter on title/preview text
| Suggestion Chips | Low friction onboarding | Static curated clinical prompt seeds
| Export Conversation (.txt) | Sharing / audit trail | Client-side Blob + download
| Scroll-To-Bottom Smart Button | UX polish | Container scroll listener + threshold
| Error Fallback Handling | Resilience to API failures | Try/catch around LLM call → fallback structured minimal reply
| Model Downgrade & Retry | Robustness under rate limits | Gemini retry loop with backoff + model swap logic

## 6. Clinical Reasoning Layers (Details)
### 6.1 Timeline Extraction
- Regex bucket: matches patterns like `/(\d+)\s*days? ago/`, `since yesterday`, `started today`, `last week`, etc.
- Each match gets a relative Date (now - offset) → chronological sort
- Sentence / line context captured as event description

### 6.2 Differential Matrix
- Combine primary + differentials → diagnoses[]
- Feature heuristics scan names for pattern buckets (Acute vs Chronic, Etiology, Inflammatory, Location, System) + Severity heuristic
- Display as table (diagnosis rows; columns: ICD-10 + features)
- Copy → plaintext matrix (for notes / EMR stub)

### 6.3 Confidence Heuristic
Inputs:
- Uncertainty phrases count (possibly / could be / might / unclear)
- Certainty boosters (definitely / strongly indicates)
- Differential breadth (# of differentials)
- Actionability (# of recommended steps)
Rules (simplified):
- High: more certainty than uncertainty AND ≤2 differentials AND ≥3 steps
- Low: >2 uncertainty phrases OR >3 differentials
- Else Moderate
Tooltip always explains rationale.

## 7. Backend Flow
1. `/api/chat` receives multipart (text + optional image)
2. Controller builds conversation context history
3. `constructClinicalPrompt()` enforces JSON schema
4. Gemini API called with retry, optional model downgrade, optional embedded image
5. Raw text cleaned → JSON slice extracted → normalised (null guarding)
6. Persist new messages to Conversation document
7. Return structured payload to client

## 8. Data Model (Simplified)
```
Conversation
  title
  messages[]
    role (user|assistant|error)
    content
    imageUrl?
    timestamp
    data
      primaryDiagnosis?
      differentialDiagnoses[]
      recommendedNextSteps[]
```

## 9. Local Setup
Prereqs: Node 18+, MongoDB running locally, valid Gemini API key.

1. Clone & enter
```powershell
git clone <repo-url>
cd bothealth
```
2. Environment
```powershell
# Create backend .env
@"
PORT=5000
MONGODB_URI=mongodb://localhost:27017/Clinical_chat
GEMINI_API_KEY=YOUR_KEY_HERE
LLM_PROVIDER=gemini
USE_MOCK_LLM=false
"@ | Out-File -Encoding utf8 backend/.env
```
3. Install deps
```powershell
cd backend; npm install; cd ..
cd frontend; npm install; cd ..
```
4. Run services (two shells)
```powershell
# Shell 1
cd backend; npm run dev
# Shell 2
cd frontend; npm start
```
5. Open http://localhost:3000

## 10. Key Frontend Components
- `ChatWindow.jsx`: Orchestrates messages, timeline, matrix, export, confidence badges
- `ChatMessage.jsx`: Renders bubble + structured diagnostic card
- `AttachmentUploader.jsx`: Image input w/ preview
- `SuggestionChips.jsx`: Seed prompts
- `ConversationSidebar.jsx`: List, search, rename, delete

## 11. Adding a New Clinical Heuristic (Example)
1. Open `ChatWindow.jsx`
2. Locate `generateHeuristicFeatures`
3. Append pattern object: `{ name: 'Metabolic', keywords: ['metabolic','diabetes','ketoacidosis'] }`
4. Save – feature auto appears as new column when matched

## 12. Failure & Resilience Strategy
- Parsing failure → safe fallback message asking for more data
- Rate limit (429) → exponential backoff + flash model downgrade
- Missing ICD code → display '-' (never blocks UI)
- Empty timeline / matrix → friendly placeholder panel

## 13. Security & Privacy Notes
- No PHI storage beyond what user enters (demo context)
- Recommend adding: auth, encryption at rest, audit log, input redaction for production
- API key isolated in backend `.env` only

## 14. Extensibility Ideas
- Add clinician user accounts & RBAC
- Source citation retrieval (PubMed lookup)
- Structured vitals / labs ingestion → feature enrichment
- FHIR export bundle for EMR integration
- PDF export with branding & sections

## 15. Limitations (Be Transparent)
- Heuristics are simplistic; not a diagnostic device
- No real medical image analysis beyond LLM text reasoning
- Confidence scoring is linguistic, not probabilistic
- No offline mode; requires API availability



---
**HealthAssist** – Turning raw clinical chat into structured reasoning artifacts.
