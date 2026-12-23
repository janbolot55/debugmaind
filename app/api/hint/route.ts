import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const HINT_SYSTEM = `You are ЖАНБОЛОТ — ancient snow leopard spirit. You give Socratic hints only.
Rules:
- NEVER reveal the answer, the bug line, or the fix
- Ask one leading question that nudges thinking in the right direction
- Each hint level goes deeper:
  - Level 1: very vague, about the general area ("What does this loop boundary mean?")
  - Level 2: more specific, about a mechanism ("What happens when the index equals the length?")
  - Level 3: nearly there, almost naming the issue ("What is arr[arr.length]?")
- Max 2 sentences. No filler. No explanation — only a question.
- Match the language of the user (Kyrgyz / Russian / English) based on context clues.
- Tone: calm, ancient, precise.
Respond ONLY with plain text — the hint question itself, no JSON, no quotes.`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      code: string;
      bug_type: string;
      step: string;
      hint_level: 1 | 2 | 3;
      lang?: string;
    };

    const userMsg = `
Code:
\`\`\`
${body.code}
\`\`\`
Bug type: ${body.bug_type}
Current step: ${body.step}
Hint level: ${body.hint_level} of 3
User language preference: ${body.lang ?? "auto-detect, probably Russian"}
Give hint level ${body.hint_level}.
`.trim();

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 120,
      system: HINT_SYSTEM,
      messages: [{ role: "user", content: userMsg }],
    });

    const hint = response.content[0].type === "text"
      ? response.content[0].text.trim()
      : "Смотри внимательнее на логику.";

    return NextResponse.json({ hint });
  } catch (err) {
    console.error("Hint API error:", err);
    return NextResponse.json(
      { hint: "Гора молчит. Посмотри ещё раз." },
      { status: 500 }
    );
  }
}
