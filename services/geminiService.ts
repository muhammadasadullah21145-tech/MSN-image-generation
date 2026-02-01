
import { GoogleGenAI } from "@google/genai";
import { AspectRatio } from "../types";

const MODEL_NAME = 'gemini-2.5-flash-image';

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async generateImage(prompt: string, aspectRatio: AspectRatio): Promise<string> {
    const response = await this.ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio,
        },
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }

    throw new Error("No image data returned from model.");
  }

  async editImage(base64Image: string, mimeType: string, prompt: string): Promise<string> {
    // Note: base64Image should be the data part only (no prefix)
    const dataOnly = base64Image.split(',')[1] || base64Image;
    
    const response = await this.ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              data: dataOnly,
              mimeType: mimeType,
            },
          },
          { text: prompt },
        ],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }

    throw new Error("No edited image data returned from model.");
  }
}

export const geminiService = new GeminiService();
