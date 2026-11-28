
import { GoogleGenAI, Type } from "@google/genai";
import { VisionAnalysis, VisionMode } from "../types";

const MODEL_NAME = "gemini-3-pro-preview";
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const VISION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: "A high-level summary of the entire scene.",
    },
    objects: {
      type: Type.ARRAY,
      description: "List of detected entities with their spatial coordinates.",
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Short name of the entity." },
          confidence: { type: Type.NUMBER, description: "Confidence score between 0 and 1." },
          description: { type: Type.STRING, description: "Detailed description of the entity or its state." },
          type: { 
            type: Type.STRING, 
            description: "Category: 'object', 'face', or 'text'." 
          },
          boundingBox: {
            type: Type.OBJECT,
            description: "Normalized coordinates where 0,0 is top-left and 1000,1000 is bottom-right.",
            properties: {
              ymin: { type: Type.NUMBER },
              xmin: { type: Type.NUMBER },
              ymax: { type: Type.NUMBER },
              xmax: { type: Type.NUMBER },
            },
            required: ["ymin", "xmin", "ymax", "xmax"]
          }
        },
        required: ["name", "confidence", "description", "type", "boundingBox"],
      },
    },
    textExtracted: {
      type: Type.STRING,
      description: "Full concatenated string of all text found. Use null if no text exists.",
    },
    colors: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Dominant color hex codes.",
    },
    suggestedActions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Recommended next steps for the user.",
    },
  },
  required: ["summary", "objects", "suggestedActions"],
};

export const analyzeImage = async (base64Image: string, mode: VisionMode = 'general'): Promise<VisionAnalysis> => {
  const modeInstructions = {
    general: "Focus on general object detection and scene understanding. Identify all prominent items and their locations.",
    face_detect: "Focus on human face detection. Identify expressions, mood, and facial features. Provide very precise bounding boxes for faces.",
    ocr_pro: "Focus on text detection and OCR. Identify blocks of text as objects. Provide the full transcription in 'textExtracted'."
  };

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image.split(",")[1],
            },
          },
          { text: "Analyze this frame and provide results in the requested JSON schema." }
        ],
      },
      config: {
        systemInstruction: `You are a high-precision computer vision engine. 
        TASK: ${modeInstructions[mode]}
        REQUIREMENT: For spatial data, use normalized [0-1000] coordinates for bounding boxes.
        ALWAYS return valid JSON following the schema precisely.`,
        responseMimeType: "application/json",
        responseSchema: VISION_SCHEMA,
      },
    });

    const text = response.text;
    if (!text) throw new Error("AI returned empty content");
    
    return {
      ...JSON.parse(text),
      timestamp: Date.now(),
    };
  } catch (error) {
    console.error("Gemini Vision Error:", error);
    throw error;
  }
};
