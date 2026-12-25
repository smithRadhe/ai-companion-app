# Companion App — Phase 4: Persistent Chat Messaging

## Added in this phase
- PostgreSQL-backed chat list and individual chat rooms.
- Start a private chat with any saved companion.
- Send and persist user messages.
- Message timestamps and basic sent/read status display.
- Reply-reference field foundation in the message schema.
- Chat list previews and latest-activity ordering.
- Server-side authentication and ownership checks for chat creation, reading, and sending.
- Every chat query is scoped to the authenticated user's ID.

## Run / migrate

```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```

Open `/chats` after signing in. Choose a companion to create a chat, then send messages.

## Not yet implemented
- AI-generated replies (Gemini integration is a later phase).
- WebSocket real-time delivery, typing indicators, presence, push notifications.
- True delivered/read receipts across devices. The current status field is only a foundation.
- Message editing/deletion UI, media uploads, voice notes, E2E encryption.
- Multi-member group chat orchestration. `isGroup` is only a schema foundation.
- Full reply quoting UI; replyToMessageId is stored as a foundation.

## Security
Chat reads and writes verify the session and scope records by `userId`. Do not expose Prisma operations directly to the client. Add rate limiting and abuse protection before public deployment.
