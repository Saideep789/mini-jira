import { Injectable, Logger, ServiceUnavailableException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly apiKey: string | undefined;
  private readonly model = "gpt-4o-mini";

  constructor(private config: ConfigService) {
    this.apiKey = config.get<string>("OPENAI_API_KEY");
  }

  // ─── Core call ──────────────────────────────────────────────────────────
  private async chat(messages: ChatMessage[], maxTokens = 400): Promise<string> {
    if (!this.apiKey) {
      throw new ServiceUnavailableException(
        "AI features require an OPENAI_API_KEY in .env"
      );
    }

    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ model: this.model, messages, max_tokens: maxTokens }),
    });

    if (!res.ok) {
      const body = await res.text();
      this.logger.error(`OpenAI error ${res.status}: ${body}`);
      throw new ServiceUnavailableException("AI request failed. Try again later.");
    }

    const data = await res.json();
    return data.choices?.[0]?.message?.content?.trim() ?? "";
  }

  // ─── Features ──────────────────────────────────────────────────────────

  async generateDescription(title: string, context?: string): Promise<{ description: string }> {
    const userMsg = context
      ? `Task title: "${title}"\nProject context: ${context}`
      : `Task title: "${title}"`;

    const text = await this.chat([
      {
        role: "system",
        content:
          "You are a senior software engineer helping write clear, concise task descriptions for a project management tool. " +
          "Write 2-4 sentences describing what the task involves, acceptance criteria, and potential edge cases. " +
          "Be specific and actionable. Do not use markdown headers.",
      },
      { role: "user", content: userMsg },
    ]);

    return { description: text };
  }

  async suggestPriority(title: string, description?: string): Promise<{ priority: string; reason: string }> {
    const userMsg = `Task title: "${title}"${description ? `\nDescription: ${description}` : ""}`;

    const text = await this.chat([
      {
        role: "system",
        content:
          "You are a project manager. Analyze the task and respond ONLY with valid JSON in this format: " +
          '{"priority": "low"|"medium"|"high"|"urgent", "reason": "one sentence explanation"}. ' +
          "urgent = production issues / security / blockers. high = important feature or deadline. medium = standard work. low = nice-to-have.",
      },
      { role: "user", content: userMsg },
    ], 150);

    try {
      const clean = text.replace(/```json|```/g, "").trim();
      return JSON.parse(clean);
    } catch {
      return { priority: "medium", reason: "Could not determine priority automatically." };
    }
  }

  async breakIntoSubtasks(title: string, description?: string): Promise<{ subtasks: string[] }> {
    const userMsg = `Task: "${title}"${description ? `\nDescription: ${description}` : ""}`;

    const text = await this.chat([
      {
        role: "system",
        content:
          "You are a senior developer. Break this task into 3-6 concrete, actionable subtasks. " +
          'Respond ONLY with valid JSON: {"subtasks": ["subtask 1", "subtask 2", ...]}. ' +
          "Each subtask should be completable in less than a day.",
      },
      { role: "user", content: userMsg },
    ], 300);

    try {
      const clean = text.replace(/```json|```/g, "").trim();
      return JSON.parse(clean);
    } catch {
      return { subtasks: ["Could not generate subtasks. Try again."] };
    }
  }

  async improveTitle(title: string): Promise<{ suggestions: string[] }> {
    const text = await this.chat([
      {
        role: "system",
        content:
          "You are a technical writer. Given a task title, suggest 3 improved versions that are clearer and more specific. " +
          'Respond ONLY with valid JSON: {"suggestions": ["title 1", "title 2", "title 3"]}.',
      },
      { role: "user", content: `Original title: "${title}"` },
    ], 200);

    try {
      const clean = text.replace(/```json|```/g, "").trim();
      return JSON.parse(clean);
    } catch {
      return { suggestions: [title] };
    }
  }

  async sprintSummary(taskTitles: string[]): Promise<{ summary: string }> {
    const list = taskTitles.map((t, i) => `${i + 1}. ${t}`).join("\n");

    const text = await this.chat([
      {
        role: "system",
        content:
          "You are a project manager. Write a concise 3-5 sentence sprint summary based on the completed tasks. " +
          "Mention key themes, what was shipped, and any patterns you notice. Be professional and positive.",
      },
      { role: "user", content: `Completed tasks this sprint:\n${list}` },
    ], 300);

    return { summary: text };
  }
}
