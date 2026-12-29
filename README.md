# PESUnify
> **Verified Campus Community Network & Intent-Driven Collaboration Platform**  
> *Developed for PES University CIE Project Presentation*

PESUnify is a privacy-first, student-ID-verified campus networking platform designed around **intent-based connections** — helping university students find the right collaborators, hackathon teammates, study partners, communities, events, and academic resources without turning into an algorithmic dopamine trap or an Instagram clone.

---

## Quick Start (One Command)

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


## System Architecture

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

## Testing

Run automated engine tests covering similarity formulas, team complementary fitting, semantic parsing, and escalation logic:
```bash
npm test
```
