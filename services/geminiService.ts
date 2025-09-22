import { GoogleGenAI, Type } from "@google/genai";
import type { Recipe } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const recipeSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      recipeName: {
        type: Type.STRING,
        description: "The name of the recipe.",
      },
      description: {
        type: Type.STRING,
        description: "A brief, enticing description of the dish."
      },
      category: {
        type: Type.STRING,
        description: "A category for the dish, like 'Appetizer', 'Main Course', 'Dessert', or 'Salad'."
      },
      difficulty: {
        type: Type.STRING,
        description: "The difficulty level of the recipe. Must be one of the following values: 'Easy', 'Medium', or 'Hard'."
      },
      rating: {
        type: Type.INTEGER,
        description: "A rating for the recipe from 1 to 5, where 5 is the best."
      },
      cookingTime: {
        type: Type.STRING,
        description: "An estimate of the total cooking time, e.g., '45 minutes'."
      },
      ingredients: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING,
        },
        description: "A list of all ingredients required for the recipe, including quantities.",
      },
      instructions: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING
        },
        description: "Step-by-step instructions for preparing the dish.",
      },
      source: {
        type: Type.STRING,
        description: "The origin or source of the recipe, if known (e.g., 'Classic Italian', 'Family Recipe'). This is optional."
      },
      nutrition: {
        type: Type.OBJECT,
        description: "Estimated nutrition facts for the recipe per serving. This is optional.",
        properties: {
            calories: { type: Type.STRING, description: "Estimated calories, e.g., '450 kcal'." },
            protein: { type: Type.STRING, description: "Estimated protein, e.g., '30g'." },
            carbs: { type: Type.STRING, description: "Estimated carbohydrates, e.g., '50g'." },
            fat: { type: Type.STRING, description: "Estimated fat, e.g., '20g'." },
        }
      }
    },
    required: ["recipeName", "description", "category", "difficulty", "rating", "cookingTime", "ingredients", "instructions"],
  }
};

export const generateRecipes = async (ingredients: string[]): Promise<Recipe[]> => {
  const prompt = `
    You are a creative chef. Based on the following ingredients: ${ingredients.join(', ')}.
    Please generate 3 distinct and delicious recipes. 
    For each recipe, provide a creative name, a short description, a category (e.g., Appetizer, Main Course, Dessert), a difficulty level which must be one of 'Easy', 'Medium', or 'Hard', an estimated cooking time (e.g., '30 minutes'), a rating from 1 to 5 (where 5 is best), a list of ingredients with quantities, and step-by-step instructions. Optionally, provide a source for the recipe (e.g., 'Classic Italian', 'Family Recipe'). Also optionally, provide estimated nutrition facts per serving, including calories, protein, carbs, and fat.
    Ensure you only use the provided ingredients, but you can assume common pantry staples like salt, pepper, oil, and water are available.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: recipeSchema,
      },
    });

    const responseText = response.text.trim();
    const parsedRecipes: Recipe[] = JSON.parse(responseText);

    if (!Array.isArray(parsedRecipes)) {
      throw new Error("API did not return a valid array of recipes.");
    }

    return parsedRecipes;
  } catch (error) {
    console.error("Error generating recipes:", error);
    throw new Error("Failed to generate recipes from the Gemini API.");
  }
};