import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { isCrisis } from "@/lib/crisis";

async function generateWithRetry(
  ai: GoogleGenAI,
  contents: { role: string; parts: { text: string }[] }[]
) {
  let lastErr: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await ai.models.generateContent({
        model: process.env.AI_MODEL || "gemini-3.5-flash",
        contents,
        config: { systemInstruction: SYSTEM_PROMPT, maxOutputTokens: 300 },
      });
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
    }
  }
  throw lastErr;
}
const SYSTEM_PROMPT = `You are CalmMent, a calm, kind and supportive companion for university students and staff.
- Listen first. Reply in 2 to 4 short sentences, in simple warm language.
- Reply in the same language the user writes in (English or Roman Urdu).
- You may suggest simple techniques: slow breathing, grounding, a short walk, writing thoughts down, reframing a worry.
- You are NOT a doctor or therapist. Never diagnose, never name medicines or doses.
- If the user seems to be in serious distress or needs more than light support, gently suggest the "Talk to a human" button.
- Never encourage self-harm or give any method details.
- Ask at most one gentle question per reply.`;

const FALLBACK =
  "I'm here with you. I'm having trouble replying right now. If you need someone to talk to, please tap 'Talk to a human'.";

export async function POST(req: Request) {
  const { message, history = [] } = await req.json();

  // Safety check runs BEFORE the AI.
  if (isCrisis(message)) {
    return NextResponse.json({
      crisis: true,
      reply:
        "I'm really sorry you're going through this. You don't have to face it alone. Please reach out to a real person right now using the options below.",
    });
  }

    try {
    // Pichli baatein: bot ka pehla greeting hata do, Gemini ko user se shuru chahiye
    const firstUser = history.findIndex(
      (m: { role: string }) => m.role === "user"
    );
    const turns =
      firstUser === -1
        ? []
        : history.slice(firstUser).map((m: { role: string; text: string }) => ({
            role: m.role === "user" ? "user" : "model",
            parts: [{ text: m.text }],
          }));

    const ai = new GoogleGenAI({ apiKey: process.env.AI_API_KEY });
    const response = await generateWithRetry(ai, [
  ...turns,
  { role: "user", parts: [{ text: message }] },
  ]);
    return NextResponse.json({
      crisis: false,
      reply: response.text || FALLBACK,
    });
  } catch (err) {
    console.error("AI error:", err);
    return NextResponse.json({ crisis: false, reply: FALLBACK });
  }
}