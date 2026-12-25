# Companion — WhatsApp-inspired AI companion app

A responsive Next.js App Router application with Google sign-in, PostgreSQL persistence, companion profiles, private chat history, Gemini-powered replies, memory management, and a 19-dimension fictional personality engine.

## Current project contents

- Google OAuth through Auth.js / NextAuth and Prisma adapter.
- PostgreSQL-backed users, companions, chats, messages, memories, summaries, psyche scores, and memory relationships.
- Server-side Gemini chat generation; API keys are never sent to the browser.
- Short-term context from the latest 40 messages.
- Automatic long-term memory extraction every fifth user message and conversation summaries at 20-message milestones.
- Phase 8 Gemini embeddings, cosine/lexical relevance ranking, recency weighting, and memory relationship links.
- `/memories`, `/memory-graph`, and `/psyche` protected pages.
- Root route sends authenticated users to the database-backed `/chats` page; the former Phase 1 localStorage demo homepage has been removed.

## Local setup

Requirements: Node.js 20+, npm, PostgreSQL, Google OAuth credentials, and a Gemini API key.

```bash
npm install
cp .env.example .env.local
# Fill in DATABASE_URL, DIRECT_URL, AUTH_SECRET, AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET, GEMINI_API_KEY
npx prisma generate
npx prisma db push
npm run dev
```

Open `http://localhost:3000`.

## Deployment

Follow [README-VERCEL.md](README-VERCEL.md) for the complete GitHub + Vercel + PostgreSQL + Google OAuth setup.

## Development phases

- [Phase 6 — Advanced AI Memory](README-PHASE6.md)
- [Phase 7 — Personality & Psyche Engine](README-PHASE7.md)
- [Phase 8 — Advanced Memory Intelligence](README-PHASE8.md)

## Important limitations

This is a web application that adapts to mobile browsers, not a compiled native iOS/Android app. Production WebSocket messaging, end-to-end encryption, voice/video calling, media storage, native push notifications, and native app packaging are not included. The 19 personality values are fictional heuristic character-state values, not clinical measurements. Phase 8 vectors are JSON-stored and ranked in application code, not pgvector.

The source archive has been statically inspected and ZIP integrity can be checked, but a successful dependency install, TypeScript/Next.js production build, live database test, OAuth test, Gemini API test, and Vercel deployment require network access and your own credentials. Do not treat the archive as production-verified until those checks pass.
