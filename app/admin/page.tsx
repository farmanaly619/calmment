"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AdminPage() {
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "denied" | "ok">("loading");
  const [form, setForm] = useState({ name: "", whatsapp: "", email: "", meeting_link: "" });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        router.push("/login");
        return;
      }
      const { data: adminRow } = await supabase.from("admins").select("user_id").maybeSingle();
      if (!adminRow) {
        setStatus("denied");
        return;
      }
      const { data: c } = await supabase
        .from("help_contacts")
        .select("name, whatsapp, email, meeting_link")
        .eq("id", 1)
        .maybeSingle();
      if (c) setForm(c);
      setStatus("ok");
    })();
  }, [router]);

  async function save() {
    setMsg("");
    if (!form.whatsapp.startsWith("https://") || !form.meeting_link.startsWith("https://")) {
      setMsg("WhatsApp and meeting links must start with https://");
      return;
    }
    const { data, error } = await supabase
      .from("help_contacts")
      .update({ ...form, updated_at: new Date().toISOString() })
      .eq("id", 1)
      .select();
    if (error) setMsg("Error: " + error.message);
    else if (!data || data.length === 0) setMsg("Not saved: no permission.");
    else setMsg("Saved! The help card now shows these details.");
  }

  if (status === "loading") return <p className="p-8 text-gray-500">Loading...</p>;
  if (status === "denied") return <p className="p-8 text-red-600">You do not have admin access.</p>;

  const field = (label: string, key: keyof typeof form, hint: string) => (
    <div className="mt-4">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <input
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-800 outline-none focus:border-teal-500"
      />
      <p className="mt-1 text-xs text-gray-400">{hint}</p>
    </div>
  );

  return (
    <main className="mx-auto max-w-lg px-6 py-10">
      <h1 className="text-2xl font-bold text-teal-700">CalmMent Admin</h1>
      <p className="mt-1 text-sm text-gray-500">Psychologist details shown on the help card.</p>
      {field("Psychologist name", "name", "Example: Dr. Name")}
      {field("WhatsApp link", "whatsapp", "Format: https://wa.me/923001234567 (country code, no + or spaces)")}
      {field("Email", "email", "Example: name@example.com")}
      {field("Online session link", "meeting_link", "Google Meet / Zoom link, must start with https://")}
      <button onClick={save} className="mt-6 w-full rounded-lg bg-teal-600 py-3 font-medium text-white hover:bg-teal-700">
        Save
      </button>
      {msg && <p className="mt-4 text-center text-sm text-gray-700">{msg}</p>}
    </main>
  );
}