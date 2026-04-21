import { GoogleGenAI } from "@google/genai";
import { SaleItem, InventoryItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function getERPInsights(sales: SaleItem[], inventory: InventoryItem[]) {
  const prompt = `
    As a Senior ERP Consultant, analyze the following datasets and provide 3 actionable business recommendations.
    Focus on inventory turnover, potential stock-outs, and revenue trends.

    Inventory Summary: ${JSON.stringify(inventory.map(i => ({ sku: i.sku, stock: i.currentStock, reorder: i.reorderPoint })))}
    Sales Velocity: ${JSON.stringify(sales.slice(-20))}

    Return the analysis in a structured JSON format with:
    {
      "recommendations": [
        { "type": "Procurement" | "Strategy" | "Finance", "title": "string", "desc": "string" }
      ],
      "marketForecast": "A brief sentence about the next 30 days."
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("AI Insight generation failed:", error);
    return null;
  }
}
