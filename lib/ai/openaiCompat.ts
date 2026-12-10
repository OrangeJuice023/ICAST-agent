import type {
  AIProvider,
  AiChatMessage,
  AiToolDef,
  AiTurnResult,
} from "./types";

// OpenAI-compatible provider (OpenAI, Azure OpenAI, Together, local
// servers...). Plain fetch — runs on Node and edge.
export function createOpenAICompatibleProvider(opts: {
  apiKey: string;
  model: string;
  baseUrl: string;
}): AIProvider {
  const url = `${opts.baseUrl.replace(/\/$/, "")}/chat/completions`;

  async function chat(
    system: string,
    messages: AiChatMessage[],
    tools: AiToolDef[],
    toolRoundTrips: { toolCall: { id: string; name: string; input: Record<string, unknown> }; result: string }[] = []
  ): Promise<AiTurnResult> {
    const wireMessages: Record<string, unknown>[] = [
      { role: "system", content: system },
      ...messages.map((m) => ({ role: m.role, content: m.content })),
    ];
    for (const t of toolRoundTrips) {
      wireMessages.push({
        role: "assistant",
        content: null,
        tool_calls: [
          {
            id: t.toolCall.id,
            type: "function",
            function: { name: t.toolCall.name, arguments: JSON.stringify(t.toolCall.input) },
          },
        ],
      });
      wireMessages.push({ role: "tool", tool_call_id: t.toolCall.id, content: t.result });
    }
    const body: Record<string, unknown> = {
      model: opts.model,
      messages: wireMessages,
      max_tokens: 1024,
    };
    if (tools.length > 0) {
      body.tools = tools.map((t) => ({
        type: "function",
        function: {
          name: t.name,
          description: t.description,
          parameters: {
            type: "object",
            properties: t.inputSchema.properties,
            required: t.inputSchema.required ?? [],
          },
        },
      }));
    }
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${opts.apiKey}`,
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`AI provider error ${res.status}: ${text.slice(0, 300)}`);
    }
    const data = (await res.json()) as {
      choices?: {
        message?: {
          content?: string | null;
          tool_calls?: {
            id: string;
            function?: { name?: string; arguments?: string };
          }[];
        };
      }[];
    };
    const msg = data.choices?.[0]?.message;
    const toolCalls: AiTurnResult["toolCalls"] = (msg?.tool_calls ?? []).map((c) => {
      let input: Record<string, unknown> = {};
      try {
        input = JSON.parse(c.function?.arguments ?? "{}") as Record<string, unknown>;
      } catch {
        input = {};
      }
      return { id: c.id, name: c.function?.name ?? "unknown", input };
    });
    return { text: msg?.content ?? "", toolCalls };
  }

  return {
    name: "openai-compatible",
    chat,
    async complete(system: string, user: string): Promise<string> {
      const result = await chat(system, [{ role: "user", content: user }], []);
      return result.text;
    },
  };
}
