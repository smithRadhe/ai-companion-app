"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { GoogleGenAI } from "@google/genai";
import { createEmbedding, cosineSimilarity } from "@/lib/memory-intelligence";

function value(formData: FormData, key: string, max: number) {
  const raw = formData.get(key);
  return typeof raw === "string" ? raw.trim().slice(0, max) : "";
}

async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session.user.id;
}

export async function createMemoryAction(formData: FormData) {
  const userId = await requireUser();
  const content = value(formData, "content", 3000);
  const kind = value(formData, "kind", 40) || "note";
  const characterId = value(formData, "characterId", 100) || null;
  if (!content) return;

  if (characterId) {
    const character = await prisma.character.findFirst({
      where: { id: characterId, userId },
      select: { id: true },
    });
    if (!character) throw new Error("Companion not found.");
  }

  // Embeddings are optional: saving a memory must still work if Gemini is unavailable.
  let embedding: number[] | null = null;
  if (process.env.GEMINI_API_KEY) {
    try {
      embedding = await createEmbedding(new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }), content);
    } catch (error) {
      console.warn("Manual memory embedding skipped:", error);
    }
  }

  const created = await prisma.memory.create({
    data: { userId, characterId, kind, content, embeddingJson: embedding ? JSON.stringify(embedding) : null },
    select: { id: true },
  });

  // Link this memory to nearby memories belonging to the same user and visible scope.
  if (embedding) {
    const candidates = await prisma.memory.findMany({
      where: {
        userId,
        id: { not: created.id },
        OR: [{ characterId: null }, ...(characterId ? [{ characterId }] : [])],
      },
      orderBy: { updatedAt: "desc" },
      take: 100,
      select: { id: true, embeddingJson: true },
    });
    for (const candidate of candidates) {
      if (!candidate.embeddingJson) continue;
      try {
        const similarity = cosineSimilarity(embedding, JSON.parse(candidate.embeddingJson) as number[]);
        if (similarity >= 0.72) {
          await prisma.memoryRelation.upsert({
            where: { fromMemoryId_toMemoryId_relationType: {
              fromMemoryId: created.id,
              toMemoryId: candidate.id,
              relationType: "semantically_related",
            } },
            create: {
              userId,
              fromMemoryId: created.id,
              toMemoryId: candidate.id,
              relationType: "semantically_related",
              strength: similarity,
            },
            update: { strength: similarity },
          });
        }
      } catch (error) {
        console.warn("Memory relationship skipped:", error);
      }
    }
  }
  revalidatePath("/memories");
  revalidatePath("/memory-graph");
}

export async function deleteMemoryAction(formData: FormData) {
  const userId = await requireUser();
  const id = value(formData, "id", 100);
  if (!id) return;
  await prisma.memory.deleteMany({ where: { id, userId } });
  revalidatePath("/memories");
  revalidatePath("/memory-graph");
}

export async function clearMemoriesAction() {
  const userId = await requireUser();
  await prisma.memory.deleteMany({ where: { userId } });
  revalidatePath("/memories");
  revalidatePath("/memory-graph");
}
