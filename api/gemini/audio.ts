import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenAI } from '@google/genai';

const SYSTEM_INSTRUCTION = `Tu es Maître Solon, un professeur et mentor éducatif d'une grande bienveillance, expert du Baccalauréat haïtien (NS4).`;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ error: 'Configuration manquante : Clé API non configurée.' });
  }

  const { audioBase64, mimeType, subjectTitle } = req.body;

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: [
        {
          role: 'user',
          parts: [
            { inlineData: { data: audioBase64, mimeType } },
            { text: `L'élève explique le sujet suivant : "${subjectTitle}". Évalue son explication sur 20. Fournis un feedback constructif en JSON avec les champs suivants : score (nombre), feedback (string), pointsForts (string[]), aRevoir (string[]).` },
          ],
        },
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
      },
    });

    const result = JSON.parse(response.text || '{}');
    res.json(result);
  } catch (error: any) {
    console.error('Gemini audio evaluation error:', error);
    res.status(500).json({ error: "Erreur lors de l'analyse de ton explication." });
  }
}
