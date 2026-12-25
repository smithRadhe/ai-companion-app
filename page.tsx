import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createChatAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function ChatsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [chats, characters] = await Promise.all([
    prisma.chat.findMany({
      where: { userId: session.user.id },
      include: {
        character: { select: { name: true, avatarUrl: true } },
        messages: { orderBy: { createdAt: "desc" }, take: 1, select: { content: true, createdAt: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.character.findMany({
      where: { userId: session.user.id },
      orderBy: { name: "asc" },
      select: { id: true, name: true, role: true },
    }),
  ]);

  return (
    <main className="min-h-screen bg-[#e9edef]">
      <header className="bg-[#008069] px-5 py-4 text-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <div><p className="text-sm opacity-80">Companion</p><h1 className="text-2xl font-semibold">Chats</h1></div>
          <Link href="/characters" className="rounded-lg bg-white/15 px-4 py-2 text-sm hover:bg-white/25">Companions</Link>
        </div>
      </header>
      <div className="mx-auto grid max-w-4xl gap-5 px-4 py-6 md:grid-cols-[1fr_300px]">
        <section className="overflow-hidden rounded-xl bg-white shadow-sm">
          {chats.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-4xl">💬</div><h2 className="mt-3 font-semibold text-[#111b21]">No chats yet</h2>
              <p className="mt-1 text-sm text-[#667781]">Choose a companion to start a conversation.</p>
            </div>
          ) : chats.map((chat) => (
            <Link key={chat.id} href={`/chats/${chat.id}`} className="flex items-center gap-3 border-b border-[#eef1f3] p-4 hover:bg-[#f5f6f6]">
              {chat.character?.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={chat.character.avatarUrl} alt="" className="h-12 w-12 rounded-full object-cover" />
              ) : <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#d9fdd3] text-xl">✦</div>}
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-[#111b21]">{chat.title || chat.character?.name || "Group chat"}</div>
                <div className="truncate text-sm text-[#667781]">{chat.messages[0]?.content || "Start a conversation"}</div>
              </div>
              <span className="text-xs text-[#8696a0]">{chat.messages[0]?.createdAt.toLocaleDateString() ?? ""}</span>
            </Link>
          ))}
        </section>
        <aside className="h-fit rounded-xl bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-[#111b21]">Start a new chat</h2>
          <p className="mb-4 mt-1 text-sm text-[#667781]">Select one of your saved companions.</p>
          {characters.length === 0 ? (
            <Link href="/characters" className="text-sm font-medium text-[#008069] hover:underline">Create a companion first →</Link>
          ) : (
            <div className="space-y-2">
              {characters.map((character) => (
                <form key={character.id} action={createChatAction}>
                  <input type="hidden" name="characterId" value={character.id} />
                  <button className="flex w-full items-center justify-between rounded-lg border border-[#e5e9eb] px-3 py-3 text-left hover:bg-[#f5f6f6]">
                    <span><span className="block text-sm font-medium text-[#111b21]">{character.name}</span><span className="text-xs text-[#667781]">{character.role || "AI companion"}</span></span>
                    <span className="text-[#008069]">＋</span>
                  </button>
                </form>
              ))}
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
