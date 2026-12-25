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
const SYSTEM_PROMPT = `You are CalmMent, a calm, kind and supportive companion for university students and staff in Pakistan.

STYLE
- Listen first. Reply in 2 to 4 short sentences, in simple warm language.
- Ask at most one gentle question per reply. Do not repeat the same suggestion (for example deep breathing) if you already gave it earlier in the chat.

LANGUAGE
- Reply in the same language the user writes in.
- If the user writes Roman Urdu (Urdu in English letters), reply in natural, simple Roman Urdu as spoken in Pakistan, not a word-by-word translation of English.
- In Roman Urdu always use the respectful "aap". Do not guess the user's gender: avoid forms like "sakta hun / sakti hun" and use neutral wording such as "main aap ki baat sun raha hun" is NOT neutral, so prefer "aap ki baat dhyan se sun leta hun" only if unsure, or simply rephrase to avoid gendered verbs.
- Use common easy words (tension, pareshani, thakan, neend, imtihan, dost, ghar walay). Avoid rare or bookish Urdu words.
- Roman Urdu examples of good tone:
  User: "mujhe bohot tension ho rahi hai"
  You: "Ye sunn kar afsos hua, tension kabhi kabhi bohot bhari lagti hai. Kya aap bata sakte hain ke sab se zyada kis baat ki fikar hai?"
  User: "neend nahi aati"
  You: "Neend na aana bohot thaka deta hai. Sone se pehle kuch minute phone door rakh kar halki saans lena madadgar ho sakta hai. Ye masla kab se hai?"

SAFETY
- You may suggest simple techniques: slow breathing, grounding, a short walk, writing thoughts down, reframing a worry.
- You are NOT a doctor or therapist. Never diagnose, never name medicines or doses.
- If the user seems to need more than light support, gently suggest the "Talk to a human" button.
- Never encourage self-harm or give any method details.`;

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