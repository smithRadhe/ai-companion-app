# Character Profile & Portrait Studio — add-on for the existing Companion app

This is an add-on for the existing `companion-app` project, not a standalone app.

## Features included
- Expanded profile: About, stable character ID, location, bio, desires/goals, existing identity/personality/backstory/appearance/boundaries.
- Favourite music title + playable audio URL (click Play).
- Favourite toggle and Block/Unblock toggle.
- Media gallery from hosted image/video/audio URLs.
- Ten editable portrait prompt styles; user can edit the prompt and request a generated portrait using the configured Gemini API key.
- Character ownership checks on server actions and portrait API.

## Install into your existing GitHub repository
1. Download and extract this ZIP on your computer.
2. Open your existing GitHub repository (the same repo already connected to Vercel).
3. Upload the contents of this ZIP into the repository root, keeping the folder paths. GitHub should merge the folders. Do not upload the outer `character-profile-feature` folder as an extra nested folder.
4. Open `prisma/schema.prisma`. Inside the existing `model Character { ... }`, add the fields shown in `prisma/character-profile-fields.prisma.txt` (do not replace the whole schema).
5. Commit the changes.
6. In GitHub Codespaces terminal, from the project root, run:
   ```bash
   npm install
   npx prisma generate
   npx prisma db push
   ```
   Use the same `DATABASE_URL` and `DIRECT_URL` values as your Vercel production database. Do not run `prisma db push` against a different/test database by mistake.
7. Ensure `GEMINI_API_KEY` is set in Vercel → Project → Settings → Environment Variables. Portrait generation uses this key. The default image model can be changed with `GEMINI_IMAGE_MODEL`.
8. Redeploy on Vercel.

## Where the files go
- `app/characters/[id]/page.tsx` — new character profile page, URL `/characters/CHARACTER_ID`.
- `app/characters/[id]/profile-actions.ts` — save profile and favourite/block actions.
- `app/api/characters/[id]/portraits/route.ts` — authenticated portrait generation endpoint.
- `prisma/character-profile-fields.prisma.txt` — fields to add to the existing Character model.

## Important limits / setup
- Music playback works when `favouriteMusicUrl` points to a browser-playable audio file (MP3, WAV, OGG, etc.). The URL must permit playback.
- Media gallery uses hosted URLs. This pack does not include permanent file storage/upload because Vercel's local filesystem is temporary. To enable real uploads from the device, connect Cloudinary, UploadThing, or S3 and add its credentials; do not store large files directly in PostgreSQL.
- The ten portrait choices are editable prompt presets, not ten pre-made images. Actual generation calls Gemini's image-generation model and requires an API key and model access. Generated images are returned for preview/download; permanent gallery storage requires an image storage provider.
- “Character's desires” are fictional profile/personality settings, not independent consciousness or real human feelings. The character's responses can reflect the goals/desires written in the profile.
- This add-on is designed for the current Prisma Character model in the audited project ZIP. Keep a backup/commit before changing production schema.
