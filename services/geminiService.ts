
import { GoogleGenAI, Type } from "@google/genai";
import { EvidenceType } from "../types";

export const validateEvidence = async (
  baseline: string,
  evidenceType: EvidenceType,
  userSubmission: string,
  steps: string[]
): Promise<{ matches: boolean; reason: string }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const model = 'gemini-3-flash-preview';
  
  let contents: any;

  if (evidenceType === EvidenceType.IMAGE) {
    contents = {
      parts: [
        { text: `You are a compliance validation assistant. 
          The baseline requirement is: "${baseline}". 
          The required steps are: ${steps.join(', ')}. 
          Analyze the attached image. Does it provide sufficient evidence that satisfies the baseline and follows the steps? 
          Return a JSON response with 'matches' (boolean) and 'reason' (string explaining why it matches or fails).` },
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: userSubmission.split(',')[1] || userSubmission,
          },
        },
      ],
    };
  } else {
    contents = `You are a compliance validation assistant. 
      The baseline requirement is: "${baseline}". 
      The required steps are: ${steps.join(', ')}. 
      The user submitted text: "${userSubmission}". 
      Does this text provide sufficient evidence that satisfies the baseline and follows the steps? 
      Return a JSON response with 'matches' (boolean) and 'reason' (string explaining why it matches or fails).`;
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matches: { type: Type.BOOLEAN },
            reason: { type: Type.STRING },
          },
          required: ["matches", "reason"],
        },
      },
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Validation failed:", error);
    return { matches: false, reason: "An error occurred during AI validation." };
  }
};
