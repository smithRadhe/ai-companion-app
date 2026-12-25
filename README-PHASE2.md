# Companion App — Phase 2: Google Authentication + PostgreSQL

This phase adds a real Google sign-in flow and a PostgreSQL/Prisma data foundation to the Phase 1 WhatsApp-style UI.

## Included
- Auth.js Google OAuth provider (OpenID Connect scopes: `openid email profile`)
- Database-backed sessions using Prisma
- Server-side route protection for `/`
- Account page showing the signed-in profile and sign-out action
- PostgreSQL schema for users, Google accounts, sessions, characters, chats, messages, and memories
- Cascading ownership relations and user-scoped indexes

## Important scope notes
- The chat dashboard is still the Phase 1 local demo. Its messages/characters are not yet read from or written to PostgreSQL.
- This phase does not yet implement Gemini, vector embeddings, real-time WebSockets, end-to-end encryption, voice/video, or row-level security policies.
- Auth.js stores Google's stable provider account identifier in `Account.providerAccountId`; this is the Google subject identifier (`sub`) for the linked Google account.
- App sign-out clears the app session. It does not sign the person out of Google itself.
- Before production, add server-side ownership checks to every data API and consider PostgreSQL RLS as defense in depth.

## Requirements
- Node.js 20+
- PostgreSQL database
- Google Cloud project with OAuth consent screen configured

## Setup

1. Extract this project and open the `companion-app` folder.
2. Copy `.env.example` to `.env.local`.
3. Fill in `DATABASE_URL`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`, and `AUTH_GOOGLE_SECRET`.
4. In Google Cloud Console, create an OAuth Client ID of type **Web application**.
5. Add this exact local redirect URI to **Authorized redirect URIs**:

   `http://localhost:3000/api/auth/callback/google`

6. Add `http://localhost:3000` to **Authorized JavaScript origins** if the Google Console form requests it.
7. Install and initialize:

   ```bash
   npm install
   npx prisma generate
   npx prisma db push
   npm run dev
   ```

8. Open `http://localhost:3000`. You should be redirected to `/login`.

For production, set `AUTH_URL` to the deployed HTTPS origin and add this exact callback URI in Google Cloud:

`https://YOUR_DOMAIN/api/auth/callback/google`

The callback URI must match exactly, including scheme, host, path, and port.

## Useful commands

```bash
npm run dev
npm run build
npx prisma studio
npx prisma db push
```

## Security checklist before public launch
- Use HTTPS and a strong unique `AUTH_SECRET`.
- Keep `.env.local` out of Git; never expose OAuth secrets in browser code.
- Configure Google OAuth consent screen and production authorized domains.
- Add authorization checks to all future character/chat/message/memory endpoints. Always scope database queries by the authenticated `session.user.id`; never trust a client-supplied `userId`.
- Add rate limiting, audit logging, account deletion/export, and session management before production.
