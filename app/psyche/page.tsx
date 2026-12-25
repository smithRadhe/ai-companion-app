import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { DEFAULT_BASELINE, TRAITS, parseScores } from "@/lib/psyche-engine";
import { resetPsycheBaselineAction, savePsycheBaselineAction } from "./actions";

export const dynamic = "force-dynamic";

const groups = [
  { title: "Attachment", traits: ["love", "romanticism", "affection", "loyalty"] },
  { title: "Defense", traits: ["ego", "anger", "stubbornness"] },
  { title: "Prosocial", traits: ["sympathy", "empathy", "kindness", "humanity", "morality"] },
  { title: "Affective & cognitive", traits: ["happiness", "emotion", "sixth_sense", "imagination", "intelligence", "knowledge", "infinite_memory_resonance"] },
] as const;

function label(key: string) {
  return key.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export default async function PsychePage() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const characters = await prisma.character.findMany({
    where: { userId },
    include: { psyche: true },
    orderBy: { name: "asc" },
  });

  return (
    <main className="min-h-screen bg-[#f0f2f5] px-4 py-8 text-slate-800">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm text-slate-500">Companion workspace</p>
            <h1 className="text-2xl font-bold">Personality & psyche engine</h1>
            <p className="mt-1 text-sm text-slate-600">Review the fictional character-state values and adjust each companion's starting baseline.</p>
          </div>
          <Link href="/" className="rounded-lg border bg-white px-3 py-2 text-sm">Back to chats</Link>
        </div>

        <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          These are creative character settings, not clinical or scientific measurements of a person. “Sixth sense” is treated only as a fictional pattern-recognition trait—not lie detection or supernatural insight.
        </div>

        {characters.length === 0 ? (
          <div className="rounded-xl bg-white p-6 text-sm">Create a companion first to configure its personality.</div>
        ) : (
          <div className="space-y-5">
            {characters.map((character) => {
              const scores = parseScores(character.psyche?.scoresJson);
              const baseline = parseScores(character.psyche?.baselineJson);
              return (
                <section key={character.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-semibold">{character.name}</h2>
                      <p className="text-xs text-slate-500">{character.psyche ? `Last evaluated ${character.psyche.evaluatedAt.toLocaleString()}` : "Baseline values will initialize on the next chat message."}</p>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">19 traits</span>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    {groups.map((group) => (
                      <div key={group.title} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <h3 className="mb-3 text-sm font-semibold">{group.title}</h3>
                        <div className="space-y-3">
                          {group.traits.map((trait) => {
                            const value = scores[trait as keyof typeof scores];
                            return (
                              <div key={trait}>
                                <div className="mb-1 flex justify-between text-xs">
                                  <span>{label(trait)}</span><strong>{value}/100</strong>
                                </div>
                                <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                                  <div className="h-full rounded-full bg-emerald-500" style={{ width: `${value}%` }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  <details className="mt-5 rounded-xl border border-slate-200 p-3">
                    <summary className="cursor-pointer text-sm font-semibold">Edit baseline values</summary>
                    <form action={savePsycheBaselineAction} className="mt-4">
                      <input type="hidden" name="characterId" value={character.id} />
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                        {TRAITS.map((trait) => (
                          <label key={trait} className="text-xs text-slate-600">
                            <span className="mb-1 block">{label(trait)}</span>
                            <input name={trait} type="number" min="0" max="100" defaultValue={baseline[trait]} className="w-full rounded-lg border border-slate-300 px-2 py-2 text-sm text-slate-900" />
                          </label>
                        ))}
                      </div>
                      <button className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">Save baseline</button>
                    </form>
                    <form action={resetPsycheBaselineAction} className="mt-2">
                      <input type="hidden" name="characterId" value={character.id} />
                      <button className="text-xs font-medium text-rose-600 hover:underline">Reset all values to defaults</button>
                    </form>
                  </details>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
