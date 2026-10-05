# CampusConnect 🎓
> **Verified Campus Community Network & Intent-Driven Collaboration Platform**  
> *Developed for PES University CIE Project Presentation*

CampusConnect is a privacy-first, student-ID-verified campus networking platform designed around **intent-based connections** — helping university students find the right collaborators, hackathon teammates, study partners, communities, events, and academic resources without turning into an algorithmic dopamine trap or an Instagram clone.

---

## ⚡ Quick Start (One Command)

Everything runs locally without external dependencies or cloud databases.

```bash
# 1. Install all dependencies and seed the database
npm run setup

# 2. Start both server (port 4000) and client (port 5173) concurrently
npm run dev
```

Visit the app at **[http://localhost:5173](http://localhost:5173)**.

To reset the database to a fresh state at any time before or during presentation:
```bash
npm run reset
```

To run algorithm unit tests:
```bash
npm test
```

---

## 🎭 Preset Demo Personas (Password for all: `demo1234`)

| Role / Persona | Email | Purpose in CIE Presentation |
|---|---|---|
| **Chandu (Window L)** | `chandu@pesu.pes.edu` | Main presenter account (AI, Game Dev, Python, Blender) |
| **Aarav (Window R)** | `aarav@pesu.pes.edu` | High match peer (~84% Match) for live realtime connection & chat |
| **Priya (Teammate)** | `priya@pesu.pes.edu` | Complementary skill candidate (UI/UX, Figma, React) for Hackathon team |
| **Campus Admin** | `admin@pesu.pes.edu` | Moderator with access to `/admin` safety dashboard & strike escalation |
| **Spam Guy** | `spammer@pesu.pes.edu` | Bad actor account with pending reports to demonstrate disciplinary ladder |

*Tip: Use the **"Demo: [Persona]"** pill in the top-right navbar to switch identities in 1 click!*

---

## 🚀 Live Demo Script for Evaluators (8 Minutes)

1. **Verification & Smart Onboarding (1:00)**
   - Sign in as **Chandu** (`chandu@pesu.pes.edu`). Show that the public profile displays **✓ Verified PES Student**, while the internal SRN is hashed via SHA-256 and never publicly exposed.
   - Show the 3-step chip onboarding: Interests → Skills → What are you looking for?

2. **Explainable Match Scoring (1:30)**
   - On the Dashboard, show Aarav Sharma with **84% Match**.
   - Click **"Why am I seeing this?"** popover: shows the weighted Jaccard explanation (*"Both into AI & Game Dev"*, *"Both looking for Hackathon teammates"*).

3. **Controlled Connection Requests & Anti-Creep Safeguards (2:30)**
   - Send connection to Aarav. Evaluators see that a **reason** is mandatory (*Hackathon Teammate*) along with an optional intro note.
   - Show that personal contact handles (Discord, Instagram, LinkedIn) are **locked 🔒** until mutual acceptance.

4. **Real-Time Live Chat via Socket.IO (3:30)**
   - Switch to Window R (or incognito) as **Aarav**.
   - Live notification arrives via WebSockets. Click **Accept**.
   - Direct message unlocks. Send messages back and forth in real time; show typing indicators.

5. **"Find Your People" — Semantic Intent Search (4:45)**
   - Go to `/find`.
   - Click sample prompt: *"I want to build an AI game for a hackathon, I know Python and ML"*.
   - Evaluators see instant semantic decomposition:
     - **Skills You Have**: Python, Machine Learning
     - **Complementary Skills Needed**: Blender, Unity, UI/UX
     - **Pool Breakdown**: 4 Artists, 7 Game Developers, 8 Programmers
     - **Fan-Out Results**: Recommended collaborators, existing teams needing you, related communities, and upcoming events.

6. **Hackathon Hub & AI Team Matcher (6:00)**
   - Visit `/hackathon`.
   - Open team **NeuroAI** (led by Aarav).
   - Show role slots: ML (1/1 filled), UI/UX (0/1 open).
   - Click **AI Teammate Suggestions**: the algorithm identifies **Priya Rao** with complementary UI/UX and Figma skills and down-weights candidates who duplicate existing ML skills.

7. **Academic Resource Sharing & Self-Cleaning Flags (6:45)**
   - Visit `/resources`.
   - Browse CSE Sem 3 → Operating Systems → CPU Scheduling Notes.
   - Show community quality ratings ⭐ and self-cleaning flags (*Outdated Syllabus*, *Incorrect Math*).

8. **Safety Escalation & Moderator Dashboard (7:30)**
   - Report a spam message or switch to **Campus Admin** (`admin@pesu.pes.edu`).
   - Open `/admin` console. Show open reports queue, reported post context, and execute the **Progressive Disciplinary Escalation Ladder** (Warning → 24h Restriction → 7-Day Suspension → Permanent Ban).

---

## 🏛️ System Architecture

```text
React 18 + Tailwind CSS + Lucide
            │
            ▼ (HTTP / WebSockets)
Express.js Modular Monolith
 ├── Auth & Verification (SRN SHA-256 Hashing, OTP)
 ├── Social & Connections (Rate Limiter, Privacy Filter)
 ├── Match Engine (Weighted Jaccard + Explainability)
 ├── Team Matcher (Complementary Skill Fit)
 ├── Intent Parser (Semantic Rule / LLM Engine)
 ├── Realtime Chat (Socket.IO Rooms & Notifications)
 ├── Resource Library (Tree Browser & Flags)
 └── Moderation Console (Progressive Escalation Ladder)
            │
            ▼
Prisma ORM + SQLite (Zero Setup)
```

---

## 🧪 Testing

Run automated engine tests covering similarity formulas, team complementary fitting, semantic parsing, and escalation logic:
```bash
npm test
```
