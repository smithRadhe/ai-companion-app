import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import ChatComposer from "./ChatComposer";

export const dynamic = "force-dynamic";

export default async function ChatRoomPage({ params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const chat = await prisma.chat.findFirst({
    where: { id: params.id, userId: session.user.id },
    include: {
      character: { select: { name: true, role: true, avatarUrl: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 500 },
    },
  });
  if (!chat) notFound();

  const title = chat.title || chat.character?.name || "Group chat";
  const messages = [...chat.messages].reverse();

  return (
    <main className="flex min-h-screen flex-col bg-[#efeae2]">
      <header className="sticky top-0 z-10 flex items-center gap-3 bg-[#008069] px-4 py-3 text-white shadow-sm">
        <Link href="/chats" aria-label="Back to chats" className="rounded-full px-2 py-1 text-xl hover:bg-white/10">←</Link>
        {chat.character?.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={chat.character.avatarUrl} alt="" className="h-10 w-10 rounded-full object-cover" />
        ) : <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#d9fdd3] text-[#008069]">✦</div>}
        <div className="min-w-0"><h1 className="truncate font-semibold">{title}</h1><p className="text-xs text-white/75">{chat.character?.role || "Companion chat"}</p></div>
        <Link href="/characters" className="ml-auto text-sm text-white/90 hover:underline">Manage</Link>
      </header>

      <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-3 py-5">
        <div className="mb-4 self-center rounded-lg bg-[#fff5c4] px-3 py-2 text-center text-xs text-[#54656f] shadow-sm">
          Your companion is powered by Gemini. Replies are generated when you send a message.
        </div>
        <div className="flex flex-1 flex-col gap-2">
          {messages.length === 0 ? (
            <div className="m-auto rounded-xl bg-white/80 px-5 py-4 text-center text-sm text-[#667781]">Say hello to {title} to start the conversation.</div>
          ) : messages.map((message) => (
            <div key={message.id} className={`max-w-[85%] rounded-xl px-3 py-2 shadow-sm sm:max-w-[70%] ${message.role === "user" ? "self-end rounded-tr-sm bg-[#d9fdd3]" : "self-start rounded-tl-sm bg-white"}`}>
              {message.replyToMessageId && <p className="mb-1 border-l-2 border-[#008069] pl-2 text-xs text-[#667781]">Replying to an earlier message</p>}
              <p className="whitespace-pre-wrap break-words text-sm text-[#111b21]">{message.content}</p>
              <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#667781]">
                {message.createdAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                {message.role === "user" && <span aria-label={message.status}>{message.status === "read" ? "✓✓" : message.status === "delivered" ? "✓✓" : "✓"}</span>}
              </div>
            </div>
          ))}
        </div>

        <ChatComposer chatId={chat.id} />
      </section>
    </main>
  );
}
