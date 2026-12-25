"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);

  async function handleSubmit() {
    setMessage("");
    setLoading(true);

    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setMessage(error.message);
      } else {
        setMessage("Account created! Please check your email to confirm, then log in.");
        setMode("login");
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setMessage(error.message);
      } else {
        router.push("/chat");
      }
    }

    setLoading(false);
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-teal-50 to-white flex items-center justify-center px-6">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="text-center text-3xl font-bold text-teal-700">
          CalmMent
        </h1>
        <p className="mt-2 text-center text-gray-500">
          {mode === "login" ? "Welcome back" : "Create your account"}
        </p>

        <div className="mt-6 space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 outline-none focus:border-teal-500"
          />
          <input
            type="password"
            placeholder="Password (min 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 outline-none focus:border-teal-500"
          />
          {mode === "signup" && (
  <label className="flex items-start gap-2 text-sm text-gray-600">
    <input
      type="checkbox"
      checked={agreed}
      onChange={(e) => setAgreed(e.target.checked)}
      className="mt-1"
    />
          <span>
            I have read the{" "}
            <Link href="/privacy" target="_blank" className="text-teal-700 underline">
              Privacy Policy
            </Link>{" "}
            and understand that CalmMent is a support tool, not therapy or an
            emergency service.
          </span>
          </label>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading || (mode === "signup" && !agreed)}
            className="w-full rounded-lg bg-teal-600 py-3 font-medium text-white hover:bg-teal-700 disabled:opacity-50"
          >
            {loading ? "Please wait..." : mode === "login" ? "Login" : "Sign Up"}
          </button>
        </div>

        {message && (
          <p className="mt-4 text-center text-sm text-red-500">{message}</p>
        )}

        <button
          onClick={() => {
            setMode(mode === "login" ? "signup" : "login");
            setMessage("");
          }}
          className="mt-6 w-full text-center text-sm text-teal-700 hover:underline"
        >
          {mode === "login"
            ? "New here? Create an account"
            : "Already have an account? Login"}
        </button>
      </div>
    </main>
  );
}