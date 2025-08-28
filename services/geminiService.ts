import { GoogleGenAI, Type, Modality } from "@google/genai";
import type { Variant } from '../types';

if (!process.env.API_KEY) {
  // In a real app, you'd want to handle this more gracefully.
  // For this context, we'll alert and prevent initialization.
  alert("API_KEY environment variable not set. Please set it to use the Gemini API.");
  throw new Error("API_KEY not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const handleApiError = (error: unknown): string => {
  console.error("Gemini API Error:", error);
  const errorMessage = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();

  if (errorMessage.includes("api key not valid")) {
    return "Your API key is invalid. Please ensure it is set correctly.";
  }
  if (errorMessage.includes("rate limit exceeded") || errorMessage.includes("429")) {
    return "You've exceeded the request limit. Please wait a moment and try again.";
  }
  if (errorMessage.includes("model is unavailable")) {
    return "The requested AI model is temporarily unavailable. Please try again later.";
  }
  if (errorMessage.includes("500") || errorMessage.includes("503")) {
      return "The AI service is temporarily unavailable. Please try again later.";
  }

  // Fallback for other errors
  return "An unexpected error occurred while communicating with the AI. Please check the console for details.";
};


export const generatePromptVariants = async (brandName: string, description: string, styles: string[]): Promise<Variant[]> => {
  const prompt = `Generate 8 flat-logo prompt variants for a company named '${brandName}' which is about '${description}'. The desired styles are: ${styles.join(', ')}. Create diverse, creative, and actionable text-to-image prompts. Ensure each prompt describes a unique flat, vector-style logo.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            variants: {
              type: Type.ARRAY,
              description: "An array of 8 logo prompt variants.",
              items: {
                type: Type.OBJECT,
                properties: {
                  id: {
                    type: Type.STRING,
                    description: "A unique identifier for this variant, e.g., v1, v2.",
                  },
                  prompt: {
                    type: Type.STRING,
                    description: "The full, detailed text-to-image prompt for generating the logo.",
                  },
                  style: {
                    type: Type.STRING,
                    description: "The primary style category for this logo idea (e.g., Wordmark, Abstract).",
                  },
                  colorHint: {
                    type: Type.STRING,
                    description: "A brief description of the suggested color palette (e.g., 'Vibrant blue and green').",
                  },
                },
                required: ["id", "prompt", "style", "colorHint"],
              },
            },
          },
          required: ["variants"],
        },
      },
    });

    const jsonString = response.text.trim();
    const parsed = JSON.parse(jsonString);
    return parsed.variants;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

export const generateLogoImage = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: `${prompt}, flat vector logo, simple, clean, on a white background`,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/png',
        aspectRatio: '1:1',
      },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
      const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
      return `data:image/png;base64,${base64ImageBytes}`;
    }

    throw new Error("Image generation failed or returned no images.");
  } catch (error) {
     throw new Error(handleApiError(error));
  }
};

export const removeBackgroundImage = async (base64ImageData: string): Promise<string> => {
  try {
    const imagePart = {
      inlineData: {
        mimeType: 'image/png',
        data: base64ImageData,
      },
    };

    const textPart = {
      text: 'Remove the background from this logo, making it transparent. The logo itself should remain unchanged.',
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: { parts: [imagePart, textPart] },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const base64ImageBytes: string = part.inlineData.data;
        return `data:image/png;base64,${base64ImageBytes}`;
      }
    }

    throw new Error("Background removal failed: No image data returned from the API.");
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};