// ── Maître Solon — Edge Function Gemini Audio ────────────────────────────────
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
    const { audioBase64, mimeType, subjectTitle } = await req.json();

    if (!audioBase64 || !mimeType || !subjectTitle) {
      throw new Error("Paramètres manquants : audioBase64, mimeType, subjectTitle requis.");
    }

    // ── Prompt d'évaluation orale ───────────────────────────────────────────
    const evalPrompt = `Tu es un professeur expert qui évalue une explication orale d'élève pour le BAC haïtien.

L'élève vient d'expliquer oralement le sujet suivant : "${subjectTitle}".

Évalue son explication selon ces critères :
- Précision des informations (concepts corrects, dates, faits)
- Clarté et structure de l'explication
- Vocabulaire utilisé
- Complétude de la réponse

Réponds UNIQUEMENT avec un objet JSON valide (sans markdown, sans code block) dans ce format exact :
{
  "score": <nombre entier entre 0 et 100>,
  "feedback": "<commentaire général en 2-3 phrases en français>",
  "pointsForts": ["<point fort 1>", "<point fort 2>"],
  "aRevoir": ["<point à revoir 1>", "<point à revoir 2>"]
}`;

    const body = {
      contents: [{
        role: "user",
        parts: [
          { inlineData: { data: audioBase64, mimeType } },
          { text: evalPrompt },
        ],
      }],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 2048,
      },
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
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";

    // ── Nettoyage du JSON (supprime éventuels blocs markdown) ───────────────
    const cleanJson = rawText
      .replace(/```json\s*/gi, "")
      .replace(/```\s*/g, "")
      .trim();

    let result: any;
    try {
      result = JSON.parse(cleanJson);
    } catch {
      // Fallback si le JSON est mal formé
      result = {
        score: 50,
        feedback: "L'analyse a rencontré un problème de formatage. Réessaie.",
        pointsForts: [],
        aRevoir: ["Réécoute et réessaie l'enregistrement."],
      };
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (err: any) {
    console.error("[gemini-audio] Error:", err.message);
    return new Response(
      JSON.stringify({ error: err.message ?? "Erreur inconnue" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
