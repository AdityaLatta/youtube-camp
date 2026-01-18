import { geminiModel } from "../config/gemini";

interface TitleSuggestion {
  title: string;
  reason: string;
}

export const generateTitleSuggestions = async (
  currentTitle: string,
  description: string,
): Promise<TitleSuggestion[]> => {
  const prompt = `You are a YouTube SEO expert. Given the following video title and description, suggest 3 improved titles that would increase views and engagement.

Current Title: "${currentTitle}"
Description: "${description}"

Requirements for improved titles:
1. Keep them under 60 characters
2. Make them more engaging and click-worthy
3. Include relevant keywords
4. Create curiosity without being clickbait

Respond in this exact JSON format:
[
  {"title": "Suggested Title 1", "reason": "Brief explanation why this title is better"},
  {"title": "Suggested Title 2", "reason": "Brief explanation why this title is better"},
  {"title": "Suggested Title 3", "reason": "Brief explanation why this title is better"}
]

Only respond with the JSON array, no additional text.`;

  try {
    const result = await geminiModel.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    // Parse the JSON response
    const cleanedText = text
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();
    const suggestions: TitleSuggestion[] = JSON.parse(cleanedText);

    return suggestions;
  } catch (error) {
    console.error("Error generating title suggestions:", error);
    throw new Error("Failed to generate title suggestions");
  }
};
