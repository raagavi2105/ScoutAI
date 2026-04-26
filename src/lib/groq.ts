type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

const API_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = process.env.GROQ_MODEL ?? "llama-3.1-8b-instant";

// Named API keys — set different keys in .env.local to split rate limits
export type GroqKeyName = "parser" | "copilot" | "chatbot" | "default";

function resolveApiKey(keyName: GroqKeyName = "default"): string | undefined {
  const envMap: Record<GroqKeyName, string | undefined> = {
    parser: process.env.GROQ_API_KEY_PARSER,
    copilot: process.env.GROQ_API_KEY_COPILOT,
    chatbot: process.env.GROQ_API_KEY_CHATBOT,
    default: undefined,
  };
  const specific = envMap[keyName]?.trim().replace(/^"|"$/g, "");
  const fallback = process.env.GROQ_API_KEY?.trim().replace(/^"|"$/g, "");
  return specific || fallback;
}

export async function callGroqJson<T>(messages: ChatMessage[], keyName: GroqKeyName = "default"): Promise<T | null> {
  const apiKey = resolveApiKey(keyName);

  if (!apiKey) {
    return null;
  }

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages,
      }),
    });

    if (!response.ok) {
      return null;
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const content = payload.choices?.[0]?.message?.content;
    if (!content) {
      return null;
    }

    try {
      return JSON.parse(content) as T;
    } catch {
      return null;
    }
  } catch {
    // Network/timeout/DNS issues should not break the pipeline; callers have heuristic fallbacks.
    return null;
  }
}

export async function callGroqTextStrict(messages: ChatMessage[], keyName: GroqKeyName = "default"): Promise<string> {
  const apiKey = resolveApiKey(keyName);

  if (!apiKey) {
    throw new Error("GROQ_API_KEY is missing");
  }

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: DEFAULT_MODEL,
      temperature: 0.35,
      messages,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Groq request failed (${response.status}): ${body}`);
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = payload.choices?.[0]?.message?.content?.trim();

  if (!content) {
    throw new Error("Groq response did not include message content");
  }

  return content;
}

