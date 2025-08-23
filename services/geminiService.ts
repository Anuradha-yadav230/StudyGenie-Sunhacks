import { GoogleGenAI, Type } from "@google/genai";
import { StudyAids, ChatMessage, MindMap } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const mindMapNodeSchema = {
    type: Type.OBJECT,
    properties: {
        topic: { type: Type.STRING, description: 'The topic of this node.' },
        children: {
            type: Type.ARRAY,
            description: 'Sub-topics branching from this node.',
            items: {
                type: Type.OBJECT,
                properties: {
                    topic: { type: Type.STRING },
                    children: {
                        type: Type.ARRAY,
                        description: 'Further nested sub-topics.',
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                topic: { type: Type.STRING }
                            }
                        }
                    }
                }
            }
        }
    },
    required: ['topic'],
};


const studyAidsSchema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: "A concise, comprehensive summary of the provided text, capturing the key points and main ideas. Should be a few paragraphs long.",
    },
    quiz: {
      type: Type.ARRAY,
      description: "A list of multiple-choice questions to test understanding of the material.",
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING, description: "The question." },
          options: {
            type: Type.ARRAY,
            description: "An array of 4 possible answers (strings).",
            items: { type: Type.STRING },
          },
          correctAnswer: {
            type: Type.STRING,
            description: "The correct answer, which must be one of the strings from the 'options' array.",
          },
        },
        required: ["question", "options", "correctAnswer"],
      },
    },
    flashcards: {
      type: Type.ARRAY,
      description: "A list of key terms and their definitions from the text.",
      items: {
        type: Type.OBJECT,
        properties: {
          term: { type: Type.STRING, description: "The key term, concept, or name." },
          definition: { type: Type.STRING, description: "A clear and concise definition or explanation of the term." },
        },
        required: ["term", "definition"],
      },
    },
    mindMap: {
        type: Type.OBJECT,
        description: "A hierarchical mind map representing the key concepts and their relationships in the text.",
        properties: {
            centralTopic: { type: Type.STRING, description: "The main, central idea of the entire text." },
            branches: {
                type: Type.ARRAY,
                description: "An array of main branches stemming from the central topic.",
                items: mindMapNodeSchema,
            },
        },
        required: ["centralTopic", "branches"],
    },
  },
  required: ["summary", "quiz", "flashcards", "mindMap"],
};

interface ImageData {
  data: string; // base64 encoded string without prefix
  mimeType: string;
}

export const generateStudyAids = async (text: string, image?: ImageData): Promise<StudyAids> => {
  const prompt = `Based on the following material (which could be text, an image, or both), please generate a comprehensive study guide. This should include a detailed summary, a multiple-choice quiz with 5 questions, 5-10 flashcards, and a hierarchical mind map of the key concepts.

Text to analyze (if any):
---
${text}
---

Please provide the output in the specified JSON format.`;

  const textPart = { text: prompt };
  let requestContents;

  if (image) {
    const imagePart = {
      inlineData: {
        data: image.data,
        mimeType: image.mimeType,
      },
    };
    requestContents = { parts: [textPart, imagePart] };
  } else {
    requestContents = prompt;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: requestContents,
      config: {
        responseMimeType: "application/json",
        responseSchema: studyAidsSchema,
      },
    });

    const jsonString = response.text.trim();
    const parsedJson = JSON.parse(jsonString);
    return parsedJson as StudyAids;
  } catch (error) {
    console.error("Error generating study aids:", error);
    throw new Error("Failed to generate study aids. The model may have returned an invalid response.");
  }
};

export const getTutorResponse = async (context: string, history: ChatMessage[]): Promise<string> => {
    const systemInstruction = `You are a helpful AI tutor. Your goal is to answer questions based ONLY on the provided study material context. Do not use any external knowledge. If the answer is not in the context, say "I cannot answer that based on the provided material." Be encouraging and clear in your explanations.

STUDY MATERIAL CONTEXT:
---
${context}
---`;

    const contents = history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }]
    }));

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: contents,
            config: {
                systemInstruction: systemInstruction,
            },
        });
        
        return response.text;

    } catch (error) {
        console.error("Error getting tutor response:", error);
        throw new Error("Failed to get a response from the AI tutor.");
    }
};

export const translateText = async (text: string, language: string): Promise<string> => {
  const prompt = `Translate the following text to ${language}. Provide only the translated text, without any additional explanations or introductions.

Text:
---
${text}
---`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error(`Error translating text to ${language}:`, error);
    throw new Error(`Failed to translate text.`);
  }
};