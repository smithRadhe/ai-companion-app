# Companion App — Phase 3: AI Character Creation

Phase 3 adds account-owned AI companion creation and editing backed by PostgreSQL.

## Features
- Create multiple companions with name, identity, role, personality, appearance, backstory, shared notes, boundaries, and optional avatar URL.
- View the signed-in user's saved companion list.
- Edit and delete companions.
- Every database operation derives the owner from the server-verified Auth.js session.
- Character reads and mutations are scoped by both character ID and authenticated user ID.
- Character records cascade-delete with the owning account.

## Setup / migration
From the `companion-app` folder:

```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```

Sign in, then open `http://localhost:3000/characters` or use the **Manage companions** link in the dashboard.

## Phase 3 scope limits
- Character creation is stored in PostgreSQL; Phase 1 demo chats are still local-only.
- Avatar is an externally hosted image URL; upload/storage is not included.
- Characters do not yet generate AI replies. Gemini integration, memory retrieval, psyche engine, and multi-companion group orchestration are later phases.
- Before production, validate avatar URL schemes/domains, add rate limiting and moderation, and implement account export/deletion flows.
