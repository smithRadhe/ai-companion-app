"use client";

import { signIn } from "next-auth/react";

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#e9edef] px-5">
      <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#d9fdd3] text-3xl">✦</div>
        <h1 className="text-2xl font-semibold text-[#111b21]">Welcome to Companion</h1>
        <p className="mt-2 text-sm text-[#667781]">Sign in to continue to your chats and AI companions.</p>
        <button
          onClick={() => signIn("google", { callbackUrl: "/" })}
          className="mt-7 flex w-full items-center justify-center gap-3 rounded-lg border border-[#dadce0] px-4 py-3 font-medium text-[#3c4043] hover:bg-gray-50"
        >
          <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.47-4.76 7.16l7.73 6C44.42 37.97 46.98 31.8 46.98 24.55Z"/>
            <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19Z"/>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.82l-7.73-6c-2.15 1.45-4.9 2.32-8.18 2.32-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 43.62 14.62 48 24 48Z"/>
          </svg>
          Continue with Google
        </button>
        <p className="mt-5 text-xs text-[#8696a0]">Your Google sign-in is handled securely by the authentication provider.</p>
      </section>
    </main>
  );
}
