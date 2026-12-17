import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-teal-50 to-white flex flex-col items-center justify-center px-6 text-center">
      <h1 className="text-5xl font-bold text-teal-700">CalmMent</h1>
      <p className="mt-4 max-w-md text-lg text-gray-600">
        A calm place to talk. Share what is on your mind and get gentle,
        private support anytime.
      </p>

      <div className="mt-8 flex gap-4">
        <Link
          href="/login"
          className="rounded-full bg-teal-600 px-6 py-3 font-medium text-white hover:bg-teal-700"
        >
          Get Started
        </Link>
        <Link
          href="/login"
          className="rounded-full border border-teal-600 px-6 py-3 font-medium text-teal-700 hover:bg-teal-50"
        >
          Login
        </Link>
      </div>

      <p className="mt-10 max-w-md text-xs text-gray-400">
        CalmMent is a support tool, not a replacement for a doctor or
        therapist. If you are in danger, please contact emergency services.
      </p>
    </main>
  );
}