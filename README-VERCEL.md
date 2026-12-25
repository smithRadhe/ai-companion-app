# Deploying this project to Vercel

## Requirements

- Node.js 20 or newer for local setup.
- A hosted PostgreSQL database (Neon, Supabase, or another PostgreSQL provider).
- Google OAuth web credentials.
- A Gemini API key.
- A GitHub repository connected to Vercel.

## 1. Prepare the database

Create a PostgreSQL database and copy its connection string. Keep the credentials private. For providers with pooled and direct URLs, use a direct connection for the one-time schema push where required by the provider.

## 2. Configure Google OAuth

In Google Cloud Console, create an OAuth 2.0 Web application client. Add your local callback while testing:

`http://localhost:3000/api/auth/callback/google`

After Vercel gives you a domain, add:

`https://YOUR-VERCEL-DOMAIN/api/auth/callback/google`

Use the same client ID and secret in Vercel environment variables.

## 3. Configure environment variables

Copy `.env.example` into `.env.local` for local development. Set the following in Vercel → Project → Settings → Environment Variables (Production, Preview, and Development as appropriate):

- `DATABASE_URL` — pooled PostgreSQL connection string for runtime traffic (use the provider pooler where available).
- `DIRECT_URL` — direct, non-pooled PostgreSQL connection string used by Prisma CLI operations such as schema push. Do not use the pooler URL here unless your provider explicitly supports it.
- `AUTH_SECRET` — long random secret; generate with `npx auth secret`.
- `AUTH_URL` — production URL, e.g. `https://your-project.vercel.app`.
- `AUTH_GOOGLE_ID` — Google OAuth client ID.
- `AUTH_GOOGLE_SECRET` — Google OAuth client secret.
- `GEMINI_API_KEY` — Gemini API key.
- `GEMINI_MODEL` — optional; defaults to `gemini-2.5-flash`.
- `GEMINI_EMBEDDING_MODEL` — optional; defaults to `gemini-embedding-001`.

Never prefix secrets with `NEXT_PUBLIC_`. Never commit `.env.local`.

## 4. Apply the database schema

Before the first production deployment, run these commands from the project root with `DATABASE_URL` set to the production database (or a secure one-time shell):

```bash
npm install
npx prisma generate
npx prisma db push
```

Set both `DATABASE_URL` and `DIRECT_URL` in the shell used for this one-time schema operation. Back up an existing database before applying schema changes.

Repeat `prisma db push` after future schema changes, after reviewing the Prisma diff and taking a backup. Vercel's build does not automatically mutate your production database.

## 5. Deploy

Push the complete project folder to GitHub. In Vercel, import that repository and select the Next.js framework. The included `vercel.json` configures Prisma generation and the Next.js build. Deploy after environment variables and database schema are ready.

## 6. Verify after deployment

- Open `/login` and test Google sign-in.
- Create a companion and open `/chats`.
- Send a message and confirm a Gemini response.
- Open `/memories`, `/memory-graph`, and `/psyche`.
- Check Vercel Function Logs and the database for errors.
- Test account isolation with a second test account.

## Known deployment boundaries

- The project is a responsive web app suitable for mobile browsers; native iOS/Android packaging is not included in this ZIP.
- Real-time WebSocket transport, end-to-end encryption, voice/video calling, media storage, and native push notifications are not implemented as production services.
- The personality engine is an explainable fictional heuristic, not a scientific or clinical psychological model.
- Phase 8 stores embeddings as JSON and performs similarity ranking in application code; it is not pgvector.
- A live Google OAuth flow, live database connection, and Vercel deployment must be tested with your own credentials and infrastructure.
