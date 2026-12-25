# Companion App — Phase 5: Gemini AI Integration

## What this phase adds
- Gemini SDK integration on the server.
- A protected API endpoint for sending chat messages to Gemini.
- Character-specific system instructions using identity, role, personality, appearance, backstory, shared notes, and boundaries.
- Up to the latest 20 stored messages are included as conversation context.
- User and assistant messages are persisted in PostgreSQL.
- Loading state and error feedback in the chat composer.
- The Gemini API key is read only by the server and is never sent to the browser.

## Setup

1. Create a Gemini API key in Google AI Studio.
2. Add these values to `.env.local`:

   ```env
   GEMINI_API_KEY="your-real-api-key"
   GEMINI_MODEL="gemini-2.5-flash"
   ```

3. Install dependencies and run:

   ```bash
   npm install
   npx prisma generate
   npx prisma db push
   npm run dev
   ```

4. Sign in, open `/chats`, choose a companion, and send a message.

## Model selection
`GEMINI_MODEL` is configurable. The example default is `gemini-2.5-flash`; check the current model availability and quota in your Google AI Studio project and change the value if needed.

## Important limitations
- This is request/response text chat, not token-by-token streaming.
- It includes the latest 20 messages as context; persistent semantic/long-term memory and vector search are not implemented yet.
- No image input, audio, TTS, selfies, proactive check-ins, or 19-dimensional psyche engine yet.
- No production-grade rate limiting, per-user quotas, moderation pipeline, or retry queue. Add these before public launch.
- The API route saves the user's message before calling Gemini. If generation fails, the message remains stored and the endpoint returns an error.
- This phase does not implement real-time WebSockets or multi-member AI group orchestration.

## Troubleshooting
- `Gemini is not configured`: add `GEMINI_API_KEY` to `.env.local` and restart the dev server.
- Authentication or permission errors: verify the key belongs to the intended Google AI Studio project.
- Model not found: set `GEMINI_MODEL` to a currently available model in your project.
- Quota errors: review the project's quota and billing settings.
