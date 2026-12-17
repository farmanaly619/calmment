import { NextResponse } from "next/server";
import { isCrisis } from "@/lib/crisis";

export async function POST(req: Request) {
  const { message } = await req.json();

  if (isCrisis(message)) {
    return NextResponse.json({
      crisis: true,
      reply:
        "I'm really sorry you're going through this. You don't have to face it alone. Please reach out to a real person right now using the options below.",
    });
  }

  // Placeholder: the real AI will be added in the next step.
  return NextResponse.json({
    crisis: false,
    reply: "I hear you. Tell me more about how you are feeling.",
  });
}