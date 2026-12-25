"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { psychologist, emergencyLines } from "@/lib/help";

type Msg = { role: "user" | "bot"; text: string };
async function save(role: "user" | "bot", content: string) {
  const { error } = await supabase.from("messages").insert({ role, content });
  if (error) console.error("SAVE ERROR:", error.message);
}


function HelpCard({ contact }: { contact: typeof psychologist }) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-gray-800">
      <p className="font-semibold text-red-700">Talk to a real person</p>
      <p className="mt-2">{contact.name}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <a href={contact.whatsapp} target="_blank" className="rounded-full bg-green-600 px-3 py-1 text-white">WhatsApp</a>
        <a href={`mailto:${contact.email}`} className="rounded-full bg-teal-600 px-3 py-1 text-white">Email</a>
        <a href={contact.meetingLink} target="_blank" className="rounded-full bg-blue-600 px-3 py-1 text-white">Online session</a>
      </div>
      <p className="mt-3 font-semibold">Emergency helplines</p>
      <ul className="mt-1 space-y-1">
        {emergencyLines.map((l) => (
          <li key={l.number}>{l.name}: <b>{l.number}</b></li>
        ))}
      </ul>
    </div>
  );
}

export default function ChatPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<Msg[]>([
    { role: "bot", text: "Hi, I'm CalmMent. How are you feeling today?" },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [contact, setContact] = useState(psychologist);

  useEffect(() => {
  supabase.auth.getUser().then(async ({ data }) => {
    if (!data.user) {
      router.push("/login");
      return;
    }

    // 1. Psychologist ki details database se lana
    const { data: c } = await supabase
      .from("help_contacts")
      .select("name, whatsapp, email, meeting_link")
      .eq("id", 1)
      .maybeSingle();
    if (c) {
      setContact({
        name: c.name,
        whatsapp: c.whatsapp,
        email: c.email,
        meetingLink: c.meeting_link,
      });
    }

    // 2. Purani chat load karna
    const { data: rows } = await supabase
      .from("messages")
      .select("role, content")
      .order("created_at", { ascending: false })
      .limit(50);
     if (rows && rows.length > 0) {
      const old = rows
        .reverse()
        .map((r) => ({ role: r.role as "user" | "bot", text: r.content }));
      setMessages((m) => [m[0], ...old]);
     }
     });
     }, [router]);

  async function send() {
    const text = input.trim();
    if (!text || sending) return;
    setInput("");
    setSending(true);
    setMessages((m) => [...m, { role: "user", text }]);
    save("user", text);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: messages.slice(-10) }),
      });
      const data = await res.json();
      setMessages((m) => [...m, { role: "bot", text: data.reply }]);
      save("bot", data.reply);
      if (data.crisis) setShowHelp(true);
    } catch {
      setMessages((m) => [...m, { role: "bot", text: "Something went wrong. Please try again." }]);
    }
    setSending(false);
  }
  async function clearChat() {
  if (!confirm("Delete all your chat history? This cannot be undone.")) return;
  const { error } = await supabase.from("messages").delete().gte("id", 0);
  if (error) {
    console.error("DELETE ERROR:", error.message);
    return;
  }
  setMessages([{ role: "bot", text: "Hi, I'm CalmMent. How are you feeling today?" }]);
  setShowHelp(false);
  }
  async function logout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <main className="mx-auto flex h-screen max-w-2xl flex-col bg-white">
      <header className="flex items-center justify-between border-b px-4 py-3">
        <h1 className="text-xl font-bold text-teal-700">CalmMent</h1>
        <div className="flex gap-2">
          <button onClick={() => setShowHelp(!showHelp)} className="rounded-full bg-red-100 px-3 py-1 text-sm text-red-700">
            Talk to a human
          </button>
          <button onClick={clearChat} className="rounded-full border px-3 py-1 text-sm text-gray-600">
            Delete chat
            </button>
          <button onClick={logout} className="rounded-full border px-3 py-1 text-sm text-gray-600">
            Logout
          </button>
        </div>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "text-right" : "text-left"}>
            <span className={`inline-block max-w-[80%] rounded-2xl px-4 py-2 ${m.role === "user" ? "bg-teal-600 text-white" : "bg-gray-100 text-gray-800"}`}>
              {m.text}
            </span>
          </div>
        ))}
        {showHelp && <HelpCard contact={contact} />}
      </div>

      <div className="flex gap-2 border-t p-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Type how you feel..."
          className="flex-1 rounded-full border px-4 py-2 text-gray-800 outline-none focus:border-teal-500"
        />
        <button onClick={send} disabled={sending} className="rounded-full bg-teal-600 px-5 py-2 text-white disabled:opacity-50">
          Send
        </button>
      </div>
        <p className="px-4 pb-3 text-center text-xs text-gray-400">
        CalmMent is a support tool, not therapy. In an emergency call 1122.{" "}
        <a href="/privacy" className="underline">Privacy</a>
        </p>
    </main>
  );
}