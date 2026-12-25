"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

function clean(value: FormDataEntryValue | null, max = 4000) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

async function requireUserId() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session.user.id;
}

export async function createCharacterAction(formData: FormData) {
  const userId = await requireUserId();
  const name = clean(formData.get("name"), 80);
  if (!name) throw new Error("Character name is required.");

  await prisma.character.create({
    data: {
      userId,
      name,
      identity: clean(formData.get("identity"), 300),
      role: clean(formData.get("role"), 120),
      personality: clean(formData.get("personality")),
      appearance: clean(formData.get("appearance")),
      backstory: clean(formData.get("backstory")),
      notes: clean(formData.get("notes")),
      boundaries: clean(formData.get("boundaries")),
      avatarUrl: clean(formData.get("avatarUrl"), 2000) || null,
    },
  });

  revalidatePath("/characters");
  revalidatePath("/");
  redirect("/characters");
}

export async function updateCharacterAction(formData: FormData) {
  const userId = await requireUserId();
  const id = clean(formData.get("id"), 100);
  const name = clean(formData.get("name"), 80);
  if (!id || !name) throw new Error("Character ID and name are required.");

  const result = await prisma.character.updateMany({
    where: { id, userId },
    data: {
      name,
      identity: clean(formData.get("identity"), 300),
      role: clean(formData.get("role"), 120),
      personality: clean(formData.get("personality")),
      appearance: clean(formData.get("appearance")),
      backstory: clean(formData.get("backstory")),
      notes: clean(formData.get("notes")),
      boundaries: clean(formData.get("boundaries")),
      avatarUrl: clean(formData.get("avatarUrl"), 2000) || null,
    },
  });

  if (result.count !== 1) throw new Error("Character not found.");
  revalidatePath("/characters");
  revalidatePath("/");
  redirect("/characters");
}

export async function deleteCharacterAction(formData: FormData) {
  const userId = await requireUserId();
  const id = clean(formData.get("id"), 100);
  if (!id) throw new Error("Character ID is required.");

  await prisma.character.deleteMany({ where: { id, userId } });
  revalidatePath("/characters");
  revalidatePath("/");
}
