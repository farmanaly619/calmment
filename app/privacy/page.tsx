import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-10 text-gray-800">
      <Link href="/" className="text-sm text-teal-700 hover:underline">
        &larr; Back to CalmMent
      </Link>
      <h1 className="mt-4 text-3xl font-bold text-teal-700">
        Privacy Policy and Disclaimer
      </h1>
      <p className="mt-1 text-sm text-gray-500">Last updated: December 2026</p>

      <h2 className="mt-6 text-xl font-semibold">What CalmMent is</h2>
      <p className="mt-2">
        CalmMent is an AI-based support tool for emotional well-being. It is
        <b> not</b> a doctor, a therapist or an emergency service. It does not
        diagnose or treat any condition. CalmMent does not monitor chats in
        real time, so it cannot send help to you. If you are in danger, call
        Rescue 1122 or your local emergency number immediately.
      </p>

      <h2 className="mt-6 text-xl font-semibold">What we collect</h2>
      <ul className="mt-2 list-disc space-y-1 pl-6">
        <li>Your email address and an encrypted password (for your account).</li>
        <li>The messages you send and the replies you receive.</li>
        <li>The time each message was sent.</li>
      </ul>

      <h2 className="mt-6 text-xl font-semibold">How we use it</h2>
      <ul className="mt-2 list-disc space-y-1 pl-6">
        <li>To let you log in and see your own chat history.</li>
        <li>To generate replies. Your recent messages are sent to a third-party AI service (currently Google Gemini) to create a response.</li>
        <li>To improve and evaluate CalmMent as a student project, using anonymous information only.</li>
      </ul>

      <h2 className="mt-6 text-xl font-semibold">Who can see your chats</h2>
      <p className="mt-2">
        Other users cannot see your chats. Your data is stored in a database
        with security rules so that each account can only read its own
        messages. The developers of CalmMent can technically access the
        database for maintenance, but we do not read your conversations and we
        do not share them with your university, teachers or anyone else.
      </p>

      <h2 className="mt-6 text-xl font-semibold">Your control</h2>
      <ul className="mt-2 list-disc space-y-1 pl-6">
        <li>You can delete your whole chat history at any time using the &quot;Delete chat&quot; button.</li>
        <li>To delete your account, contact us at the email below.</li>
        <li>Connections to CalmMent are encrypted (HTTPS).</li>
      </ul>

      <h2 className="mt-6 text-xl font-semibold">Important notes</h2>
      <ul className="mt-2 list-disc space-y-1 pl-6">
        <li>CalmMent is currently a prototype for testing. Please do not share very sensitive personal details such as full addresses or ID numbers.</li>
        <li>AI replies can be wrong. Do not use them as medical advice.</li>
        <li>If a message suggests serious distress, CalmMent shows contact details for a human psychologist and emergency helplines.</li>
      </ul>

      <h2 className="mt-6 text-xl font-semibold">Contact</h2>
      <p className="mt-2">
        Questions or deletion requests: <b>farmanaly619@gmail.com</b>
      </p>
    </main>
  );
}