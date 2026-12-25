# Phase 7 — 19-Dimensional Personality & Psyche Engine

This phase builds on Phase 6 and adds a configurable, explainable character-state engine.

## Included

- 19 tracked traits, each represented as a bounded 0–100 value:
  - Attachment: love, romanticism, affection, loyalty.
  - Defense: ego, anger, stubbornness.
  - Prosocial: sympathy, empathy, kindness, humanity, morality.
  - Affective/cognitive: happiness, emotion, sixth_sense, imagination, intelligence, knowledge, infinite_memory_resonance.
- Per-character persistent state in PostgreSQL (`CharacterPsyche`).
- Configurable baseline values per character.
- A bounded evaluator that reads each new user message, detects a small set of transparent language signals, applies gradual changes and pulls scores gently toward the baseline (homeostasis).
- Psyche directives are included in the Gemini system instruction so state can influence tone and response style.
- Dashboard entry point and `/psyche` page to inspect current values, edit baseline values, and reset a character's baseline.

## Setup / update

Extract this ZIP over the Phase 6 project or use this ZIP as the project. Keep your existing `.env.local` file and credentials.

```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```

Open `/psyche` after signing in. Existing characters receive default values when they next send a message, or you can save a custom baseline first.

## How the evaluator works

The evaluator is deliberately bounded and explainable. It looks for a limited set of conversational signals (for example, warmth, distress, conflict, curiosity, and goal-oriented language), adjusts relevant traits by small amounts, clamps every value to 0–100, and gently decays values toward the character's baseline. The evaluator is not a trained psychological model and should not be treated as a measure of the user's mental state.

“Sixth sense” is only a fictional pattern-recognition setting. It does not detect lies, reveal hidden thoughts, or provide supernatural knowledge. The character must not use these scores to manipulate the user or claim to have real human emotions.

## Important limitations

- This is a first working heuristic engine, not the final advanced emotional model. The signal dictionaries are intentionally simple and can miss context, sarcasm, multilingual phrasing, and nuanced meaning.
- Scores are updated from the user's message before Gemini generates a reply. Concurrent messages in the same character chat may need transaction/locking safeguards at production scale.
- The current engine does not yet implement learned behavioural trends, compound trigger graphs, vector-memory cross-checking, or a full character Mind Map.
- Baseline values are editable; live score values are currently displayed read-only.
- No production rate limiting, abuse monitoring, or load testing has been performed.

## Database changes

Phase 7 adds the `CharacterPsyche` table, related to the authenticated user and one character. Run `npx prisma db push` for development. For production, back up the database and use reviewed Prisma migrations rather than pushing schema changes directly.
