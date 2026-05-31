// ── Maître Solon — Edge Function Gemini Text ─────────────────────────────────
// Deployed on Supabase Edge Runtime (Deno). verify_jwt: false
// The GEMINI_API_KEY is stored as a Supabase Secret server-side.

const MODEL    = "gemini-2.5-flash-lite";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

const corsHeaders = {
  "Access-Control-Allow-Origin":  "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  // ── Preflight CORS ──────────────────────────────────────────────────────────
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
  if (!GEMINI_API_KEY) {
    return new Response(
      JSON.stringify({ error: "GEMINI_API_KEY non configurée côté serveur." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  try {
    const { prompt, history = [], attachments = [] } = await req.json();

    // ── Instruction système ─────────────────────────────────────────────────
    const systemInstruction = {
      parts: [{
        text: `Tu es Maître Solon, un tuteur IA expert en préparation au BAC haïtien (baccalauréat).
Tu aides les élèves à réviser efficacement, comprendre les concepts difficiles et s'entraîner pour leurs examens.
Tu réponds TOUJOURS en français, de manière claire, pédagogique et encourageante.
Tu peux utiliser des formules mathématiques en LaTeX ($ pour inline, $$ pour bloc).
Tu adaptes tes explications au niveau lycéen haïtien.`,
      }],
    };

    // ── Historique de conversation ──────────────────────────────────────────
    const contents: any[] = [];

    for (const msg of history) {
      contents.push({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }],
      });
    }

    // ── Message utilisateur (avec pièces jointes éventuelles) ───────────────
    const userParts: any[] = [];

    for (const att of attachments) {
      userParts.push({ inlineData: { data: att.data, mimeType: att.mimeType } });
    }
    userParts.push({ text: prompt });

    contents.push({ role: "user", parts: userParts });

    // ── Corps de la requête Gemini ──────────────────────────────────────────
    const body: any = {
      system_instruction: systemInstruction,
      contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 8192,
      },
      tools: [{ googleSearch: {} }],
    };

    // ── Appel à l'API Gemini ────────────────────────────────────────────────
    const geminiRes = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      if (geminiRes.status === 429) {
        throw new Error("quota_exceeded: Le quota de l'API IA est dépassé. Réessaie dans quelques minutes.");
      }
      throw new Error(`Gemini API ${geminiRes.status}: ${errText}`);
    }

    const data = await geminiRes.json();

    // ── Extraction du texte ─────────────────────────────────────────────────
    const text = data.candidates?.[0]?.content?.parts
      ?.filter((p: any) => p.text)
      ?.map((p: any) => p.text)
      ?.join("") ?? "";

    // ── Extraction des sources (Google Search grounding) ────────────────────
    const sources: { title: string; uri: string }[] = [];
    const chunks = data.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
    for (const chunk of chunks) {
      if (chunk.web?.uri) {
        sources.push({ title: chunk.web.title ?? chunk.web.uri, uri: chunk.web.uri });
      }
    }

    return new Response(JSON.stringify({ text, sources }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (err: any) {
    console.error("[gemini-text] Error:", err.message);
    return new Response(
      JSON.stringify({ error: err.message ?? "Erreur inconnue" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
