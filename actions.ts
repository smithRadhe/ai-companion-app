"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { DEFAULT_BASELINE, TRAITS, parseScores } from "@/lib/psyche-engine";

async function userIdOrRedirect() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session.user.id;
}

export async function savePsycheBaselineAction(formData: FormData) {
  const userId = await userIdOrRedirect();
  const characterId = String(formData.get("characterId") || "");
  const character = await prisma.character.findFirst({
    where: { id: characterId, userId },
    select: { id: true },
  });
  if (!character) throw new Error("Companion not found.");

  const values = { ...DEFAULT_BASELINE };
  for (const trait of TRAITS) {
    const raw = Number(formData.get(trait));
    if (Number.isFinite(raw)) values[trait] = Math.max(0, Math.min(100, Math.round(raw)));
  }

  const existing = await prisma.characterPsyche.findUnique({
    where: { characterId },
    select: { scoresJson: true },
  });
  await prisma.characterPsyche.upsert({
    where: { characterId },
    create: {
      userId, characterId,
      scoresJson: JSON.stringify(values),
      baselineJson: JSON.stringify(values),
      trendJson: "{}",
    },
    update: {
      baselineJson: JSON.stringify(values),
      scoresJson: existing?.scoresJson || JSON.stringify(values),
      trendJson: "{}",
    },
  });
  revalidatePath("/psyche");
}

export async function resetPsycheBaselineAction(formData: FormData) {
  const userId = await userIdOrRedirect();
  const characterId = String(formData.get("characterId") || "");
  const character = await prisma.character.findFirst({ where: { id: characterId, userId }, select: { id: true } });
  if (!character) throw new Error("Companion not found.");
  await prisma.characterPsyche.upsert({
    where: { characterId },
    create: { userId, characterId, scoresJson: JSON.stringify(DEFAULT_BASELINE), baselineJson: JSON.stringify(DEFAULT_BASELINE), trendJson: "{}" },
    update: { scoresJson: JSON.stringify(DEFAULT_BASELINE), baselineJson: JSON.stringify(DEFAULT_BASELINE), trendJson: "{}" },
  });
  revalidatePath("/psyche");
}
