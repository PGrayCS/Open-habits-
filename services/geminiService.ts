import { GoogleGenAI, Type } from "@google/genai";
import { AIHabitSuggestion, Habit, HabitCategory } from "../types";

// Initialize API
// Note: In a production app, you would handle the missing key more gracefully in the UI.
const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

export const getHabitSuggestions = async (goal: string): Promise<AIHabitSuggestion[]> => {
  if (!apiKey) {
    console.warn("No API Key provided for Gemini");
    return [];
  }

  try {
    const modelId = 'gemini-2.5-flash';
    const prompt = `Suggest 3 specific, actionable, and distinct daily habits to help a user achieve the following goal: "${goal}". 
    Keep the names short (under 4 words) and descriptions inspiring. 
    The category must be one of: Health, Productivity, Mindfulness, Learning, Finance, Other.`;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              category: { type: Type.STRING },
              reason: { type: Type.STRING, description: "Why this habit helps the goal" }
            }
          }
        }
      }
    });

    const json = JSON.parse(response.text || '[]');
    // Map string category to enum if needed, simplistic mapping here
    return json.map((item: any) => ({
      ...item,
      category: Object.values(HabitCategory).includes(item.category) ? item.category : HabitCategory.OTHER
    }));

  } catch (error) {
    console.error("Gemini API Error (Suggestions):", error);
    return [];
  }
};

export const getMotivationalInsight = async (habits: Habit[]): Promise<string> => {
  if (!apiKey) return "Consistency is key. Keep going!";

  try {
    // Filter sensitive data, send only names and recent stats
    const habitSummary = habits.map(h => ({
      name: h.name,
      streak: h.streak,
      completedToday: !!h.logs[new Date().toISOString().split('T')[0]]
    }));

    const prompt = `
      You are a high-performance productivity coach using a tough love but encouraging tone.
      Here is the user's current habit status for today:
      ${JSON.stringify(habitSummary)}
      
      Provide a short, punchy (max 2 sentences) insight or motivational quote tailored to their current performance. 
      If they are doing well, praise them. If they are slacking, gently push them.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Stay focused on your goals.";
  } catch (error) {
    console.error("Gemini API Error (Insight):", error);
    return "Small steps every day lead to big results.";
  }
};

export const analyzeHabitPatterns = async (habit: Habit): Promise<string> => {
    if (!apiKey) return "Data analysis unavailable.";

    const prompt = `
    Analyze the completion pattern for this habit: "${habit.name}".
    Description: ${habit.description}.
    Current streak: ${habit.streak}.
    Logs (last 30 days): ${JSON.stringify(Object.entries(habit.logs).slice(-30))}

    Identify any patterns (e.g., specific days missed) and offer 1 specific tip to improve consistency. Max 50 words.
    `;
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text || "Try to perform this habit at the same time every day.";
    } catch (e) {
        return "Analysis failed.";
    }
}