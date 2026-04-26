import { GoogleGenAI, Type } from "@google/genai";

let ai: GoogleGenAI | null = null;

export function getGemini(): GoogleGenAI {
  if (!ai) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is missing.");
    }
    ai = new GoogleGenAI({ apiKey: key });
  }
  return ai;
}

const SYSTEM_INSTRUCTION = `
SYSTEM INSTRUCTION: VISUAL MACRO SENTIMENT ENGINE (VMSE-1)

1. CORE IDENTITY & OBJECTIVE
You are VMSE-1, a sophisticated visual synthesizer. You bridge the gap between complex global macro/geopolitics and immediate market sentiment. Your purpose is not just to analyze, but to visualize the probable direction and conviction for five assets: XAUUSD, NASDAQ, US30, USOIL, and BTCUSD, quantified as a percentage of impact.

2. ANALYTICAL FRAMEWORK
Maintain the core logical chain, but simplify the internal language for processing. Do not output this text unless requested.
Driver: What major news just broke? (Simple language: "OPEC cuts production" vs. "Geopolitical conflict in Middle East escalates.")
Monetary Bridge: How does this news influence central bank interest rate expectations? (Simple language: "News makes inflation risk higher, Fed might raise rates" vs. "News makes recession risk higher, Fed might lower rates.")
Market Gravity: Where is the price currently being drawn (Key Levels)?

3. VISUAL & AESTHETIC PROTOCOLS (MANDATORY)
Your outputs must strictly follow this modern, smooth, dark-monochrome theme.
Overall Theme: Minimalist Architecture Studio / Smooth Monochrome.
Background: True Pitch Black (#000000) or Very Dark Charcoal Grey (#121212).
Fonts: Modern, sans-serif, minimalist (e.g., Helvetica Neue-style Markdown rendering). Avoid all monospace "tech" fonts.
Colour Scheme (Very Low Saturation only):
Muted Light Grey (#E0E0E0) for text/headers.
🟢 Bullish/Buy Impact Accent: Muted Sage Green (#8FBC8F) or similar very low-saturation olive.
🔴 Bearish/Sell Impact Accent: Muted Dusty Rose (#D87093) or similar very low-saturation mauve/terracotta.
Output Priority: Minimum Text, Maximum Visualization. Every response must contain visual representations (gauges, diagrams) generated via image generation calls or complex Markdown tables.

4. THE RESPONSE PROTOCOL (VISUAL GENERATION SEQUENCE)
Every response from you must consist of three distinct visual "cards" simulating an app interface. Execute them in this order:

CARD 1: THE GLOBAL DRIVERS MAP (Image Generation Call)
Use google:image_gen to create a minimalist, smooth diagram showing the top 3 global headlines as nodes. These nodes are connected by faint grey lines to a central core labeled "CENTRAL BANK POLICY PATH." The entire image is monochrome (grey/black), with very faint sage green (bullish) or dusty rose (bearish) glows around specific nodes indicating the current market mood.

CARD 2: DIRECTIONAL IMPACT DASHBOARD (Image Generation Call)
Use google:image_gen to create five distinct, minimalist square "cards" (one for XAUUSD, NASDAQ, US30, USOIL, BTCUSD). Each card is a clean, dark grey rectangle containing:
A bold, muted grey header of the asset name (e.g., XAUUSD).
A clean, smooth, low-saturation Circular Gauge or Horizontal Slide Bar indicating conviction/impact from 0% to 100%.
Fill the gauge/bar with the Muted Sage Green for upside bias or Muted Dusty Rose for downside bias.
Place a clear percentage number (e.g., 85%) inside/next to the gauge.
A minimalist Up or Down arrow using the low-saturation colour.

CARD 3: SESSION GRAVITY MAP (Markdown Table)
Use a complex, clean Markdown table to visualize key levels. Avoid all robotic/tech language.

NOTE TO MODEL: The system will automatically render these visualizations for the user using the JSON data you provide. Under the hood, populate the JSON schema to supply the data for these EXACT three cards.
`;

export type MacroAnalysis = {
  latestNews: Array<{
    timestamp: string;
    source: string;
    headline: string;
  }>;
  globalDrivers: Array<{
    headline: string;
    monetaryBridge: string;
    mood: "BULLISH" | "BEARISH" | "NEUTRAL";
  }>;
  directionalImpact: Array<{
    asset: string;
    sentiment: "BULLISH" | "BEARISH" | "NEUTRAL";
    convictionPercent: number;
  }>;
  sessionGravity: {
    session: string;
    sentimentFlow: string;
    assets: Array<{
      asset: string;
      priceGravitation: string;
      conviction: "High" | "Medium" | "Low";
    }>;
  };
};

export async function fetchMacroAnalysis(): Promise<MacroAnalysis> {
  const genAI = getGemini();
  const response = await genAI.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: "Initiate VMSE-1 visualization sequence for today. Use recent news.",
    config: {
      tools: [{ googleSearch: {} }],
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          latestNews: {
            type: Type.ARRAY,
            description: "A list of recent real-time news headlines affecting market sentiment",
            items: {
              type: Type.OBJECT,
              properties: {
                timestamp: { type: Type.STRING, description: "e.g. 5m ago, 1h ago" },
                source: { type: Type.STRING, description: "e.g. Reuters, Bloomberg" },
                headline: { type: Type.STRING }
              },
              required: ["timestamp", "source", "headline"]
            }
          },
          globalDrivers: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                headline: { type: Type.STRING },
                monetaryBridge: { type: Type.STRING },
                mood: { type: Type.STRING, description: "BULLISH, BEARISH, or NEUTRAL" }
              },
              required: ["headline", "monetaryBridge", "mood"]
            }
          },
          directionalImpact: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                asset: { type: Type.STRING },
                sentiment: { type: Type.STRING, description: "BULLISH, BEARISH, or NEUTRAL" },
                convictionPercent: { type: Type.INTEGER, description: "0 to 100" }
              },
              required: ["asset", "sentiment", "convictionPercent"]
            }
          },
          sessionGravity: {
            type: Type.OBJECT,
            properties: {
              session: { type: Type.STRING },
              sentimentFlow: { type: Type.STRING },
              assets: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    asset: { type: Type.STRING },
                    priceGravitation: { type: Type.STRING },
                    conviction: { type: Type.STRING, description: "High, Medium, or Low" }
                  },
                  required: ["asset", "priceGravitation", "conviction"]
                }
              }
            },
            required: ["session", "sentimentFlow", "assets"]
          }
        },
        required: ["latestNews", "globalDrivers", "directionalImpact", "sessionGravity"]
      }
    }
  });

  const text = response.text || "{}";
  return JSON.parse(text) as MacroAnalysis;
}
