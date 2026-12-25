"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

function readText(value: FormDataEntryValue | null, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

async function currentUserId() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session.user.id;
}

export async function createChatAction(formData: FormData) {
  const userId = await currentUserId();
  const characterId = readText(formData.get("characterId"), 100);
  if (!characterId) throw new Error("Choose a companion first.");

  const character = await prisma.character.findFirst({
    where: { id: characterId, userId },
    select: { id: true, name: true },
  });
  if (!character) throw new Error("Companion not found.");

  const chat = await prisma.chat.create({
    data: {
      userId,
      characterId: character.id,
      title: character.name,
      isGroup: false,
    },
    select: { id: true },
  });

  redirect(`/chats/${chat.id}`);
}

export async function sendMessageAction(formData: FormData) {
  const userId = await currentUserId();
  const chatId = readText(formData.get("chatId"), 100);
  const content = readText(formData.get("content"), 12000);
  const replyToMessageId = readText(formData.get("replyToMessageId"), 100) || null;

  if (!chatId || !content) return;

  const chat = await prisma.chat.findFirst({
    where: { id: chatId, userId },
    select: { id: true },
  });
  if (!chat) throw new Error("Chat not found.");

  if (replyToMessageId) {
    const replyTarget = await prisma.message.findFirst({
      where: { id: replyToMessageId, chatId, userId },
      select: { id: true },
    });
    if (!replyTarget) throw new Error("Reply target not found in this chat.");
  }

  await prisma.message.create({
    data: {
      userId,
      chatId,
      role: "user",
      content,
      status: "sent",
      replyToMessageId,
    },
  });

  await prisma.chat.updateMany({
    where: { id: chatId, userId },
    data: { updatedAt: new Date() },
  });

  revalidatePath(`/chats/${chatId}`);
  revalidatePath("/chats");
  revalidatePath("/");
}

export async function markChatReadAction(formData: FormData) {
  const userId = await currentUserId();
  const chatId = readText(formData.get("chatId"), 100);
  if (!chatId) return;

  const chat = await prisma.chat.findFirst({
    where: { id: chatId, userId },
    select: { id: true },
  });
  if (!chat) return;

  await prisma.message.updateMany({
    where: { chatId, userId, role: { not: "user" }, readAt: null },
    data: { status: "read", readAt: new Date() },
  });
  revalidatePath(`/chats/${chatId}`);
}
