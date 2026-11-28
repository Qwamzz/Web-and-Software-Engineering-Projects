
import { GoogleGenAI } from "@google/genai";
import { ConversionResult } from "../types";

export const convertCurrency = async (
  from: string,
  to: string,
  amount: number
): Promise<ConversionResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Act as a high-end financial analyst. Calculate the conversion of ${amount} ${from} to ${to}. 
    Provide:
    1. The current exchange rate.
    2. The calculated result.
    3. A brief 1-sentence market context (e.g., trend, recent volatility, or if there is a discrepancy between official and parallel market rates for currencies like NGN or GHS).
    Keep the tone professional and concise.`,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const text = response.text || "Could not retrieve conversion data.";
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  
  const sources = chunks
    .filter((c: any) => c.web)
    .map((c: any) => ({
      title: c.web.title,
      uri: c.web.uri
    }));

  return {
    text,
    sources,
    timestamp: new Date().toISOString(),
  };
};

export const processSmartQuery = async (query: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `You are an elite scientific calculator and global finance assistant. Solve the user's multi-step mathematical or financial query: "${query}". 
    Use Google Search if current data (like currency rates, stock prices, or specific math constants) is required.
    Format your output clearly, using bold for final values.`,
    config: {
      tools: [{ googleSearch: {} }]
    }
  });

  return response.text || "I'm sorry, I couldn't process that request.";
};
