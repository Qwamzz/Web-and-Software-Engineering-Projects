
import { GoogleGenAI, Type } from "@google/genai";
import { WeatherData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const fetchWeatherBySearch = async (query: string): Promise<WeatherData> => {
  const modelName = 'gemini-3-flash-preview';
  
  const systemInstruction = `
    You are a professional meteorologist. Your task is to provide real-time weather information based on Google Search results.
    You must return the data in a valid JSON format.
    
    Structure the response with these exact keys:
    - city (string)
    - country (string)
    - current: { temp (number), condition (string), description (string), high (number), low (number), feelsLike (number), humidity (number), windSpeed (number), uvIndex (number), visibility (number), pressure (number) }
    - forecast: Array of 7 objects with { day (string), temp (number), low (number), condition (string) }
    - aiAnalysis: A 2-3 sentence conversational summary of the weather today, including clothing or travel advice.
    
    Ensure all temperatures are in Celsius.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: `What is the current weather and 7-day forecast for ${query}? Provide the data in the requested JSON format.`,
      config: {
        systemInstruction,
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    if (!text) throw new Error("No data received from SkyCast AI service.");

    // Extract grounding sources
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || 'Source',
      uri: chunk.web?.uri || '#'
    })).filter((s: any) => s.uri !== '#') || [];

    const parsedData = JSON.parse(text);
    return { ...parsedData, sources };
  } catch (error) {
    console.error("Gemini Error:", error);
    throw new Error("Failed to fetch weather data. Please try again later.");
  }
};
