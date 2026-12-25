import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createMemoryAction, deleteMemoryAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function MemoriesPage() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const [memories, characters] = await Promise.all([
    prisma.memory.findMany({
      where: { userId },
      include: { character: { select: { name: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.character.findMany({
      where: { userId },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <main className="min-h-screen bg-[#f0f2f5] px-4 py-8 text-slate-800">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm text-slate-500">Companion workspace</p>
            <h1 className="text-2xl font-bold">Memory manager</h1>
            <p className="mt-1 text-sm text-slate-600">Review and control facts and notes used as conversation context.</p>
          </div>
          <div className="flex gap-2"><Link href="/memory-graph" className="rounded-lg border bg-white px-3 py-2 text-sm">Memory graph</Link><Link href="/" className="rounded-lg border bg-white px-3 py-2 text-sm">Back to chats</Link></div>
        </div>

        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 font-semibold">Save a memory</h2>
          <form action={createMemoryAction} className="space-y-3">
            <textarea name="content" required maxLength={3000} rows={3}
              placeholder="Example: I prefer concise answers and enjoy science-fiction stories."
              className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-emerald-500" />
            <div className="flex flex-wrap gap-3">
              <select name="kind" className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                <option value="note">General note</option>
                <option value="preference">Preference</option>
                <option value="fact">Personal fact</option>
                <option value="goal">Goal</option>
                <option value="boundary">Boundary</option>
                <option value="event">Important event</option>
              </select>
              <select name="characterId" className="min-w-40 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                <option value="">Shared across companions</option>
                {characters.map((c) => <option key={c.id} value={c.id}>{c.name} only</option>)}
              </select>
              <button className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Save memory</button>
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Saved memories ({memories.length})</h2>
            <span className="text-xs text-slate-500">Private to your account</span>
          </div>
          {memories.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">No memories saved yet. Add one above to give your companions useful context.</p>
          ) : (
            <div className="space-y-3">
              {memories.map((memory) => (
                <article key={memory.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-emerald-50 px-2 py-1 font-medium text-emerald-800">{memory.kind}</span>
                    <span className="text-slate-500">{memory.character?.name || "Shared memory"}</span>
                    <span className="ml-auto text-slate-400">{memory.updatedAt.toLocaleDateString()}</span>
                  </div>
                  <p className="whitespace-pre-wrap text-sm">{memory.content}</p>
                  <form action={deleteMemoryAction} className="mt-3 text-right">
                    <input type="hidden" name="id" value={memory.id} />
                    <button className="text-xs font-medium text-rose-600 hover:underline">Delete</button>
                  </form>
                </article>
              ))}
            </div>
          )}
        </section>
        <p className="mt-4 text-xs leading-5 text-slate-500">Memory is optional. Avoid saving passwords, payment details, or other highly sensitive information. Deleting a saved memory removes that record from this app's database.</p>
      </div>
    </main>
  );
}
