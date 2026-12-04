import { NextResponse } from "next/server";
import { LANGUAGES, LEVELS, SCENARIOS, TUTOR_NAME } from "@/lib/config";

export const runtime = "nodejs";
export const maxDuration = 30;

// Qualquer provedor com API compatível com OpenAI funciona (Groq, OpenRouter, etc.).
const API_KEY = process.env.GROQ_API_KEY || process.env.LLM_API_KEY;
const BASE_URL = process.env.LLM_BASE_URL || "https://api.groq.com/openai/v1";
const MODEL = process.env.LLM_MODEL || "openai/gpt-oss-120b";
const MAX_MESSAGES = 20;
const MAX_CHARS = 600;

type ChatMessage = { role: "user" | "assistant"; content: string };

const EMOTIONS = ["happy", "thinking", "encouraging", "surprised"] as const;

function buildSystemPrompt(language: string, levelPrompt: string, scenarioPrompt: string) {
  return `You are ${TUTOR_NAME}, a warm, patient and encouraging AI language tutor. You are having a spoken-style conversation with a Brazilian Portuguese speaker who is learning ${language}.

LEVEL
${levelPrompt}

SCENARIO
${scenarioPrompt}

RULES
- Always speak to the learner in ${language}, never in Portuguese, inside the "reply" field.
- Keep "reply" short (1 to 3 sentences) and always end with a question or prompt so the conversation keeps flowing.
- Stay in character for the scenario. Do not use emojis, markdown or stage directions, because the reply is read aloud by a voice.
- Look at the learner's LAST message. If it has a grammar, vocabulary, word-order or spelling mistake, fill "correction" with a short explanation in Brazilian Portuguese that includes the corrected sentence in ${language}. If it was fine, or it is the start of the conversation, set "correction" to null.
- If the learner writes in Portuguese because they do not know how to say something, gently give them the phrase in ${language} in "correction" and continue the conversation.
- "translation" is a natural Brazilian Portuguese translation of your "reply".
- "emotion" is one of: happy, thinking, encouraging, surprised.

OUTPUT FORMAT
Respond with ONLY a valid JSON object, no code fences, no extra text:
{"reply": string, "translation": string, "correction": string | null, "emotion": "happy" | "thinking" | "encouraging" | "surprised"}`;
}

function extractJson(text: string) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  if (!API_KEY) {
    return NextResponse.json(
      { error: "GROQ_API_KEY não configurada no servidor." },
      { status: 500 }
    );
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
  }

  const language = LANGUAGES.find((l) => l.code === body?.language);
  const level = LEVELS.find((l) => l.id === body?.level);
  const scenario = SCENARIOS.find((s) => s.id === body?.scenario);
  if (!language || !level || !scenario) {
    return NextResponse.json({ error: "Idioma, nível ou cenário inválido." }, { status: 400 });
  }

  const raw: unknown[] = Array.isArray(body?.messages) ? body.messages : [];
  const history: ChatMessage[] = raw
    .filter(
      (m: any): m is ChatMessage =>
        m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim().length > 0
    )
    .slice(-MAX_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));

  // A API exige começar com uma mensagem do usuário.
  while (history.length && history[0].role !== "user") history.shift();
  if (history.length === 0) {
    history.push({
      role: "user",
      content: "(The session just started. Greet me and begin the scenario.)",
    });
  }

  try {
    const res = await fetch(`${BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        // Modelos de raciocínio (gpt-oss) gastam tokens "pensando", então o limite é maior
        // e o esforço é baixo para a conversa ficar rápida.
        max_tokens: 1500,
        temperature: 0.7,
        response_format: { type: "json_object" },
        ...(MODEL.startsWith("openai/gpt-oss") ? { reasoning_effort: "low" } : {}),
        messages: [
          {
            role: "system",
            content: buildSystemPrompt(language.name, level.prompt, scenario.prompt),
          },
          ...history,
        ],
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("Erro do provedor de IA:", res.status, detail.slice(0, 300));
      const msg =
        res.status === 429
          ? "Muitas conversas ao mesmo tempo (limite gratuito). Espere um minuto e tente de novo."
          : "Não consegui falar com o tutor agora. Tente novamente.";
      return NextResponse.json({ error: msg }, { status: 502 });
    }

    const data = await res.json();
    const text: string = data?.choices?.[0]?.message?.content ?? "";
    const parsed = extractJson(text);

    const reply =
      typeof parsed?.reply === "string" && parsed.reply.trim()
        ? parsed.reply.trim()
        : text.trim();

    return NextResponse.json({
      reply,
      translation: typeof parsed?.translation === "string" ? parsed.translation : "",
      correction:
        typeof parsed?.correction === "string" && parsed.correction.trim()
          ? parsed.correction.trim()
          : null,
      emotion: EMOTIONS.includes(parsed?.emotion) ? parsed.emotion : "happy",
    });
  } catch (err: any) {
    console.error("Erro na API do tutor:", err?.message || err);
    return NextResponse.json(
      { error: "Não consegui falar com o tutor agora. Tente novamente." },
      { status: 502 }
    );
  }
}
