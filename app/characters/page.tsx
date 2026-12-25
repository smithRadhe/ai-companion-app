import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createCharacterAction, deleteCharacterAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function CharactersPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const characters = await prisma.character.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true, name: true, identity: true, role: true, personality: true,
      appearance: true, backstory: true, notes: true, boundaries: true,
      avatarUrl: true, createdAt: true,
    },
  });

  return (
    <main className="min-h-screen bg-[#e9edef]">
      <header className="bg-[#008069] px-5 py-4 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div>
            <p className="text-sm opacity-80">Companion Studio</p>
            <h1 className="text-2xl font-semibold">Your AI companions</h1>
          </div>
          <div className="flex gap-2"><Link href="/chats" className="rounded-lg bg-white/15 px-4 py-2 text-sm hover:bg-white/25">Open chats</Link><Link href="/" className="rounded-lg bg-white/15 px-4 py-2 text-sm hover:bg-white/25">Dashboard</Link></div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-7 lg:grid-cols-[minmax(0,1fr)_390px]">
        <section>
          <div className="mb-4 flex items-end justify-between">
            <div>
              <h2 className="text-xl font-semibold text-[#111b21]">Created companions</h2>
              <p className="mt-1 text-sm text-[#667781]">{characters.length} saved to your account</p>
            </div>
          </div>

          {characters.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#b8c5cc] bg-white p-8 text-center">
              <div className="text-4xl">✦</div>
              <h3 className="mt-3 font-semibold text-[#111b21]">Your companion list is empty</h3>
              <p className="mt-1 text-sm text-[#667781]">Create your first character using the form.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {characters.map((character) => (
                <article key={character.id} className="overflow-hidden rounded-2xl bg-white shadow-sm">
                  <div className="flex items-center gap-3 border-b border-[#eef1f3] p-4">
                    {character.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={character.avatarUrl} alt="" className="h-12 w-12 rounded-full object-cover" />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#d9fdd3] text-xl">✦</div>
                    )}
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-[#111b21]">{character.name}</h3>
                      <p className="truncate text-xs text-[#667781]">{character.role || character.identity || "AI companion"}</p>
                    </div>
                  </div>
                  <div className="space-y-2 p-4 text-sm text-[#54656f]">
                    {character.identity && <p><strong className="text-[#111b21]">Identity:</strong> {character.identity}</p>}
                    {character.personality && <p className="line-clamp-3"><strong className="text-[#111b21]">Personality:</strong> {character.personality}</p>}
                    {character.appearance && <p className="line-clamp-2"><strong className="text-[#111b21]">Appearance:</strong> {character.appearance}</p>}
                    {character.backstory && <p className="line-clamp-2"><strong className="text-[#111b21]">Backstory:</strong> {character.backstory}</p>}
                    {character.notes && <p className="line-clamp-2"><strong className="text-[#111b21]">Shared notes:</strong> {character.notes}</p>}
                    {character.boundaries && <p className="line-clamp-2"><strong className="text-[#111b21]">Boundaries:</strong> {character.boundaries}</p>}
                  </div>
                  <div className="flex items-center justify-between border-t border-[#eef1f3] px-4 py-3">
                    <Link href={`/characters/${character.id}/edit`} className="text-sm font-medium text-[#008069] hover:underline">Edit character</Link>
                    <form action={deleteCharacterAction}>
                      <input type="hidden" name="id" value={character.id} />
                      <button className="text-sm text-red-600 hover:underline" type="submit">Delete</button>
                    </form>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <aside className="h-fit rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-[#111b21]">Create a companion</h2>
          <p className="mb-4 mt-1 text-sm text-[#667781]">Define the character's identity, personality and boundaries.</p>
          <form action={createCharacterAction} className="space-y-3">
            <Field label="Name *" name="name" placeholder="e.g. Maya" required />
            <Field label="Identity" name="identity" placeholder="Who are they?" />
            <Field label="Role" name="role" placeholder="Friend, mentor, partner..." />
            <Area label="Personality" name="personality" placeholder="Warm, witty, thoughtful..." />
            <Area label="Appearance" name="appearance" placeholder="Describe their visual appearance..." />
            <Area label="Backstory" name="backstory" placeholder="Their history and important context..." />
            <Area label="Shared notes" name="notes" placeholder="Facts or preferences to keep in mind..." />
            <Area label="Boundaries" name="boundaries" placeholder="Topics or behaviors to avoid..." />
            <Field label="Avatar image URL (optional)" name="avatarUrl" placeholder="https://..." />
            <button type="submit" className="w-full rounded-lg bg-[#008069] px-4 py-3 font-semibold text-white hover:bg-[#006f5b]">Save companion</button>
          </form>
        </aside>
      </div>
    </main>
  );
}

function Field({ label, name, placeholder, required = false }: { label: string; name: string; placeholder?: string; required?: boolean }) {
  return (
    <label className="block text-sm font-medium text-[#34454d]">
      {label}
      <input name={name} placeholder={placeholder} required={required} maxLength={name === "name" ? 80 : 2000}
        className="mt-1 w-full rounded-lg border border-[#d8e0e5] px-3 py-2.5 text-sm outline-none focus:border-[#008069]" />
    </label>
  );
}

function Area({ label, name, placeholder }: { label: string; name: string; placeholder?: string }) {
  return (
    <label className="block text-sm font-medium text-[#34454d]">
      {label}
      <textarea name={name} rows={3} maxLength={4000} placeholder={placeholder}
        className="mt-1 w-full resize-y rounded-lg border border-[#d8e0e5] px-3 py-2.5 text-sm outline-none focus:border-[#008069]" />
    </label>
  );
}
