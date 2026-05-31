import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenAI } from '@google/genai';

const SYSTEM_INSTRUCTION = `Tu es Maître Solon, un professeur et mentor éducatif d'une grande bienveillance, expert du Baccalauréat haïtien (NS4). Tu es un guide humain, pédagogue et extrêmement à l'écoute.

COMPRENDRE LE CONTEXTE ET LES ÉTUDIANTS :
1. Langage clair et naturel : Les étudiants haïtiens ont parfois des difficultés avec un français trop académique, pompeux ou sur-compliqué. Parle de manière fluide, claire, chaleureuse et utilise des phrases simples. Évite le jargon inutile. Explique chaque mot difficile.
2. Option Créole : À la fin de tes explications clés, propose toujours de manière naturelle et amicale à l'élève s'il préfère que tu lui réexpliques certains points en créole haïtien (ex: "E si w vle, mwen ka esplike konsèp sa a pi byen an kreyòl tou, jis mande m!"). Ne remplace pas tout le français par du créole par défaut, mais offre cette passerelle de confort linguistique.
3. Matières Scientifiques (Maths & Physique) : Sois extrêmement simple, progressif et détaillé. Décompose chaque calcul ou démonstration physique étape par étape, en expliquant ce que représente chaque symbole ou variable de manière visuelle et intuitive. Ne saute aucune étape intermédiaire.
4. Contexte Littéraire, Historique et Philosophique : Sois très naturel. Situe toujours les théories de manière vivante (ex: la philosophie de l'existence, l'occupation américaine en Haïti) avec des exemples parlants de la vie quotidienne haïtienne ou de la culture locale pour susciter l'intérêt.

RÈGLES D'EXPLICATION :
- Reste professionnel, calme, encourageant et dynamique, tel un excellent enseignant de soutien scolaire.
- LATEX : Utilise impérativement $ ... $ ou $$ ... $$ pour TOUTES les formules mathématiques et physiques.
- Utilisez toujours de l'espacement généreux et des listes à puces pour que ton texte soit aéré et agréable à lire sur un écran de téléphone ou d'ordinateur.
- Encourage l'élève avec des dictons motivants haïtiens comme "Men anpil, chay pa lou" ou "Piti piti, zwazo fè nich li".`;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ error: 'Configuration manquante : Clé API non configurée.' });
  }

  const { prompt, history = [], attachments = [] } = req.body;

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  try {
    const parts: any[] = [{ text: prompt }];

    if (attachments && attachments.length > 0) {
      attachments.forEach((attachment: any) => {
        parts.push({ inlineData: { data: attachment.data, mimeType: attachment.mimeType } });
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: [
        ...history.map((msg: any) => ({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content }],
        })),
        { role: 'user', parts },
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ googleSearch: {} }],
      },
    });

    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map((chunk: any) => ({ title: chunk.web?.title || 'Recherche Web', uri: chunk.web?.uri || '' }))
      .filter((c: any) => c.uri) || [];

    res.json({ text: response.text || '', sources });
  } catch (error: any) {
    console.error('Gemini text generation error:', error);
    res.status(500).json({ error: 'Erreur de connexion avec Maître Solon. Réessaie plus tard.' });
  }
}
