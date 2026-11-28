
import { GoogleGenAI, Type } from "@google/genai";

const MODEL_NAME = 'gemini-3-flash-preview';

export const getBestMove = async (fen: string, history: string[]): Promise<string | null> => {
  try {
    // Initialize GoogleGenAI with the API key from process.env.API_KEY as per guidelines
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = `
      You are a world-class Grandmaster chess engine.
      Current Position (FEN): ${fen}
      Move History: ${history.join(', ')}
      
      Task: Analyze the board and provide the single best move for the current player in Standard Algebraic Notation (SAN).
      Return ONLY a JSON object containing the move.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            move: {
              type: Type.STRING,
              description: 'The best move in Standard Algebraic Notation (SAN), e.g., "e4", "Nf3", "O-O".',
            },
            explanation: {
                type: Type.STRING,
                description: 'Brief tactical reasoning.'
            }
          },
          required: ["move"],
        },
      },
    });

    // Access the text property directly as per guidelines
    const result = JSON.parse(response.text || '{}');
    return result.move || null;
  } catch (error) {
    console.error("Gemini Move Error:", error);
    return null;
  }
};
