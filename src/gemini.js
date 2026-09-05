import { GoogleGenAI } from "@google/genai";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

const ai = new GoogleGenAI({
  apiKey: apiKey,
});

const config = {
  temperature: 0.7,
  topP: 0.95,
  topK: 40,
  maxOutputTokens: 512,
};

async function run(prompt, retryCount = 0) {
  try {
    if (!prompt || !prompt.trim()) {
      return "";
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: config,
    });

    console.log("Gemini response:", response);

    // Use the SDK's built-in text accessor
    const text = response.text;

    console.log("Gemini text:", text);

    if (text && text.trim()) {
      return text.trim();
    }

    // Check why Gemini returned no text
    const candidate = response?.candidates?.[0];

    console.warn(
      "Gemini returned no text.",
      "Finish reason:",
      candidate?.finishReason
    );

    // Retry once if the response is empty
    if (retryCount < 1) {
      console.log("Retrying Gemini request...");

      await new Promise((resolve) => setTimeout(resolve, 500));

      return run(prompt, retryCount + 1);
    }

    return "Sorry, I couldn't generate a response. Please try again.";

  } catch (error) {
    console.error("Gemini API Error:", error);

    if (retryCount < 1) {
      console.log("Retrying after API error...");

      await new Promise((resolve) => setTimeout(resolve, 500));

      return run(prompt, retryCount + 1);
    }

    return "Sorry, something went wrong while contacting Gemini.";
  }
}

export default run;