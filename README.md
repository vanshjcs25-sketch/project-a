# IndustryClear — Industrial Approval & Compliance Management Platform

> Smart India Hackathon (SIH) Project

An intelligent MERN-based platform that transforms regulatory ambiguity into a clear, actionable, and explainable **personalized industrial regulatory roadmap**.

---

## Quick Start

### Prerequisites
- Node.js v18+
- MongoDB Atlas cluster (with Vector Search enabled)
- Gemini API Key (for AI Assistant)

### 1. Backend Setup

```bash
cd server
cp .env.example .env
# Edit .env — fill in MONGODB_URI, JWT_SECRET, AI_API_KEY
npm install
npm run seed        # Seeds 12 compliance rules + 4 govt schemes
npm run dev         # Starts on http://localhost:5000
```

### 2. Frontend Setup

```bash
cd client
npm install
npm run dev         # Starts on http://localhost:5173
```

---

## Project Structure

```
SIH-Hackathon/
├── server/                     # Node.js + Express backend
│   ├── src/
│   │   ├── config/             # MongoDB connection
│   │   ├── models/             # Mongoose schemas
│   │   │   ├── User.js
│   │   │   ├── IndustryProfile.js
│   │   │   ├── Rule.js         # Compliance rules with conditions
│   │   │   ├── Application.js  # Approval state machine
│   │   │   ├── ComplianceTask.js
│   │   │   ├── GovernmentScheme.js
│   │   │   └── RegulatoryDocument.js  # RAG document store
│   │   ├── services/
│   │   │   ├── rulesEngine.js  # Deterministic rules evaluator
│   │   │   └── aiService.js    # Gemini + RAG pipeline
│   │   ├── controllers/        # Route handlers
│   │   ├── routes/             # API routes
│   │   ├── middleware/         # Auth, error handling, file upload
│   │   └── scripts/
│   │       └── seedRules.js    # Database seed script
│   └── package.json
│
└── client/                     # React + Vite + Tailwind frontend
    ├── src/
    │   ├── context/            # Auth context (JWT)
    │   ├── services/           # Axios API client
    │   ├── components/         # Layout, ProtectedRoute
    │   └── pages/
    │       ├── LandingPage.jsx
    │       ├── LoginPage.jsx
    │       ├── RegisterPage.jsx
    │       ├── DashboardPage.jsx
    │       ├── ProfileWizardPage.jsx   # 4-step profile wizard
    │       ├── ApprovalsPage.jsx       # Approval roadmap list
    │       ├── ApprovalDetailPage.jsx  # Status machine + doc upload
    │       ├── CompliancePage.jsx      # Compliance score + tasks
    │       ├── DocumentsPage.jsx       # Document vault
    │       ├── SchemesPage.jsx         # Government schemes
    │       └── AIAssistantPage.jsx     # RAG-powered chat
    └── package.json
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/profile` | Create industry profile |
| PUT | `/api/profile` | Update profile |
| POST | `/api/profile/analyze` | Run rules engine analysis |
| GET | `/api/approvals` | List all approvals |
| GET | `/api/approvals/:id` | Approval detail |
| PATCH | `/api/approvals/:id/status` | Update approval status |
| POST | `/api/approvals/:id/documents` | Upload document |
| GET | `/api/compliance` | List compliance tasks + score |
| PATCH | `/api/compliance/:id/complete` | Mark task complete |
| GET | `/api/schemes` | List applicable govt schemes |
| POST | `/api/ai/ask` | RAG-powered Q&A |
| POST | `/api/ai/explain` | Explain an approval |
| GET | `/api/admin/dashboard` | Admin stats |
| POST | `/api/admin/rules` | Create rule |
| POST | `/api/admin/regulatory-docs` | Upload PDF for RAG |
| POST | `/api/admin/schemes` | Create scheme |

---

## Core Features

### Rules Engine
The deterministic rules engine evaluates `AND`/`OR` condition groups against the industry profile using operators: `eq`, `neq`, `gt`, `gte`, `lt`, `lte`, `in`, `nin`, `exists`. It supports nested dot-notation fields (e.g., `environmentalImpact.generatesWastewater`).

### Approval State Machine
`NOT_STARTED` → `DOCUMENTS_PREPARED` → `SUBMITTED` → `UNDER_REVIEW` → `INSPECTION` → `APPROVED`/`REJECTED`

Each transition is validated. Approving an application automatically generates recurring compliance tasks.

### RAG Pipeline
1. Admin uploads official PDFs → text is chunked by section
2. Chunks are embedded with Gemini `embedding-001`
3. User questions are embedded and compared via cosine similarity
4. Top chunks are sent to Gemini with strict grounding instructions
5. Response includes citation: source document, authority, page number

### Hallucination Protection
The LLM is constrained to answer only from retrieved document chunks. If no relevant chunk scores above 0.6 similarity, the system responds: *"I cannot find relevant information..."* rather than hallucinating.

---

## Seeded Data

After running `npm run seed`, the database contains:

**12 Compliance Rules:**
- PCB NOC (Wastewater) — Water Act, 1974
- PCB NOC (Hazardous Waste) — HW Rules, 2016
- Fire NOC — National Building Code, 2016
- Factory License — Factories Act, 1948
- MSME Udyam Registration
- GST Registration — CGST Act, 2017
- Boiler License — Indian Boilers Act, 1923
- Building Plan Approval
- EPFO Registration — EPF Act, 1952
- ESIC Registration — ESI Act, 1948
- Textile PCB Consent (Red Category)
- Drug Manufacturing License — Drugs & Cosmetics Act, 1940

**4 Government Schemes:**
- PM Vishwakarma Scheme
- PLI Scheme (Textiles)
- CGTMSE Credit Guarantee
- TUFS (Technology Upgradation)

---

## Team Modules

| Team Member | Responsibility |
|-------------|----------------|
| Frontend Lead | React SPA, Tailwind UI, routing, state |
| Backend Core | Express server, MongoDB, JWT auth |
| Rules Engine | Deterministic rules, regulatory data |
| Workflow & Compliance | State machine, compliance tasks, SLA |
| AI & RAG | Gemini integration, embeddings, PDF processing |

---

## License

MIT License — Built for Smart India Hackathon 2024.
