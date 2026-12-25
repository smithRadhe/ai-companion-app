import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";
export default async function MemoryGraphPage() {
  const session = await auth(); const userId = session?.user?.id; if (!userId) redirect("/login");
  const [memories, relations] = await Promise.all([
    prisma.memory.findMany({ where: { userId }, orderBy: { updatedAt: "desc" }, take: 100, include: { character: { select: { name: true } } } }),
    prisma.memoryRelation.findMany({ where: { userId }, orderBy: { strength: "desc" }, take: 200, include: { fromMemory: { select: { content: true } }, toMemory: { select: { content: true } } } }),
  ]);
  return <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-800"><div className="mx-auto max-w-5xl">
    <header className="mb-6 flex items-center justify-between gap-3"><div><p className="text-sm text-slate-500">Phase 8 · Memory intelligence</p><h1 className="text-2xl font-bold">Memory relationship graph</h1><p className="mt-1 text-sm text-slate-600">Saved facts and their strongest semantic links.</p></div><Link href="/memories" className="rounded-lg border bg-white px-3 py-2 text-sm">Manage memories</Link></header>
    <div className="mb-5 grid gap-3 sm:grid-cols-2"><div className="rounded-xl border bg-white p-4"><p className="text-sm text-slate-500">Saved memories</p><p className="text-2xl font-bold">{memories.length}</p></div><div className="rounded-xl border bg-white p-4"><p className="text-sm text-slate-500">Semantic relationships</p><p className="text-2xl font-bold">{relations.length}</p></div></div>
    {relations.length ? <section className="mb-6 rounded-xl border bg-white p-4"><h2 className="mb-3 font-semibold">Strongest connections</h2><ul className="space-y-3">{relations.map(r => <li key={r.id} className="rounded-lg bg-slate-50 p-3 text-sm"><p>{r.fromMemory.content}</p><p className="my-1 text-xs text-slate-400">↓ {r.relationType} · {(r.strength * 100).toFixed(0)}% similarity ↓</p><p>{r.toMemory.content}</p></li>)}</ul></section> : <p className="mb-6 rounded-xl border bg-white p-5 text-sm text-slate-600">No semantic links yet. They are created as memories are embedded and compared.</p>}
    <section className="rounded-xl border bg-white p-4"><h2 className="mb-3 font-semibold">Recent saved memories</h2>{memories.length ? <ul className="divide-y">{memories.map(m => <li key={m.id} className="py-3"><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-emerald-50 px-2 py-1 text-xs text-emerald-800">{m.kind}</span><span className="text-xs text-slate-500">{m.character?.name || "Shared memory"}</span><span className="ml-auto text-xs text-slate-400">{m.embeddingJson ? "Embedded" : "Text-only"}</span></div><p className="mt-2 text-sm">{m.content}</p></li>)}</ul> : <p className="text-sm text-slate-500">No memories saved yet.</p>}</section>
  </div></main>;
}
