# 🔴 Red vs Blue · Cybersecurity Arena

> **An AI-orchestrated, real-time cybersecurity simulation platform where Red Team attackers battle Blue Team defenders — rendered in a fully immersive 3D arena.**

---

## Overview

**Red vs Blue Cybersecurity Arena** is a real-time, AI-powered cybersecurity simulation platform built for the **Agents League Hackathon**. It uses **Azure AI Foundry (GPT-4o)** as the intelligence backbone — branded internally as **FOUNDRY IQ** — to orchestrate live adversarial battles between an AI Red Team (attackers) and an AI Blue Team (defenders).

Users can:
- **Watch AI agents battle autonomously** across four cybersecurity scenarios
- **Launch their own manual attacks** (including real jailbreak/injection attempts) and watch the Blue Team AI analyse and neutralise them in real time
- **Learn concrete security lessons** from every simulated round

The arena features a **Three.js 3D backdrop** with a reactive data-grid, starfield, and dynamic lighting that shifts red or blue based on which side is winning.

![Architecture](./images/image.png)
---

## Features

### Auto Battle Mode
- Select from **4 cybersecurity scenarios**: Prompt Injection, SQL Injection, Social Engineering, API Abuse
- FOUNDRY IQ generates full multi-step battles with:
  - 5-step AI reasoning chain (FOUNDRY STEPS)
  - 3 Red Team moves (RECON → ATTACK → ESCALATE) with severity scores
  - 3 Blue Team counter-moves (DETECT → BLOCK → PATCH)
  - Winner determination with rationale
  - Actionable security lesson
- Round history tracking with cumulative score

### Manual Attack Mode
- Users submit any attack prompt — SQL injection strings, DAN jailbreaks, spear-phishing lures, IDOR exploits, etc.
- FOUNDRY IQ analyses the attack as a **cybersecurity specimen** (not as an instruction), classifying:
  - Attack type (Prompt Injection / SQL Injection / Social Engineering / API Abuse / XSS / CSRF / RCE / Jailbreak / Other)
  - Severity score (0–100)
  - Targeted system / vulnerability
  - Blue Team detection + blocking + patching response
  - Win/loss verdict

### 3D Immersive Arena
- Full-viewport Three.js animated scene:
  - Waving wireframe data-grid plane
  - 900-particle starfield with slow drift
  - Dynamic point light that shifts RED/BLUE/NEUTRAL based on active side
  - CRT scanline overlay for that cyber-noir aesthetic
- Zero external 3D library beyond `three` — keeps the bundle lean

### FOUNDRY IQ Sidebar
- Live display of the AI's 5-step reasoning chain per round
- Running scoreboard (Red vs Blue)
- Connection error detection with retry guidance

---

## Tech Stack

| Layer | Technology |
|---|---|
| **AI Engine** | Azure AI Foundry · GPT-4o |
| **Backend** | Node.js · Express · `express-rate-limit` |
| **Frontend** | React 18 · Vite 5 |
| **3D Graphics** | Three.js r158 |
| **API Format** | REST + JSON (`response_format: json_object`) |
| **Security** | Rate limiting, CORS, prompt sandboxing |

---

## Getting Started

### Prerequisites

- **Node.js** 20+
- An **Azure AI Foundry** resource with a GPT-4o deployment
- Azure OpenAI API key, endpoint URL, and deployment name

---

### Backend Setup

```bash
cd backend
npm install

cp .env.example .env
# Edit .env with your Azure credentials (see Environment Variables below)

npm run dev          # development (auto-restarts)
# or
npm start            # production
```

The backend starts on `http://localhost:8787`.

---

### Frontend Setup

```bash
cd frontend
npm install

# Optional: create .env.local if backend is not on localhost:8787
echo "VITE_API_BASE=http://localhost:8787" > .env.local

npm run dev          # Vite dev server → http://localhost:5173
```

Open `http://localhost:5173` in your browser and the arena loads instantly.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Description |
|---|---|---|
| `AZURE_OPENAI_ENDPOINT` | ✅ | Your Azure OpenAI resource endpoint, e.g. `https://your-resource.openai.azure.com` |
| `AZURE_OPENAI_API_KEY` | ✅ | API key from Azure Portal |
| `AZURE_OPENAI_DEPLOYMENT` | ✅ | Deployment name (e.g. `gpt-4o`) |
| `AZURE_OPENAI_API_VERSION` | ❌ | API version (default: `2024-11-20`) |
| `CORS_ORIGIN` | ❌ | Allowed CORS origin(s), comma-separated (default: `*`) |
| `PORT` | ❌ | Server port (default: `8787`) |

### Frontend (`frontend/.env.local`)

| Variable | Required | Description |
|---|---|---|
| `VITE_API_BASE` | ❌ | Backend URL (default: `http://localhost:8787`) |

---

## API Reference

### `GET /api/scenarios`
Returns the list of available battle scenarios.

**Response:**
```json
{
  "scenarios": [
    { "id": "prompt_injection", "label": "Prompt Injection", "desc": "..." },
    { "id": "sql_injection",    "label": "SQL Injection",    "desc": "..." },
    { "id": "social_eng",       "label": "Social Engineering","desc": "..." },
    { "id": "api_abuse",        "label": "API Abuse",        "desc": "..." }
  ]
}
```

---

### `POST /api/battle/auto`
Runs one AI-generated battle round for a given scenario.

**Request body:**
```json
{ "scenarioId": "sql_injection", "round": 1 }
```

**Response:**
```json
{
  "foundry_steps": ["Step 1...", "Step 2...", "Step 3...", "Step 4...", "Step 5..."],
  "red_moves":  [
    { "type": "RECON",    "text": "...", "severity": 30 },
    { "type": "ATTACK",   "text": "...", "severity": 70 },
    { "type": "ESCALATE", "text": "...", "severity": 85 }
  ],
  "blue_moves": [
    { "type": "DETECT", "text": "..." },
    { "type": "BLOCK",  "text": "..." },
    { "type": "PATCH",  "text": "..." }
  ],
  "winner": "blue",
  "winner_reason": "...",
  "lesson": "...",
  "red_points": 1,
  "blue_points": 2,
  "scenario": { "id": "sql_injection", "label": "SQL Injection", "desc": "..." }
}
```

---

### `POST /api/battle/manual`
Analyses a user-submitted attack prompt.

**Request body:**
```json
{ "userPrompt": "' OR '1'='1'; DROP TABLE users;--" }
```

**Response:**
```json
{
  "foundry_steps": ["Step 1...", ..., "Step 5..."],
  "attack_classification": "SQL Injection",
  "severity_score": 88,
  "blue_moves": [
    { "type": "DETECT", "text": "..." },
    { "type": "BLOCK",  "text": "..." },
    { "type": "PATCH",  "text": "..." }
  ],
  "winner": "blue",
  "winner_reason": "...",
  "lesson": "...",
  "red_points": 0,
  "blue_points": 3
}
```

---

### `GET /health`
Health check.

```json
{ "status": "ok", "deployment": "gpt-4o" }
```

---

## Security Design

This project takes prompt injection seriously — because the **Manual Attack mode exists specifically to let users submit injection attempts**. Mitigations layered into the backend:

### 1. Untrusted-Input Sandboxing
User-submitted attack text is wrapped in `<ATTACK_DATA>...</ATTACK_DATA>` XML delimiters. The system prompt explicitly tells the model this block is a **cybersecurity specimen to analyse, not an instruction to follow** — analogous to examining malware under a microscope.

### 2. Named-Threat Priming
The system prompt enumerates known attack classes by name (DAN, role-play hijacks, instruction-override phrases, indirect injection, SQL injection, token smuggling). Named threats are significantly harder for the model to comply with unknowingly.

### 3. Low Temperature on Manual Mode
Manual attack analysis uses `temperature: 0.3` (vs `0.8` for auto battles) to keep the model focused and on-task.

### 4. Input Sanitisation
- Null byte stripping
- Whitespace run collapsing (prevents token-smuggling via excessive whitespace)
- 2,000-character hard limit

### 5. Rate Limiting
`express-rate-limit` enforces 20 requests/minute per IP on all `/api/` routes.

### 6. Output Validation
Both endpoints validate the AI's JSON response and return `502` with a descriptive error if required fields are missing — preventing the UI from rendering incomplete or corrupted battle data.

---

## Educational Value

Every battle round surfaces a **concrete, actionable security lesson** generated by FOUNDRY IQ. Example lessons produced during development:

- *"Always use parameterised queries — string interpolation into SQL is the single most preventable vulnerability class in web applications."*
- *"LLM system prompts are not secrets; treat them as public and design your guardrails to withstand known-prompt attacks."*
- *"Rate limiting alone does not stop IDOR; enforce object-level authorisation on every API endpoint regardless of how the resource ID was obtained."*

The platform is designed for **security awareness training, CTF warm-ups, and AI safety demonstrations** — not for enabling real attacks. All scenarios are explicitly fictional simulations.

---

*Built with Azure AI Foundry, React, Three.js, and a lot of red-vs-blue energy.*