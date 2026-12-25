# Phase 6 — Companion Memory System

This phase builds on Phase 5 and adds persistent, account-scoped memory.

## Added in this phase

- **Short-term context:** the Gemini chat request now includes up to the latest 40 messages (Phase 5 used 20).
- **Long-term memory store:** saved memories are stored in PostgreSQL and can be shared across all companions or scoped to one companion.
- **Automatic memory extraction:** after every fifth user message in a chat, Gemini is asked to extract up to three durable, explicitly stated facts/preferences/goals/boundaries/events. Extraction is best-effort; a failure does not prevent the assistant reply.
- **Memory manager:** visit `/memories` to add, review, and delete saved memories.
- **Medium-term conversation summary:** after each 20-message milestone, Gemini refreshes a compact summary for that chat. The summary is included in later prompts.
- **Privacy boundaries:** all memory reads and writes are scoped to the authenticated user's ID. Character-specific memories are only loaded for the character in the current chat.

## Setup / update

1. Extract this ZIP over your Phase 5 project, or use this ZIP as the project.
2. Copy any existing `.env.local` values into the project root if needed.
3. Run:

```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```

4. Sign in and open `/memories`, or open a companion chat and continue chatting.

`prisma db push` updates the development database schema with the new `ConversationSummary` table and relations. Back up production data before schema changes; use reviewed Prisma migrations for production.

## Important limitations

- Phase 6 originally used recent-record retrieval only. In this combined Phase 6–8 build, Phase 8 adds optional embedding generation and semantic ranking; legacy memories without embeddings continue to use lexical fallback.
- Automatic extraction runs every fifth user message per chat and may occasionally miss a fact or phrase something imperfectly. Review memories in `/memories` and delete anything incorrect.
- The 20-message summary refresh is milestone-based. It is not a continuously running background job.
- The app does not yet provide a full memory export/import workflow, retention scheduler, or cross-chat entity graph.
- Gemini API calls can incur usage charges and are subject to your Google AI Studio project quota.
- Do not store passwords, payment credentials, or highly sensitive personal information in companion memory.

## Environment

Keep the Phase 5 variables configured:

```env
DATABASE_URL="your-pooled-postgresql-connection-string"
DIRECT_URL="your-direct-postgresql-connection-string"
AUTH_SECRET="your-long-random-secret"
AUTH_GOOGLE_ID="your-google-oauth-client-id"
AUTH_GOOGLE_SECRET="your-google-oauth-client-secret"
GEMINI_API_KEY="your-gemini-api-key"
GEMINI_MODEL="gemini-2.5-flash"
```

Never commit `.env.local` or expose `GEMINI_API_KEY` in browser-side code.
