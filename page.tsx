import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { logoutAction } from "./actions";

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <main className="min-h-screen bg-[#f0f2f5] p-6">
      <section className="mx-auto max-w-xl rounded-xl bg-white p-7 shadow-sm">
        <h1 className="text-2xl font-semibold text-[#111b21]">Account</h1>
        <div className="mt-6 flex items-center gap-4">
          {session.user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={session.user.image} alt="" className="h-14 w-14 rounded-full" />
          ) : <div className="h-14 w-14 rounded-full bg-[#d9fdd3]" />}
          <div>
            <p className="font-semibold">{session.user.name ?? "Google user"}</p>
            <p className="text-sm text-[#667781]">{session.user.email}</p>
          </div>
        </div>
        <form action={logoutAction} className="mt-8">
          <button className="rounded-lg bg-[#008069] px-5 py-2.5 font-medium text-white">Sign out</button>
        </form>
        <a href="/" className="mt-5 inline-block text-sm text-[#008069]">Back to chats</a>
      </section>
    </main>
  );
}
