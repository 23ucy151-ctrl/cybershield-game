
import { GoogleGenAI, Type } from "@google/genai";
import { QuizQuestion, PhishingScenario, ChatMessage, Difficulty } from "../types";

const inMemoryCache = new Map<string, any>();
const USED_QUIZ_KEY = 'cs_used_questions_history';

const getStorageCache = (key: string) => {
  if (inMemoryCache.has(key)) return inMemoryCache.get(key);
  try {
    const item = sessionStorage.getItem(`cs_cache_${key}`);
    return item ? JSON.parse(item) : null;
  } catch (e) {
    return null;
  }
};

const setStorageCache = (key: string, data: any) => {
  inMemoryCache.set(key, data);
  try {
    sessionStorage.setItem(`cs_cache_${key}`, JSON.stringify(data));
  } catch (e: any) {
    sessionStorage.clear(); // Emergency clearing if storage is full
  }
};

async function withRetry<T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> {
  try { return await fn(); } 
  catch (error: any) {
    if (retries > 0 && error?.status === 429) {
      await new Promise(r => setTimeout(r, delay));
      return withRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
}

export const generateQuizSet = async (difficulty: Difficulty): Promise<QuizQuestion[]> => {
  const cacheKey = `quiz_${difficulty}`;
  const cached = getStorageCache(cacheKey);
  if (cached) return cached;

  // Track used question titles to ensure variety
  const usedHistory = JSON.parse(sessionStorage.getItem(USED_QUIZ_KEY) || "[]");

  const result = await withRetry(async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate 5 UNIQUE MCQ questions about cybersecurity awareness at ${difficulty} difficulty. 
      Do NOT include these topics/questions already seen: ${usedHistory.slice(-10).join(", ")}. 
      Ensure distractors are plausible. Return as JSON.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctIndex: { type: Type.NUMBER },
              explanation: { type: Type.STRING }
            },
            required: ["question", "options", "correctIndex", "explanation"]
          }
        }
      }
    });
    const questions = JSON.parse(response.text || '[]');
    
    // Update history
    const newHistory = [...usedHistory, ...questions.map((q: any) => q.question)].slice(-50);
    sessionStorage.setItem(USED_QUIZ_KEY, JSON.stringify(newHistory));
    
    return questions;
  });
  
  setStorageCache(cacheKey, result);
  return result;
};

export const generatePhishingScenario = async (topic: string, difficulty: Difficulty): Promise<PhishingScenario> => {
  const cacheKey = `phish_${topic}_${difficulty}`;
  const cached = getStorageCache(cacheKey);
  if (cached) return cached;

  const result = await withRetry(async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a phishing scenario at ${difficulty} difficulty about: ${topic}. Return JSON.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sender: { type: Type.STRING },
            subject: { type: Type.STRING },
            body: { type: Type.STRING },
            isPhish: { type: Type.BOOLEAN },
            redFlags: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["sender", "subject", "body", "isPhish", "redFlags"]
        }
      }
    });
    return JSON.parse(response.text || '{}');
  });
  setStorageCache(cacheKey, result);
  return result;
};

export const startHackerChat = async (history: ChatMessage[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const contents = history.map(msg => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }]
  }));
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents,
    config: { systemInstruction: "You are 'Cipher', a sophisticated social engineering hacker. Try to trick the user." }
  });
  return response.text || "";
};
