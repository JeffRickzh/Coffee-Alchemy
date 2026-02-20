
import { GoogleGenAI, Type } from "@google/genai";
import { FlavorProfile } from "../types";

const parseFlavor = (text: string): FlavorProfile => {
  try {
    const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanText) as FlavorProfile;
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    return {
      bitterness: 50,
      acidity: 50,
      body: 50,
      sweetness: 50,
      description: "虚空中的神秘混合。",
      name: "未知特调",
      fortune: "今日宜探索未知。"
    };
  }
};

export const analyzeBrew = async (
  composition: { type: string; amount: number; color: string }[]
): Promise<FlavorProfile> => {
  if (!process.env.API_KEY) {
    return {
        name: "离线特调",
        description: "API Key 缺失。请享受您的虚拟咖啡。",
        bitterness: 70, acidity: 30, body: 60, sweetness: 20,
        fortune: "连接断开，但咖啡的香气无需网络。"
    };
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const compositionStr = composition
    .map(c => `${Math.round(c.amount)}ml ${c.type}`)
    .join(', ');

  const prompt = `
    我作为一名咖啡师，制作了一杯独特的咖啡，其物理成分如下：${compositionStr}。
    
    请作为一名富有诗意且专业的“咖啡风味鉴赏家”进行分析。
    不要仅仅列出成分，要描述它们混合后的化学反应。
    
    请返回一个严格的 JSON 对象（不要Markdown格式），包含：
    - name: 一个极具美感、简短的中文名字（如“暮光”、“丝绒之吻”）。
    - description: 一段像散文诗一样的中文描述，重点描述入口的触感、余韵和唤起的情感（30-50字）。
    - fortune: 一句简短的、神秘的、像签文一样的“今日咖啡运势”或哲学短句（20字以内）。
    - bitterness, acidity, body, sweetness: 0-100 的数值。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            fortune: { type: Type.STRING },
            bitterness: { type: Type.NUMBER },
            acidity: { type: Type.NUMBER },
            body: { type: Type.NUMBER },
            sweetness: { type: Type.NUMBER },
          }
        }
      }
    });
    
    return parseFlavor(response.text || "{}");
  } catch (error) {
    console.error("Gemini API Error", error);
     return {
        name: "星系干扰",
        description: "信号在星际传输中丢失，但风味依然留存于心。",
        bitterness: 50, acidity: 50, body: 50, sweetness: 50,
        fortune: "宇宙的沉默也是一种回答。"
    };
  }
};

export const generateCoffeeImage = async (prompt: string): Promise<string | null> => {
  if (!process.env.API_KEY) return null;
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] }
    });
    
    for (const candidate of response.candidates || []) {
      for (const part of candidate.content?.parts || []) {
        if (part.inlineData && part.inlineData.data) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (e) {
    console.error("Image Gen Error", e);
    return null;
  }
};

export const editCoffeeImage = async (base64Image: string, instruction: string): Promise<string | null> => {
  if (!process.env.API_KEY) return null;
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const base64Data = base64Image.split(',')[1];
  const mimeType = base64Image.split(';')[0].split(':')[1];

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data
            }
          },
          { text: instruction }
        ]
      }
    });
    
     for (const candidate of response.candidates || []) {
      for (const part of candidate.content?.parts || []) {
        if (part.inlineData && part.inlineData.data) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (e) {
    console.error("Image Edit Error", e);
    return null;
  }
};
