import { GoogleGenAI, Type } from "@google/genai";

// Ensure API Key is available
const apiKey = process.env.API_KEY;
if (!apiKey) {
  console.error("API_KEY is missing from environment variables.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || '' });

// Model constants
const VISION_MODEL = 'gemini-2.5-flash-image';
const TEXT_MODEL = 'gemini-3-flash-preview';

/**
 * Describes the content of the canvas.
 */
export const describeSketch = async (base64Image: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: VISION_MODEL,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png',
              data: base64Image
            }
          },
          {
            text: "Describe this sketch in detail. What is being drawn? Keep it concise but descriptive."
          }
        ]
      }
    });

    return response.text || "No description generated.";
  } catch (error) {
    console.error("Error describing sketch:", error);
    throw error;
  }
};

/**
 * Reimagines the sketch based on a prompt.
 */
export const reimagineSketch = async (base64Image: string, prompt: string): Promise<{ text: string, imageUrl?: string }> => {
  try {
    const response = await ai.models.generateContent({
      model: VISION_MODEL,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png',
              data: base64Image
            }
          },
          {
            text: `Reimagine this sketch. ${prompt}. return a high quality image.`
          }
        ]
      }
    });

    let generatedImageUrl: string | undefined;
    let generatedText = "";

    // Iterate through parts to find image and text
    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData) {
          generatedImageUrl = `data:image/png;base64,${part.inlineData.data}`;
        } else if (part.text) {
          generatedText += part.text;
        }
      }
    }

    return {
      text: generatedText.trim(),
      imageUrl: generatedImageUrl
    };
  } catch (error) {
    console.error("Error reimagining sketch:", error);
    throw error;
  }
};

/**
 * Generates a color palette based on a theme.
 */
export const generateColorPalette = async (theme: string): Promise<string[]> => {
  try {
    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: `Generate a harmonious color palette of 5 hex color codes based on the theme: "${theme}". Return only the hex codes.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });
    
    const text = response.text;
    if (!text) return [];
    return JSON.parse(text);
  } catch (error) {
    console.error("Error generating palette:", error);
    return [];
  }
};