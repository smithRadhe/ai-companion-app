# Phase 8 — Advanced Memory Intelligence

Phase 8 extends the Phase 6 memory store with:

- Gemini embedding generation (`GEMINI_EMBEDDING_MODEL`, default `gemini-embedding-001`).
- Per-user and per-companion memory retrieval ranked by cosine similarity, lexical relevance, recency, and scope.
- Graceful lexical fallback when the embedding endpoint is unavailable or an older memory has no vector.
- A persisted `MemoryRelation` graph for high-similarity memory pairs.
- `/memory-graph` review page for saved memories and their strongest links.
- Safer extraction JSON parsing that tolerates Markdown code fences and surrounding text.

Vectors are stored as JSON arrays in PostgreSQL and compared in application code. This is semantic embedding retrieval, but it is **not pgvector** and does not use a database vector index. For large datasets, migrate to pgvector or a dedicated vector database.

## Database update

Set both `DATABASE_URL` (pooled runtime connection) and `DIRECT_URL` (direct database connection) before running:

```bash
npx prisma generate
npx prisma db push
```

This applies the Phase 8 `embeddingJson`, `importance`, and `MemoryRelation` schema additions to an existing Phase 7 database. Review the Prisma schema changes and back up production data before applying them. Back up production data before schema changes.
