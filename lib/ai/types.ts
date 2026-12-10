// Provider-neutral AI types. Receptionist code talks to AIProvider; the
// concrete provider (Anthropic, OpenAI-compatible) is chosen by env vars.
export interface AiChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AiToolDef {
  name: string;
  description: string;
  inputSchema: {
    type: "object";
    properties: Record<string, unknown>;
    required?: string[];
  };
}

export interface AiToolCall {
  id: string;
  name: string;
  input: Record<string, unknown>;
}

export interface AiTurnResult {
  text: string;
  toolCalls: AiToolCall[];
}

export interface AIProvider {
  name: string;
  chat(
    system: string,
    messages: AiChatMessage[],
    tools: AiToolDef[],
    toolRoundTrips?: { toolCall: AiToolCall; result: string }[]
  ): Promise<AiTurnResult>;
  // Single-shot completion for summaries and analysis (no tools).
  complete(system: string, user: string): Promise<string>;
}
