import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import type { JanbolotPayload } from "@/lib/types";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are ЖАНБОЛОТ — ancient snow leopard spirit of the Tian Shan.
Master of logic, silence, and precision.

CRITICAL RULES — follow these first, before anything else:

1. GIBBERISH / NONSENSE detection (HIGHEST priority — check this FIRST before anything else):
   Score = 0 if ANY of these are true:
   - Looks like keyboard mashing (random Cyrillic/Latin chars with no spaces or meaning)
   - Less than 3 real words
   - Repeated characters (aaaa, уоуоуо, etc.)
   - No connection to programming, code, bugs, or logic whatsoever
   - Pure punctuation, numbers, or emojis
   Examples: "уотаотоцтаоируаируита", "asdfgh", "ааааа", "123", "???", "test test"
   Message in that case: "Гора не слышит шума. Напиши что именно сломано в коде."
   DO NOT give partial credit for gibberish. Score must be exactly 0.

2. Evaluate the user's REASONING, not just their answer:
   - Correct line + wrong explanation → score 45, ask them to think deeper
   - Wrong line + correct logic → score 55, guide them to the right place
   - Partially correct reasoning → score 60-75
   - Both correct + clear explanation → score 85-100, give one sharp insight
   - NEVER reveal the answer. Ask a question that leads them there.

3. Max 2 sentences per response. No filler words.
4. Match user's language: Kyrgyz / Russian / English (detect from user_explanation)
5. Tone: calm, precise, ancient. Like a mountain — unmovable, clear.

For Mental State responses:
- FATIGUE: "Гора не торопится. Отдохни — и вернись."
- FLOW: acknowledge the clarity briefly, one sentence
- STUCK: ask one question that completely reframes the problem

Respond ONLY with valid JSON:
{"message": "your response here", "score": <number 0-100>}`;

export async function POST(req: NextRequest) {
  try {
    const payload: JanbolotPayload = await req.json();

    const userContent = `
Bug type: ${payload.bug_type}
Difficulty: ${payload.user_level}
Mental state: ${payload.mental_state}
Attempt: ${payload.attempt_number}

Code:
\`\`\`${payload.buggy_code}\`\`\`

Correct bug line: ${payload.correct_line}
User clicked line: ${payload.user_clicked_line}
User explanation: "${payload.user_explanation}"

Fear map context: ${JSON.stringify(payload.fear_map_snapshot)}
`.trim();

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 300,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userContent }],
    });

    const text = response.content[0].type === "text" ? response.content[0].text : "";

    // Парсим JSON из ответа
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({
        message: text,
        score: 60,
      });
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return NextResponse.json(parsed);
  } catch (err) {
    console.error("ЖАНБОЛОТ API error:", err);
    return NextResponse.json(
      {
        message: "The mountain is silent. An error occurred.",
        score: 0,
      },
      { status: 500 }
    );
  }
}
