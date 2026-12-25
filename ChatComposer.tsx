"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function ChatComposer({ chatId }: { chatId: string }) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = content.trim();
    if (!message || sending) return;

    setSending(true);
    setError("");
    try {
      const response = await fetch(`/api/chats/${chatId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: message }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Message could not be sent.");
        router.refresh();
        return;
      }
      setContent("");
      router.refresh();
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="sticky bottom-0 mt-5">
      {error && <p role="alert" className="mb-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <form onSubmit={onSubmit} className="flex items-end gap-2 rounded-xl bg-[#f0f2f5] p-2 shadow-sm">
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          required
          maxLength={12000}
          rows={2}
          disabled={sending}
          placeholder={sending ? "Waiting for companion..." : "Type a message"}
          className="max-h-36 min-h-12 flex-1 resize-y rounded-lg border-0 bg-white px-3 py-3 text-sm text-[#111b21] outline-none focus:ring-2 focus:ring-[#008069] disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={sending || !content.trim()}
          className="rounded-lg bg-[#008069] px-5 py-3 text-sm font-semibold text-white hover:bg-[#006f5b] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {sending ? "Thinking…" : "Send"}
        </button>
      </form>
    </div>
  );
}
