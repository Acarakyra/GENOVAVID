import { GoogleGenAI } from "@google/genai";
import { AspectRatio, Resolution } from "../types";

export const generateVideo = async (
  prompt: string,
  aspectRatio: AspectRatio,
  resolution: Resolution,
  imageBytes?: string,
  onProgress?: (message: string) => void
): Promise<string> => {
  onProgress?.("Menyiapkan permintaan ke Veo AI...");

  try {
    // Create instance right before the first API call to ensure latest API key
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt || (imageBytes ? 'Animate this image in a cinematic way' : 'Cinematic scenic flythrough'),
      image: imageBytes ? {
        imageBytes: imageBytes,
        mimeType: 'image/png'
      } : undefined,
      config: {
        numberOfVideos: 1,
        resolution: resolution,
        aspectRatio: aspectRatio
      }
    });

    onProgress?.("Video sedang diproses. Ini mungkin memakan waktu 2-3 menit...");

    let pollCount = 0;
    while (!operation.done) {
      // Steady interval for polling
      await new Promise(resolve => setTimeout(resolve, 10000));
      
      // Create a fresh instance for each polling call as per guidelines
      const pollAi = new GoogleGenAI({ apiKey: process.env.API_KEY });
      operation = await pollAi.operations.getVideosOperation({ operation: operation });
      
      pollCount++;
      if (pollCount > 60) { // Safety timeout ~10 mins
        throw new Error("Permintaan pembuatan video melebihi batas waktu.");
      }
      
      const messages = [
        "Menganalisis skenario visual...",
        "Me-render frame dengan kualitas tinggi...",
        "Menerapkan efek pencahayaan dinamis...",
        "Menghaluskan transisi antar frame...",
        "Hampir selesai, sedang mengekspor file MP4..."
      ];
      onProgress?.(messages[Math.min(pollCount % messages.length, messages.length - 1)]);
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) {
      throw new Error("Gagal mengambil tautan unduhan video.");
    }

    // Fetch the actual video bytes using the API key
    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    
    // Handle error where API key might be invalid or project not found
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error("Requested entity was not found.");
      }
      throw new Error(`Gagal mengunduh video: ${response.statusText}`);
    }
    
    const blob = await response.blob();
    return URL.createObjectURL(blob);
    
  } catch (error: any) {
    console.error("Veo Error:", error);
    if (error.message?.includes("Requested entity was not found")) {
        throw new Error("API Key tidak valid atau tidak mendukung Veo. Silakan pilih kembali.");
    }
    throw error;
  }
};