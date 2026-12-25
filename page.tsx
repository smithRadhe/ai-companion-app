import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { updateCharacterAction } from "../../actions";

export const dynamic = "force-dynamic";

export default async function EditCharacterPage({ params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const character = await prisma.character.findFirst({
    where: { id: params.id, userId: session.user.id },
  });
  if (!character) notFound();

  return (
    <main className="min-h-screen bg-[#e9edef] px-4 py-8">
      <section className="mx-auto max-w-2xl rounded-2xl bg-white p-6 shadow-sm">
        <Link href="/characters" className="text-sm text-[#008069] hover:underline">← Back to companions</Link>
        <h1 className="mt-4 text-2xl font-semibold text-[#111b21]">Edit {character.name}</h1>
        <form action={updateCharacterAction} className="mt-6 space-y-4">
          <input type="hidden" name="id" value={character.id} />
          <Field label="Name *" name="name" defaultValue={character.name} required />
          <Field label="Identity" name="identity" defaultValue={character.identity ?? ""} />
          <Field label="Role" name="role" defaultValue={character.role ?? ""} />
          <Area label="Personality" name="personality" defaultValue={character.personality ?? ""} />
          <Area label="Appearance" name="appearance" defaultValue={character.appearance ?? ""} />
          <Area label="Backstory" name="backstory" defaultValue={character.backstory ?? ""} />
          <Area label="Shared notes" name="notes" defaultValue={character.notes ?? ""} />
          <Area label="Boundaries" name="boundaries" defaultValue={character.boundaries ?? ""} />
          <Field label="Avatar image URL" name="avatarUrl" defaultValue={character.avatarUrl ?? ""} />
          <button type="submit" className="rounded-lg bg-[#008069] px-5 py-3 font-semibold text-white">Save changes</button>
        </form>
      </section>
    </main>
  );
}

function Field({ label, name, defaultValue, required = false }: { label: string; name: string; defaultValue: string; required?: boolean }) {
  return <label className="block text-sm font-medium text-[#34454d]">{label}<input name={name} defaultValue={defaultValue} required={required} maxLength={2000} className="mt-1 w-full rounded-lg border border-[#d8e0e5] px-3 py-2.5 outline-none focus:border-[#008069]" /></label>;
}
function Area({ label, name, defaultValue }: { label: string; name: string; defaultValue: string }) {
  return <label className="block text-sm font-medium text-[#34454d]">{label}<textarea name={name} defaultValue={defaultValue} rows={4} maxLength={4000} className="mt-1 w-full rounded-lg border border-[#d8e0e5] px-3 py-2.5 outline-none focus:border-[#008069]" /></label>;
}
