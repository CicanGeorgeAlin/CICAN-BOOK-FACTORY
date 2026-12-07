import { withSupabase } from "npm:@supabase/server@1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://cicangeorgealin.github.io",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: corsHeaders });

const tasks = new Set(["outline", "chapter", "edit", "description", "keywords", "reader_analysis"]);

export default {
  fetch: async (req: Request) => {
    if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
    return withSupabase({ auth: "user" }, async (request, ctx) => {
      if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);

      const allowedEmail = (Deno.env.get("CICAN_ALLOWED_EMAIL") || "").trim().toLowerCase();
      const callerEmail = String(ctx.userClaims?.email || "").trim().toLowerCase();
      if (!allowedEmail || callerEmail !== allowedEmail) {
        return json({ error: "AI access is not enabled for this account. Ask the workspace owner to configure the approved account email." }, 403);
      }

      const apiKey = Deno.env.get("OPENAI_API_KEY");
      const model = Deno.env.get("OPENAI_MODEL");
      if (!apiKey || !model) {
        return json({ error: "The AI service is not configured yet. Add OPENAI_API_KEY and OPENAI_MODEL as private Supabase Function secrets." }, 503);
      }

      let body: Record<string, unknown>;
      try { body = await request.json(); }
      catch { return json({ error: "Send a valid JSON request." }, 400); }

      const task = String(body.task || "");
      const context = typeof body.context === "string" ? body.context.trim() : "";
      if (!tasks.has(task)) return json({ error: "Choose a supported book task." }, 400);
      if (!context || context.length > 24000) return json({ error: "Add task details (maximum 24,000 characters)." }, 400);

      const taskInstructions: Record<string, string> = {
        outline: "Create a detailed, original nonfiction book outline. Include reader promise, audience, chapter goals, practical exercises where appropriate, and research gaps. Do not invent evidence.",
        chapter: "Draft the requested book chapter for the stated audience. Be original, specific, useful and clear. Mark factual claims that need sources. Never fabricate citations, quotations, statistics or personal experience.",
        edit: "Edit the supplied manuscript for clarity, structure, grammar, consistency and reader usefulness. Preserve the author's meaning. Explain material changes and flag unsupported claims.",
        description: "Draft an accurate, compelling Amazon book description. Do not invent endorsements, awards, credentials or guaranteed outcomes.",
        keywords: "Suggest relevant reader-search keyword phrases from the supplied book details. Do not claim search volume or ranking data unless provided.",
        reader_analysis: "Analyse only the reader feedback supplied. Separate recurring themes from isolated comments, quote no more than needed, and state sample limitations. Never claim statistical representativeness."
      };

      const { data: allowed, error: quotaError } = await ctx.supabase.rpc("consume_ai_quota", { p_limit: 30 });
      if (quotaError) return json({ error: "AI usage protection is unavailable. Apply the AI usage limits migration before enabling generation." }, 503);
      if (!allowed) return json({ error: "You have reached the initial limit of 30 AI requests this month. Try again next month or adjust the quota in your private backend configuration." }, 429);

      const upstream = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          instructions: "You are the CICAN BOOK FACTORY editorial assistant. Prioritise reader value, originality, accuracy and transparent uncertainty. Never fabricate facts, sources, reviews, sales, rankings or citations. The publisher must review and approve all output. Task: " + taskInstructions[task],
          input: context,
          max_output_tokens: 5000
        })
      });

      const result = await upstream.json().catch(() => ({}));
      if (!upstream.ok) {
        return json({ error: "The AI provider returned an error. Check the private API configuration and usage limits.", provider_status: upstream.status }, 502);
      }

      const output = typeof result.output_text === "string" ? result.output_text :
        (Array.isArray(result.output) ? result.output.flatMap((item: any) =>
          item.type === "message" && Array.isArray(item.content)
            ? item.content.filter((part: any) => part.type === "output_text").map((part: any) => part.text || "")
            : []
        ).join("\n") : "");

      if (!output) return json({ error: "The AI provider returned no text. Try again with a shorter request." }, 502);
      return json({ text: output, model, task, review_required: true });
    })(req);
  }
};
