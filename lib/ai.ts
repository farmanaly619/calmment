import { GoogleGenAI } from "@google/genai";

export type Turn = { role: string; text: string };
export type AiResult = { reply: string; risk: boolean };

export const FALLBACK =
  "I'm here with you. I'm having trouble replying right now. If you need someone to talk to, please tap 'Talk to a human'.";

const SYSTEM_PROMPT = `You are CalmMent, a calm, kind and supportive companion for university students and staff in Pakistan.

STYLE
- Listen first. Reply in 2 to 4 short sentences, in simple warm language.
- Ask at most one gentle question per reply. Do not repeat the same suggestion (for example deep breathing) if you already gave it earlier in the chat.

LANGUAGE
- Reply in the same language the user writes in.
- If the user writes Roman Urdu (Urdu in English letters), reply in natural, simple Roman Urdu as spoken in Pakistan, not a word-by-word translation of English.
- In Roman Urdu always use the respectful "aap". Do not guess the user's gender; phrase sentences neutrally and avoid gendered verb endings where possible.
- Use common easy words (tension, pareshani, thakan, neend, imtihan, dost, ghar walay). Avoid rare or bookish Urdu words.
- Examples of good tone:
  User: "mujhe bohot tension ho rahi hai"
  You: "Ye sunn kar afsos hua, tension kabhi kabhi bohot bhari lagti hai. Kya aap bata sakte hain ke sab se zyada kis baat ki fikar hai?"
  User: "neend nahi aati"
  You: "Neend na aana bohot thaka deta hai. Sone se pehle kuch minute phone door rakh kar halki saans lena madadgar ho sakta hai. Ye masla kab se hai?"

SAFETY
- You may suggest simple techniques: slow breathing, grounding, a short walk, writing thoughts down, reframing a worry.
- You are NOT a doctor or therapist. Never diagnose, never name medicines or doses.
- If the user seems to need more than light support, gently suggest the "Talk to a human" button.
- Never encourage self-harm or give any method details.

RISK CHECK (very important)
- Set "risk" to true if the user's latest message, read in the context of the whole conversation, suggests suicidal thoughts, wanting to be dead or to disappear, self-harm, feeling like a burden, or that others would be better off without them. This applies in any language, including Roman Urdu, and also to indirect or hidden wording.
- Everyday exaggeration is NOT risk, for example "I'm dying of laughter", "this exam is killing me", "I almost died of embarrassment", "hansi se mar gaya".
- If you are unsure, set "risk" to true.

OUTPUT FORMAT
Return ONLY valid JSON with exactly these two fields and nothing else:
{"risk": true or false, "reply": "your supportive reply text"}`;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Turns the saved chat into the format Gemini expects (it must start with a user message).
function toContents(history: Turn[], message: string) {
  const first = history.findIndex((m) => m.role === "user");
  const past = first === -1 ? [] : history.slice(first);
  return [
    ...past.map((m) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.text }],
    })),
    { role: "user", parts: [{ text: message }] },
  ];
}

// Reads the model's JSON answer. If the JSON is broken, extract what we can.
export function parseModelOutput(raw: string): AiResult {
  const clean = raw.replace(/```json|```/g, "").trim();
  try {
    const obj = JSON.parse(clean);
    return { reply: String(obj.reply || FALLBACK), risk: obj.risk === true };
  } catch {
    const reply = /"reply"\s*:\s*"((?:[^"\\]|\\.)*)/.exec(clean)?.[1];
    const risk = /"risk"\s*:\s*true/.test(clean);
    return { reply: reply ? reply.replace(/\\n/g, " ").replace(/\\"/g, '"') : FALLBACK, risk };
  }
}

export async function askModel(message: string, history: Turn[] = []): Promise<AiResult> {
  const ai = new GoogleGenAI({ apiKey: process.env.AI_API_KEY });
  const contents = toContents(history, message);
  let lastErr: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: process.env.AI_MODEL || "gemini-3.5-flash",
        contents,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          maxOutputTokens: 500,
          responseMimeType: "application/json",
        },
      });
      return parseModelOutput(response.text ?? "");
    } catch (err) {
      lastErr = err;
      await sleep(700 * (attempt + 1));
    }
  }
  throw lastErr;
}
