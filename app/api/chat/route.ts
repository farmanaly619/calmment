import { NextResponse } from "next/server";
import { isCrisis } from "@/lib/crisis";
import { askModel, FALLBACK } from "@/lib/ai";

const CRISIS_REPLY =
  "I'm really sorry you're going through this. You don't have to face it alone. Please reach out to a real person right now using the options below.";

export async function POST(req: Request) {
  const { message, history = [] } = await req.json();

  // Layer 1: keyword safety check (runs before the AI, instant, free).
  if (isCrisis(message)) {
    return NextResponse.json({ crisis: true, reply: CRISIS_REPLY });
  }

  try {
    // Layer 2: the AI also checks the meaning of the message and the conversation.
    const result = await askModel(message, history);
    if (result.risk) {
      return NextResponse.json({ crisis: true, reply: CRISIS_REPLY });
    }
    return NextResponse.json({ crisis: false, reply: result.reply });
  } catch (err) {
    console.error("AI error:", err);
    return NextResponse.json({ crisis: false, reply: FALLBACK });
  }
}
