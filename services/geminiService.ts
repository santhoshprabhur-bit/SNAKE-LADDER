
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateCommentary(action: string, playerName: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Write a very short, witty, and dramatic game commentary (max 10 words) for a "Snakes and Ladders" game. 
      The event: ${playerName} ${action}. 
      Make it sound like a grand medieval treasure hunt.`,
      config: {
        temperature: 0.8,
        topP: 0.95,
      },
    });
    return response.text?.trim() || "The quest continues...";
  } catch (error) {
    console.error("Gemini failed:", error);
    return "A legendary move!";
  }
}
