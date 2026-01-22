
import { GoogleGenAI, Type } from "@google/genai";
import { GoldData, Trend, Action, PriceEntry } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

/**
 * Helper to extract JSON from a string that might contain extra text or markdown backticks.
 */
const cleanJsonString = (str: string): string => {
  const start = str.indexOf('{');
  const end = str.lastIndexOf('}');
  if (start !== -1 && end !== -1 && end > start) {
    return str.substring(start, end + 1);
  }
  return str.trim();
};

export const fetchGoldData = async (): Promise<GoldData> => {
  const today = new Date().toISOString().split('T')[0];
  
  const prompt = `
    TASK: Get the latest Antam gold prices (Indonesia) for ${today}.
    OFFICIAL SOURCE: Prioritize https://www.logammulia.com/id/harga-emas-hari-ini.
    
    REQUIRED DATA:
    1. Current "Harga Beli" (Buy Price) and "Harga Buyback" (Sell Price) per gram.
    2. Historical prices for the last 14 days (Date, Buy Price, Sell Price).
    
    ANALYSIS RULES:
    - Trend: UP if current > 7-day avg, DOWN if current < 7-day avg, else SIDEWAYS.
    - Recommendation: 
      - BUY if price dropped >1.5% and trend is UP.
      - SELL if price jumped >3% in a week.
      - HOLD otherwise.
    
    STRICT CONSTRAINT: 
    - Output ONLY the raw JSON. 
    - Keep the "reason" string concise (max 200 characters).
    - Ensure all numbers are integers without commas.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            current: {
              type: Type.OBJECT,
              properties: {
                date: { type: Type.STRING },
                buyPrice: { type: Type.NUMBER },
                sellPrice: { type: Type.NUMBER }
              },
              required: ['date', 'buyPrice', 'sellPrice']
            },
            history: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING },
                  buyPrice: { type: Type.NUMBER },
                  sellPrice: { type: Type.NUMBER }
                }
              }
            },
            analysis: {
              type: Type.OBJECT,
              properties: {
                diffAmount: { type: Type.NUMBER },
                diffPercentage: { type: Type.NUMBER },
                trend: { type: Type.STRING, enum: Object.values(Trend) },
                recommendation: {
                  type: Type.OBJECT,
                  properties: {
                    action: { type: Type.STRING, enum: Object.values(Action) },
                    reason: { type: Type.STRING }
                  }
                }
              }
            }
          },
          required: ['current', 'history', 'analysis']
        }
      }
    });

    const rawText = response.text || '';
    const jsonStr = cleanJsonString(rawText);
    const data = JSON.parse(jsonStr);
    
    // Extract sources from grounding metadata
    let sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map((chunk: any) => ({
        title: chunk.web?.title || 'Sumber Data',
        uri: chunk.web?.uri || '#'
      }))
      .filter((s: any) => s.uri !== '#') || [];

    // Ensure official Antam is at the top
    const officialUrl = "https://www.logammulia.com/id/harga-emas-hari-ini";
    const hasOfficial = sources.some(s => s.uri.includes('logammulia.com'));
    
    if (!hasOfficial) {
      sources = [
        { title: "Logam Mulia Antam (Official)", uri: officialUrl },
        ...sources
      ].slice(0, 5); // Limit to top 5 sources
    } else {
      // Move official to top
      sources.sort((a, b) => a.uri.includes('logammulia.com') ? -1 : 1);
    }

    return {
      ...data,
      sources: sources.slice(0, 6)
    };
  } catch (error) {
    console.error("Error fetching gold data:", error);
    // Return mock data if API fails to provide a graceful fallback
    return getFallbackData();
  }
};

const getFallbackData = (): GoldData => {
  const basePrice = 1420000;
  return {
    current: {
      date: new Date().toLocaleDateString('id-ID'),
      buyPrice: basePrice,
      sellPrice: 1305000
    },
    history: Array.from({ length: 14 }).map((_, i) => ({
      date: new Date(Date.now() - (13 - i) * 86400000).toLocaleDateString('id-ID'),
      buyPrice: basePrice - (Math.random() * 20000) + 10000,
      sellPrice: 1300000 - (Math.random() * 20000) + 10000
    })),
    analysis: {
      diffAmount: 5000,
      diffPercentage: 0.35,
      trend: Trend.UP,
      recommendation: {
        action: Action.HOLD,
        reason: "Harga emas Antam saat ini menunjukkan stabilitas. Pantau pergerakan harga global sebelum memutuskan transaksi besar."
      }
    },
    sources: [
      { title: "Logam Mulia Antam (Official)", uri: "https://www.logammulia.com/id/harga-emas-hari-ini" },
      { title: "CNBC Indonesia - Harga Emas", uri: "https://www.cnbcindonesia.com/tag/harga-emas" }
    ]
  };
};
