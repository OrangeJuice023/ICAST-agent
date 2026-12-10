import type {
  AIProvider,
  AiChatMessage,
  AiToolDef,
  AiTurnResult,
} from "./types";

// Anthropic provider via direct REST calls (no SDK — the official SDK pulls
// in node:fs/node:path, which cannot bundle for the edge runtime).
// API: https://docs.anthropic.com/en/api/messages
const API_URL = "https://api.anthropic.com/v1/messages";
const API_VERSION = "2023-06-01";

interface AnthropicContentBlock {
  type: string;
  text?: string;
  id?: string;
  name?: string;
  input?: Record<string, unknown>;
}

interface AnthropicResponse {
  content?: AnthropicContentBlock[];
  stop_reason?: string;
}

export function createAnthropicProvider(opts: {
  apiKey: string;
  model: string;
}): AIProvider {
  async function callApi(body: Record<string, unknown>): Promise<AnthropicResponse> {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": opts.apiKey,
        "anthropic-version": API_VERSION,
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      const err = new Error(`Anthropic API error ${res.status}: ${text.slice(0, 300)}`);
      (err as Error & { status?: number }).status = res.status;
      throw err;
    }
    return (await res.json()) as AnthropicResponse;
  }

  function toResult(data: AnthropicResponse): AiTurnResult {
    let text = "";
    const toolCalls: AiTurnResult["toolCalls"] = [];
    for (const block of data.content ?? []) {
      if (block.type === "text" && block.text) text += block.text;
      else if (block.type === "tool_use" && block.id && block.name)
        toolCalls.push({ id: block.id, name: block.name, input: block.input ?? {} });
    }
    return { text, toolCalls };
  }

  async function chat(
    system: string,
    messages: AiChatMessage[],
    tools: AiToolDef[],
    toolRoundTrips: { toolCall: { id: string; name: string; input: Record<string, unknown> }; result: string }[] = []
  ): Promise<AiTurnResult> {
    const wireMessages: Record<string, unknown>[] = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));
    for (const t of toolRoundTrips) {
      wireMessages.push({
        role: "assistant",
        content: [
          { type: "tool_use", id: t.toolCall.id, name: t.toolCall.name, input: t.toolCall.input },
        ],
      });
      wireMessages.push({
        role: "user",
        content: [{ type: "tool_result", tool_use_id: t.toolCall.id, content: t.result }],
      });
    }
    const body: Record<string, unknown> = {
      model: opts.model,
      max_tokens: 1024,
      system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
      messages: wireMessages,
    };
    if (tools.length > 0) {
      body.tools = tools.map((t) => ({
        name: t.name,
        description: t.description,
        input_schema: {
          type: "object",
          properties: t.inputSchema.properties,
          ...(t.inputSchema.required ? { required: t.inputSchema.required } : {}),
        },
      }));
    }
    return toResult(await callApi(body));
  }

  return {
    name: "anthropic",
    chat,
    async complete(system: string, user: string): Promise<string> {
      const result = await chat(system, [{ role: "user", content: user }], []);
      return result.text;
    },
  };
}
